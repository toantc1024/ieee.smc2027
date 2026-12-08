/**
 * Hard API Edge-Case, Fuzzing & Concurrency Stress Suite for IEEE SMC 2027
 * Can target local Next.js (`http://localhost:3099`) or production (`https://ieee-smc2027.org`)
 * via `STRESS_BASE_URL` / `E2E_BASE_URL` with strict non-destructive cleanup.
 */

import assert from "node:assert/strict";
import TestHttpClient from "../e2e/helpers/http-client";
import { E2E_CONFIG } from "../e2e/config";

const BASE_URL = (
  process.env.STRESS_BASE_URL ||
  process.env.E2E_BASE_URL ||
  E2E_CONFIG.baseUrl
).replace(/\/$/, "");

const RUN_ID = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
const PAGE_PREFIX = `__stress_e2e_page_${RUN_ID}`;
const POST_PREFIX = `__stress_e2e_post_${RUN_ID}`;
const SUB_PREFIX = `__stress_sub_${RUN_ID}_`;

interface StepResult {
  name: string;
  passed: boolean;
  durationMs: number;
  detail?: string;
}

const results: StepResult[] = [];

async function runStep(name: string, fn: () => Promise<string | void>) {
  const start = performance.now();
  try {
    const detail = await fn();
    const durationMs = Math.round(performance.now() - start);
    results.push({ name, passed: true, durationMs, detail: detail || undefined });
    console.log(`✔ ${name} (${durationMs}ms)${detail ? ` — ${detail}` : ""}`);
  } catch (err: unknown) {
    const durationMs = Math.round(performance.now() - start);
    const msg = err instanceof Error ? err.stack || err.message : String(err);
    results.push({ name, passed: false, durationMs, detail: msg });
    console.error(`✖ ${name} (${durationMs}ms)\n  ${msg}`);
  }
}

async function rawFetch(
  path: string,
  init: RequestInit & { cookie?: string } = {}
) {
  const headers = new Headers(init.headers || {});
  if (init.cookie) headers.set("Cookie", init.cookie);
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers,
    redirect: "manual",
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { status: res.status, headers: res.headers, text, json };
}

async function main() {
  console.log("================================================================================");
  console.log(`  IEEE SMC 2027 — HARD API EDGE-CASE & CONCURRENCY STRESS SUITE`);
  console.log(`  Target: ${BASE_URL} | Run ID: ${RUN_ID}`);
  console.log("================================================================================\n");

  const admin = new TestHttpClient(BASE_URL);
  const anon = new TestHttpClient(BASE_URL);

  const createdPageSlugs = new Set<string>();
  const createdPostIds = new Set<string>();
  const createdMediaIds = new Set<string>();

  try {
    // Authenticate Admin
    await runStep("A0. Admin authentication handshake & session cookie verification", async () => {
      const loginRes = await admin.loginAsAdmin();
      assert.equal(
        loginRes.status,
        200,
        `Admin login failed (${loginRes.status}): ${loginRes.text}`
      );
      const meRes = await admin.get("/api/auth/me");
      assert.equal(meRes.status, 200);
      const role = meRes.data?.data?.user?.role || meRes.data?.user?.role;
      assert.equal(role, "ADMIN", `Expected ADMIN role, got ${role}`);
      return `Authenticated as ADMIN`;
    });

    const sessionCookie = admin.getCookie("admin_session")
      ? `admin_session=${admin.getCookie("admin_session")}`
      : admin.getCookie("smc_session")
        ? `smc_session=${admin.getCookie("smc_session")}`
        : "";
    assert.ok(sessionCookie, "Expected admin session cookie after admin login");

    // 1. UNAUTHENTICATED SECURITY PERIMETER
    await runStep("A1. Unauthenticated security guardrails across 16 admin endpoints", async () => {
      const checks: Array<{ method: string; path: string; body?: unknown }> = [
        { method: "GET", path: "/api/admin/pages" },
        { method: "POST", path: "/api/admin/pages", body: { title: "Hack" } },
        { method: "GET", path: "/api/admin/pages/home" },
        { method: "PUT", path: "/api/admin/pages/home", body: { title: "Hack" } },
        { method: "DELETE", path: "/api/admin/pages/committees" },
        { method: "POST", path: "/api/admin/pages/home/publish", body: {} },
        { method: "POST", path: "/api/admin/pages/home/rollback", body: { version: 1 } },
        { method: "GET", path: "/api/admin/posts" },
        { method: "POST", path: "/api/admin/posts", body: { title: "x", content: "y" } },
        { method: "PATCH", path: "/api/admin/posts/nonexistent", body: { title: "x" } },
        { method: "DELETE", path: "/api/admin/posts/nonexistent" },
        { method: "POST", path: "/api/admin/header", body: {} },
        { method: "PUT", path: "/api/footer", body: {} },
        { method: "PUT", path: "/api/program/sessions", body: { sessions: [] } },
        { method: "GET", path: "/api/subscribe" },
        { method: "GET", path: "/api/registration" },
      ];

      for (const c of checks) {
        const res = await anon.request(c.path, {
          method: c.method,
          body: c.body,
          skipAuth: true,
        });
        assert.ok(
          res.status === 401 || res.status === 403,
          `Expected 401/403 on anonymous ${c.method} ${c.path}, got ${res.status}`
        );
      }
      return `16/16 admin routes strictly enforced 401/403`;
    });

    // 2. MALFORMED JSON, TYPE FUZZING & BOUNDARY PAYLOADS (ZERO 500s ALLOWED)
    await runStep("B1. Malformed raw JSON & array bodies return 400 (zero 500 crashes)", async () => {
      const jsonEndpoints: Array<{ method: string; path: string; auth: boolean }> = [
        { method: "POST", path: "/api/admin/pages", auth: true },
        { method: "PUT", path: "/api/admin/pages/home", auth: true },
        { method: "POST", path: "/api/admin/posts", auth: true },
        { method: "POST", path: "/api/admin/header", auth: true },
        { method: "PUT", path: "/api/footer", auth: true },
        { method: "POST", path: "/api/auth/login-password", auth: false },
        { method: "POST", path: "/api/registration", auth: false },
        { method: "POST", path: "/api/subscribe", auth: false },
      ];

      for (const ep of jsonEndpoints) {
        const broken = await rawFetch(ep.path, {
          method: ep.method,
          headers: { "Content-Type": "application/json" },
          body: "{broken_json:",
          cookie: ep.auth ? sessionCookie : undefined,
        });
        assert.equal(
          broken.status,
          400,
          `Broken JSON on ${ep.method} ${ep.path} should return 400, got ${broken.status}: ${broken.text}`
        );

        const arrBody = await rawFetch(ep.path, {
          method: ep.method,
          headers: { "Content-Type": "application/json" },
          body: "[]",
          cookie: ep.auth ? sessionCookie : undefined,
        });
        assert.equal(
          arrBody.status,
          400,
          `Array JSON [] on ${ep.method} ${ep.path} should return 400, got ${arrBody.status}: ${arrBody.text}`
        );
      }
      return `16/16 malformed/array JSON payloads cleanly rejected with HTTP 400`;
    });

    await runStep("B2. Type fuzzing & boundary validation across Pages, Posts, Upload, Auth & Registration", async () => {
      // Non-string page title & slug
      const badPageTitle = await admin.post("/api/admin/pages", {
        title: 12345,
        slug: `${PAGE_PREFIX}_bad`,
      });
      assert.equal(badPageTitle.status, 400);

      const badPageSlug = await admin.post("/api/admin/pages", {
        title: "Valid",
        slug: { nested: true },
      });
      assert.equal(badPageSlug.status, 400);

      // Non-existent parentId on page creation
      const badParent = await admin.post("/api/admin/pages", {
        title: "Orphan Attempt",
        slug: `${PAGE_PREFIX}_orphan`,
        parentId: "non_existent_parent_page_id_999",
      });
      assert.equal(badParent.status, 400);

      // Deleting protected home page
      const delHome = await admin.delete("/api/admin/pages/home");
      assert.equal(delHome.status, 400);

      // Deleting non-existent page, post, media -> 404 (not 500!)
      const delMissingPage = await admin.delete(`/api/admin/pages/${PAGE_PREFIX}_missing`);
      assert.equal(delMissingPage.status, 404);

      const delMissingPost = await admin.delete(`/api/admin/posts/missing_post_${RUN_ID}`);
      assert.equal(delMissingPost.status, 404);

      const delMissingMedia = await admin.delete(`/api/media/missing_media_${RUN_ID}`);
      assert.equal(delMissingMedia.status, 404);

      // Invalid rollback version NaN & non-existent version
      const nanRollback = await admin.post("/api/admin/pages/home/rollback", {
        version: "not-a-number",
      });
      assert.equal(nanRollback.status, 400);

      const missingRollback = await admin.post("/api/admin/pages/home/rollback", {
        version: 999999,
      });
      assert.equal(missingRollback.status, 404);

      // Blank / whitespace / non-string post payloads
      const blankPost = await admin.post("/api/admin/posts", {
        title: "    ",
        content: "<p></p>",
      });
      assert.equal(blankPost.status, 400);

      const numericPost = await admin.post("/api/admin/posts", {
        title: 98765,
        content: "<p>Body</p>",
      });
      assert.equal(numericPost.status, 400);

      // Upload edge cases: non-multipart, empty 0-byte file, disallowed .exe
      const nonMultipartUpload = await rawFetch("/api/admin/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ file: "not-multipart" }),
        cookie: sessionCookie,
      });
      assert.equal(nonMultipartUpload.status, 400);

      const emptyForm = new FormData();
      emptyForm.append("file", new Blob([], { type: "image/png" }), "empty.png");
      const zeroByteUpload = await rawFetch("/api/admin/upload", {
        method: "POST",
        body: emptyForm,
        cookie: sessionCookie,
      });
      assert.equal(zeroByteUpload.status, 400);

      const exeForm = new FormData();
      exeForm.append(
        "file",
        new Blob(["MZ-fake-binary"], { type: "application/x-msdownload" }),
        "malware.exe"
      );
      const exeUpload = await rawFetch("/api/admin/upload", {
        method: "POST",
        body: exeForm,
        cookie: sessionCookie,
      });
      assert.equal(exeUpload.status, 400);

      // Auth & Registration invalid email / short password / whitespace fields
      const badEmailLogin = await anon.post("/api/auth/login-password", {
        email: "not-an-email",
        password: "ValidPassword123!",
      });
      assert.equal(badEmailLogin.status, 400);

      const shortPassLogin = await anon.post("/api/auth/login-password", {
        email: "valid@test-smc.org",
        password: "123",
      });
      assert.equal(shortPassLogin.status, 400);

      const whitespaceReg = await anon.post("/api/registration", {
        fullName: "   ",
        email: "valid@test-smc.org",
        affiliation: "HCMUTE",
        country: "Vietnam",
        participantType: "IEEE_MEMBER",
      });
      assert.equal(whitespaceReg.status, 400);

      const invalidEmailReg = await anon.post("/api/registration", {
        fullName: "Test Delegate",
        email: "bad-email-format",
        affiliation: "HCMUTE",
        country: "Vietnam",
        participantType: "IEEE_MEMBER",
      });
      assert.equal(invalidEmailReg.status, 400);

      return `18/18 boundary & fuzz payloads returned exact 400/404 responses`;
    });

    // 3. HIGH-CONCURRENCY PUBLIC READ & API BURST
    await runStep("C1. High-concurrency burst (36 parallel public pages & dynamic APIs)", async () => {
      const routes = [
        "/",
        "/committees",
        "/submissions",
        "/travel",
        "/news",
        "/program/sessions",
        "/registration",
        "/admin/login",
        "/portal",
        "/api/posts",
        "/api/footer?strict=1",
        "/api/admin/header?strict=1",
      ];
      // 3 waves x 12 routes = 36 parallel requests
      const burstPaths = [...routes, ...routes, ...routes];
      const latencies: number[] = [];

      const responses = await Promise.all(
        burstPaths.map(async (p) => {
          const t0 = performance.now();
          const res = await rawFetch(p);
          latencies.push(Math.round(performance.now() - t0));
          return { path: p, res };
        })
      );

      for (const { path, res } of responses) {
        assert.equal(
          res.status,
          200,
          `Burst GET ${path} failed with HTTP ${res.status}`
        );
        if (path.startsWith("/api/")) {
          const cc = res.headers.get("cache-control") || "";
          assert.ok(
            cc.includes("no-store"),
            `Expected Cache-Control: no-store on ${path}, got '${cc}'`
          );
        }
        if (path === "/") {
          assert.ok(
            !res.text.includes("keynote-hoi-thao.jpg"),
            "Homepage must not contain broken /news/keynote-hoi-thao.jpg"
          );
        }
      }

      latencies.sort((a, b) => a - b);
      const p50 = latencies[Math.floor(latencies.length * 0.5)];
      const p95 = latencies[Math.floor(latencies.length * 0.95)];
      const max = latencies[latencies.length - 1];
      return `36/36 HTTP 200 | p50=${p50}ms, p95=${p95}ms, max=${max}ms`;
    });

    // 4. CONCURRENT WRITE RACE CONDITIONS
    await runStep("D1. 10 concurrent POST /api/subscribe requests preserve 10/10 emails with zero race loss", async () => {
      const emails = Array.from(
        { length: 10 },
        (_, i) => `${SUB_PREFIX}${i}@test-smc.org`
      );

      const subResponses = await Promise.all(
        emails.map((email) =>
          anon.post("/api/subscribe", { email, source: "stress_test" })
        )
      );

      for (const r of subResponses) {
        assert.equal(r.status, 201, `Expected 201 on new subscriber, got ${r.status}: ${r.text}`);
      }

      // Duplicate idempotency check
      const dupRes = await anon.post("/api/subscribe", {
        email: emails[0],
        source: "stress_test",
      });
      assert.equal(dupRes.status, 200);
      assert.equal(dupRes.data?.data?.alreadySubscribed ?? dupRes.data?.alreadySubscribed, true);

      const listRes = await admin.get("/api/subscribe");
      assert.equal(listRes.status, 200);
      const subscribers: Array<{ email: string }> =
        listRes.data?.data?.subscribers || listRes.data?.subscribers || [];
      const savedEmails = new Set(subscribers.map((s) => s.email));

      for (const email of emails) {
        assert.ok(
          savedEmails.has(email),
          `Concurrent subscriber ${email} was lost due to read-modify-write race!`
        );
      }

      // Clean up test subscribers immediately
      const cleanupRes = await admin.delete(
        `/api/subscribe?prefix=${encodeURIComponent(SUB_PREFIX)}`
      );
      assert.equal(cleanupRes.status, 200);
      return `10/10 concurrent subscribers persisted & cleaned up cleanly`;
    });

    await runStep("D2. 6 concurrent POST /api/admin/posts with identical title & 10 concurrent view increments preserve updatedAt", async () => {
      const identicalTitle = `Stress Concurrent Post ${RUN_ID}`;
      const createBurst = await Promise.all(
        Array.from({ length: 6 }, (_, idx) =>
          admin.post("/api/admin/posts", {
            title: identicalTitle,
            summary: `Concurrent post #${idx}`,
            content: `<p>Concurrent body content #${idx}</p>`,
            category: "Announcements",
            status: idx === 0 ? "PUBLISHED" : "DRAFT",
          })
        )
      );

      const slugs = new Set<string>();
      let publishedPost: any = null;

      for (const res of createBurst) {
        assert.equal(
          res.status,
          200,
          `Concurrent post create failed (${res.status}): ${res.text}`
        );
        const post = res.data?.data?.post || res.data?.post;
        assert.ok(post?.id && post?.slug);
        createdPostIds.add(post.id);
        slugs.add(post.slug);
        if (post.status === "PUBLISHED") {
          publishedPost = post;
        }
      }
      assert.equal(slugs.size, 6, "All 6 concurrent posts must get unique slugs");
      assert.ok(publishedPost, "Expected one PUBLISHED post from burst");

      // Fetch admin post record before view burst
      const beforeAdmin = await admin.get(`/api/admin/posts/${publishedPost.id}`);
      assert.equal(beforeAdmin.status, 200);
      const beforeUpdatedAt = beforeAdmin.data?.post?.updatedAt;
      const beforeViews = beforeAdmin.data?.post?.views ?? 0;

      await new Promise((r) => setTimeout(r, 50));

      // Fire 10 concurrent public reads to increment views
      const viewBurst = await Promise.all(
        Array.from({ length: 10 }, () =>
          anon.get(`/api/posts/${publishedPost.slug}`)
        )
      );
      for (const vr of viewBurst) {
        assert.equal(vr.status, 200);
      }

      const afterAdmin = await admin.get(`/api/admin/posts/${publishedPost.id}`);
      assert.equal(afterAdmin.status, 200);
      const afterUpdatedAt = afterAdmin.data?.post?.updatedAt;
      const afterViews = afterAdmin.data?.post?.views ?? 0;

      assert.equal(
        afterViews,
        beforeViews + 10,
        `Expected views to increment by +10 (${beforeViews} -> ${beforeViews + 10}), got ${afterViews}`
      );
      assert.equal(
        afterUpdatedAt,
        beforeUpdatedAt,
        `updatedAt MUST NOT mutate on view increment! Before=${beforeUpdatedAt}, After=${afterUpdatedAt}`
      );

      // Test PATCH slug sanitization with spaces/uppercase
      const patchRes = await admin.patch(`/api/admin/posts/${publishedPost.id}`, {
        slug: `${POST_PREFIX} Custom Uppercase & Spaces`,
      });
      assert.equal(patchRes.status, 200);
      const patchedPost = patchRes.data?.data?.post || patchRes.data?.post;
      assert.ok(
        !patchedPost.slug.includes(" ") &&
          patchedPost.slug === patchedPost.slug.toLowerCase(),
        `Patched slug was not sanitized: ${patchedPost.slug}`
      );

      return `6 unique slugs created concurrently; +10 concurrent views kept updatedAt=${beforeUpdatedAt}`;
    });

    // 5. FULL PAGE LIFECYCLE, OPTIMISTIC LOCKING, CROSS-PAGE ROLLBACK GUARD & MEDIA UPLOAD
    await runStep("E1. Full Page lifecycle: Draft gate -> Preview -> Publish -> Optimistic 409 -> Cross-page rollback guard -> Valid Rollback -> Live SSR parity", async () => {
      const slugA = `${PAGE_PREFIX}_alpha`;
      const slugB = `${PAGE_PREFIX}_beta`;
      createdPageSlugs.add(slugA);
      createdPageSlugs.add(slugB);

      // 1. Create Page A as DRAFT
      const createA = await admin.post("/api/admin/pages", {
        id: slugA,
        slug: slugA,
        title: "Alpha Draft Test",
        isPublished: false,
        blocks: [
          {
            id: "faq-v1",
            type: "FaqAccordionSection",
            props: { title: "Alpha Version One Heading", items: [] },
          },
        ],
      });
      assert.equal(createA.status, 201, `Create Page A failed: ${createA.text}`);

      // 2. Anonymous visitor MUST get 404 on draft page
      const anonDraft = await rawFetch(`/${slugA}`);
      assert.equal(anonDraft.status, 404, "Anonymous visitor must get 404 on unpublished page");

      // 3. Authenticated admin with ?preview=1 MUST get 200 with Draft Preview Banner & v1 heading
      const adminPreview = await rawFetch(`/${slugA}?preview=1`, {
        cookie: sessionCookie,
      });
      assert.equal(adminPreview.status, 200);
      assert.ok(
        adminPreview.text.includes("Alpha Version One Heading"),
        "Admin draft preview should render v1 block heading"
      );

      // 4. Publish Page A -> anonymous visitor immediately gets 200
      const pubRes = await admin.post(`/api/admin/pages/${slugA}/publish`, {
        isPublished: true,
      });
      assert.equal(pubRes.status, 200);

      const anonLiveV1 = await rawFetch(`/${slugA}`);
      assert.equal(anonLiveV1.status, 200);
      assert.ok(anonLiveV1.text.includes("Alpha Version One Heading"));

      // 5. Update Page A to v2
      const updateV2 = await admin.put(`/api/admin/pages/${slugA}`, {
        title: "Alpha Published V2",
        blocks: [
          {
            id: "faq-v1",
            type: "FaqAccordionSection",
            props: { title: "Alpha Version Two Updated Heading", items: [] },
          },
        ],
      });
      assert.equal(updateV2.status, 200);

      const anonLiveV2 = await rawFetch(`/${slugA}`);
      assert.equal(anonLiveV2.status, 200);
      assert.ok(
        anonLiveV2.text.includes("Alpha Version Two Updated Heading"),
        "Public page must reflect v2 update immediately without stale cache"
      );

      // 6. Stale PATCH with version=1 (without forceSave) MUST return 409 Conflict
      const stalePatch = await admin.patch(`/api/admin/pages/${slugA}`, {
        version: 1,
        title: "Stale Overwrite Attempt",
      });
      assert.equal(stalePatch.status, 409, "Stale PATCH version must be rejected with 409");

      // 7. Create Page B and verify cross-page historyId rollback onto Page A is rejected with 400
      const createB = await admin.post("/api/admin/pages", {
        id: slugB,
        slug: slugB,
        title: "Beta Page",
        blocks: [],
      });
      assert.equal(createB.status, 201);
      const getB = await admin.get(`/api/admin/pages/${slugB}`);
      const betaHistoryId = getB.data?.page?.histories?.[0]?.id;
      assert.ok(betaHistoryId, "Expected Page B history record");

      const crossRollback = await admin.post(`/api/admin/pages/${slugA}/rollback`, {
        historyId: betaHistoryId,
      });
      assert.equal(
        crossRollback.status,
        400,
        "Cross-page historyId rollback must be rejected with 400"
      );

      // 8. Valid Rollback of Page A to version 1 -> public page immediately reflects v1 heading
      const validRollback = await admin.post(`/api/admin/pages/${slugA}/rollback`, {
        version: 1,
      });
      assert.equal(validRollback.status, 200);

      const anonRolledBack = await rawFetch(`/${slugA}`);
      assert.equal(anonRolledBack.status, 200);
      assert.ok(
        anonRolledBack.text.includes("Alpha Version One Heading"),
        "Public page must immediately render rolled-back v1 content"
      );

      return `Draft 404 -> Admin Preview 200 -> Publish 200 -> Optimistic 409 -> Cross-rollback 400 -> Rollback 200 verified`;
    });

    await runStep("E2. MinIO / Media Upload -> Proxy Delivery (/api/images/...) -> Clean Delete", async () => {
      // 1x1 transparent PNG
      const pngBase64 =
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
      const pngBytes = Buffer.from(pngBase64, "base64");
      const form = new FormData();
      form.append(
        "file",
        new Blob([pngBytes], { type: "image/png" }),
        `stress-pixel-${RUN_ID}.png`
      );

      const uploadRes = await rawFetch("/api/admin/upload", {
        method: "POST",
        body: form,
        cookie: sessionCookie,
      });
      assert.equal(
        uploadRes.status,
        200,
        `Media upload failed (${uploadRes.status}): ${uploadRes.text}`
      );
      const mediaId = uploadRes.json?.data?.id;
      const proxyUrl = uploadRes.json?.proxyUrl || uploadRes.json?.data?.proxyUrl;
      const driver = uploadRes.json?.data?.storageDriver;
      assert.ok(mediaId && proxyUrl, "Upload response must include media id and proxyUrl");
      createdMediaIds.add(mediaId);

      // Fetch delivered image via proxyUrl
      const proxyRes = await fetch(`${BASE_URL}${proxyUrl}`);
      assert.equal(proxyRes.status, 200, `Proxy image GET ${proxyUrl} failed with ${proxyRes.status}`);
      const ct = proxyRes.headers.get("content-type") || "";
      assert.ok(ct.includes("image/"), `Expected image/* content-type, got ${ct}`);

      // Delete uploaded test image immediately
      const delMedia = await admin.delete(`/api/media/${mediaId}`);
      assert.equal(delMedia.status, 200);
      createdMediaIds.delete(mediaId);

      return `Uploaded (${driver}) -> Served 200 (${ct}) -> Deleted cleanly`;
    });
  } finally {
    // Guaranteed deterministic cleanup of any test artifacts
    for (const mediaId of createdMediaIds) {
      await admin.delete(`/api/media/${mediaId}`).catch(() => null);
    }
    for (const postId of createdPostIds) {
      await admin.delete(`/api/admin/posts/${postId}`).catch(() => null);
    }
    for (const slug of createdPageSlugs) {
      await admin.delete(`/api/admin/pages/${slug}`).catch(() => null);
    }
    await admin
      .delete(`/api/subscribe?prefix=${encodeURIComponent(SUB_PREFIX)}`)
      .catch(() => null);
  }

  console.log("\n================================================================================");
  const passedCount = results.filter((r) => r.passed).length;
  const failedCount = results.length - passedCount;
  console.log(
    `  STRESS SUMMARY (${BASE_URL}): ${passedCount}/${results.length} Passed | ${failedCount} Failed`
  );
  console.log("================================================================================");

  if (failedCount > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Fatal error in hard-api-edge-stress:", err);
  process.exit(1);
});
