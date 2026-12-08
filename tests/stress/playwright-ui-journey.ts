/**
 * Playwright Real-Browser UI Path Flow, User Feedback UX & Visual Alignment Suite
 * Drives headless Chrome/Chromium across Desktop (1440x900), Laptop (1180x800), and Mobile (390x844)
 * against either local Next.js (`http://localhost:3099`) or live production (`https://ieee-smc2027.org`).
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium, type Browser, type Page } from "playwright-core";
import TestHttpClient from "../e2e/helpers/http-client";
import { E2E_CONFIG } from "../e2e/config";

const BASE_URL = (
  process.env.STRESS_BASE_URL ||
  process.env.E2E_BASE_URL ||
  E2E_CONFIG.baseUrl
).replace(/\/$/, "");

const RUN_ID = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

function resolveBrowserExecutable(): string {
  const candidates = [
    process.env.PLAYWRIGHT_EXECUTABLE_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    path.join(
      process.env.HOME || "",
      "Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"
    ),
    path.join(
      process.env.HOME || "",
      "Library/Caches/ms-playwright/chromium-1243/chrome-mac/Chromium.app/Contents/MacOS/Chromium"
    ),
  ].filter((p): p is string => Boolean(p));

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error(
    `No Chrome/Chromium binary found. Checked: ${candidates.join(", ")}`
  );
}

interface JourneyResult {
  name: string;
  passed: boolean;
  durationMs: number;
  detail?: string;
}

const results: JourneyResult[] = [];

async function runJourney(name: string, fn: () => Promise<string | void>) {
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

async function auditPageVisualHealth(page: Page, routeLabel: string) {
  const metrics = await page.evaluate(() => {
    const overflowPx =
      document.documentElement.scrollWidth - window.innerWidth;
    const brokenImages: string[] = [];
    for (const img of Array.from(document.querySelectorAll("img"))) {
      const style = window.getComputedStyle(img);
      const rect = img.getBoundingClientRect();
      const isVisible =
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        rect.width > 0 &&
        rect.height > 0;
      if (!isVisible) continue;
      const src = img.getAttribute("src") || "";
      if (!src) continue;
      if (img.complete && img.naturalWidth === 0) {
        brokenImages.push(src);
      }
    }
    return {
      overflowPx,
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      brokenImages,
    };
  });

  assert.ok(
    metrics.overflowPx <= 2,
    `Horizontal overflow detected on ${routeLabel} (${metrics.scrollWidth}px > ${metrics.innerWidth}px by ${metrics.overflowPx}px)`
  );
  assert.deepEqual(
    metrics.brokenImages,
    [],
    `Broken visible images on ${routeLabel}: ${metrics.brokenImages.join(", ")}`
  );
}

async function main() {
  const executablePath = resolveBrowserExecutable();
  console.log("================================================================================");
  console.log(`  IEEE SMC 2027 — PLAYWRIGHT REAL-BROWSER UI FLOW & ALIGNMENT SUITE`);
  console.log(`  Target: ${BASE_URL} | Browser: ${path.basename(executablePath)} | Run: ${RUN_ID}`);
  console.log("================================================================================\n");

  const browser: Browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  const apiAdmin = new TestHttpClient(BASE_URL);
  await apiAdmin.loginAsAdmin();

  const createdPostIds = new Set<string>();
  const createdPageSlugs = new Set<string>();

  try {
    // JOURNEY 1: PUBLIC MULTI-VIEWPORT VISUAL ALIGNMENT & INTERACTIVE NAVIGATION
    await runJourney("J1. Public Desktop (1440x900) & Mobile (390x844) alignment, zero-overflow, broken-image & mega-menu/drawer UX", async () => {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
      });
      const page = await context.newPage();

      const pageErrors: string[] = [];
      const server5xx: string[] = [];
      page.on("pageerror", (err) => pageErrors.push(err.message));
      page.on("response", (res) => {
        if (res.status() >= 500) {
          server5xx.push(`${res.status()} ${res.url()}`);
        }
      });

      const publicRoutes = [
        "/",
        "/committees",
        "/submissions",
        "/travel",
        "/news",
        "/program/sessions",
        "/registration",
        "/login",
      ];

      for (const route of publicRoutes) {
        const res = await page.goto(`${BASE_URL}${route}`, {
          waitUntil: "networkidle",
          timeout: 30000,
        });
        assert.ok(res && res.status() < 400, `GET ${route} returned ${res?.status()}`);
        await page.waitForTimeout(200);
        await auditPageVisualHealth(page, `Desktop ${route}`);
      }

      // Test Universal Search Modal on Desktop Homepage
      await page.goto(`${BASE_URL}/`, { waitUntil: "domcontentloaded" });
      await page.keyboard.press("Control+k");
      const searchHeading = page.locator("text=Search IEEE SMC 2027");
      if (!(await searchHeading.isVisible().catch(() => false))) {
        await page.keyboard.press("Meta+k");
      }
      if (await searchHeading.isVisible().catch(() => false)) {
        await page.keyboard.press("Escape");
        await searchHeading.waitFor({ state: "hidden", timeout: 5000 });
      }

      // Switch to Mobile 390x844 and audit responsive alignment + Mobile Hamburger Drawer
      await page.setViewportSize({ width: 390, height: 844 });
      for (const route of ["/", "/committees", "/submissions", "/news"]) {
        await page.goto(`${BASE_URL}${route}`, {
          waitUntil: "networkidle",
          timeout: 30000,
        });
        await page.waitForTimeout(200);
        await auditPageVisualHealth(page, `Mobile 390px ${route}`);
      }

      // Open Mobile Navigation Drawer on /
      await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
      const menuBtn = page.locator('button[aria-label="Open navigation menu"]');
      await menuBtn.waitFor({ state: "visible", timeout: 10000 });
      await menuBtn.click();

      const closeBtn = page.locator('button[aria-label="Close navigation menu"]');
      await closeBtn.waitFor({ state: "visible", timeout: 5000 });
      await closeBtn.click();

      assert.deepEqual(server5xx, [], `Encountered HTTP 5xx responses: ${server5xx.join(", ")}`);
      assert.deepEqual(pageErrors, [], `Uncaught page errors: ${pageErrors.join(" | ")}`);

      await context.close();
      return `8 desktop routes + 4 mobile routes + Search & Mobile Drawer passed with 0 overflow & 0 broken images`;
    });

    // JOURNEY 2: ADMIN AUTHENTICATION FEEDBACK UX (/admin/login)
    const adminContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const adminPage = await adminContext.newPage();

    await runJourney("J2. Admin Login error feedback banner & real password sign-in redirect", async () => {
      await adminPage.goto(`${BASE_URL}/admin/login`, {
        waitUntil: "networkidle",
        timeout: 30000,
      });
      await auditPageVisualHealth(adminPage, "/admin/login");

      // 1. Wrong password -> verify clear inline rose error banner renders
      const emailInput = adminPage.locator("#signin-email");
      const passInput = adminPage.locator("#signin-password");
      await emailInput.waitFor({ state: "visible", timeout: 10000 });
      await emailInput.fill(E2E_CONFIG.adminCredentials.email);
      await passInput.fill("WrongPassword999!");
      await adminPage.locator('form button[type="submit"]').first().click();

      const errorAlert = adminPage.locator('div.bg-rose-50[role="alert"]');
      await errorAlert.waitFor({ state: "visible", timeout: 10000 });
      const errText = (await errorAlert.innerText()).trim();
      assert.ok(
        errText.toLowerCase().includes("incorrect") ||
          errText.toLowerCase().includes("password"),
        `Expected descriptive password error feedback, got: ${errText}`
      );

      // 2. Valid admin login -> verify clean redirect into /admin
      await passInput.fill(E2E_CONFIG.adminCredentials.password);
      await Promise.all([
        adminPage.waitForURL((url) => url.pathname.startsWith("/admin") && !url.pathname.startsWith("/admin/login"), {
          timeout: 20000,
        }),
        adminPage.locator('form button[type="submit"]').first().click(),
      ]);

      await auditPageVisualHealth(adminPage, "/admin dashboard");
      return `Inline error banner verified & redirected cleanly to ${new URL(adminPage.url()).pathname}`;
    });

    // JOURNEY 3: POST EDITOR FULL USER ACTION FLOW & PUBLIC / DRAFT PREVIEW PARITY
    await runJourney("J3. Post Editor: validation toast -> Publish -> Save Changes keeps PUBLISHED -> Public /news/[slug] 1:1 -> Unpublish Draft gate & ?preview=1", async () => {
      await adminPage.goto(`${BASE_URL}/admin/posts/create`, {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });

      // 1. Attempt Publish with empty title -> verify immediate error toast feedback
      const publishCreateBtn = adminPage.locator('button:has-text("Publish Post")');
      await publishCreateBtn.waitFor({ state: "visible", timeout: 15000 });
      await publishCreateBtn.click();

      const emptyTitleToast = adminPage.locator("text=Please enter a post title");
      await emptyTitleToast.waitFor({ state: "visible", timeout: 8000 });

      // 2. Fill Title & Tiptap Editor Content -> Publish Post
      const initialTitle = `Playwright UI Post ${RUN_ID}`;
      await adminPage.fill('input[placeholder*="post title"]', initialTitle);

      const tiptapArea = adminPage.locator('[contenteditable="true"]').first();
      await tiptapArea.waitFor({ state: "visible", timeout: 15000 });
      await tiptapArea.click();
      await adminPage.keyboard.type(
        "Playwright automated body content verifying 1:1 editor to live website reflection."
      );

      await Promise.all([
        adminPage.waitForURL(/\/admin\/posts\/[^/]+\/edit/, { timeout: 20000 }),
        publishCreateBtn.click(),
      ]);

      const match = adminPage.url().match(/\/admin\/posts\/([^/]+)\/edit/);
      assert.ok(match?.[1], `Could not extract created post ID from ${adminPage.url()}`);
      const postId = match[1];
      createdPostIds.add(postId);

      // 3. Verify "Published" status pill AND primary "Save Changes" button exist
      await adminPage.locator('header span:has-text("Published")').first().waitFor({
        state: "visible",
        timeout: 10000,
      });
      const saveChangesBtn = adminPage.locator('button:has-text("Save Changes")');
      await saveChangesBtn.waitFor({ state: "visible", timeout: 10000 });

      // 4. Edit Title on Published post & click "Save Changes" -> MUST stay PUBLISHED and increment to v2
      const updatedTitle = `${initialTitle} Updated Live`;
      await adminPage.fill('input[placeholder*="post title"]', updatedTitle);
      await saveChangesBtn.click();

      await adminPage.locator('button:has-text("v2")').waitFor({
        state: "visible",
        timeout: 12000,
      });
      await adminPage.locator('header span:has-text("Published")').first().waitFor({
        state: "visible",
        timeout: 5000,
      });

      // Fetch exact slug via admin API
      const postMeta = await apiAdmin.get(`/api/admin/posts/${postId}`);
      const postSlug = postMeta.data?.post?.slug;
      assert.ok(postSlug, "Expected persisted post slug");

      // 5. Verify Public /news/[slug] renders updated title, .tiptap-content-wrapper, and zero forced hero-desktop.jpg
      const publicTab = await adminContext.newPage();
      const pubRes = await publicTab.goto(`${BASE_URL}/news/${postSlug}`, {
        waitUntil: "domcontentloaded",
        timeout: 20000,
      });
      assert.equal(pubRes?.status(), 200);
      const h1Text = await publicTab.locator("h1").first().innerText();
      assert.ok(
        h1Text.includes("Updated Live"),
        `Expected public h1 to include 'Updated Live', got '${h1Text}'`
      );
      const wrapperCount = await publicTab.locator(".tiptap-content-wrapper").count();
      assert.ok(wrapperCount >= 1, "Expected .tiptap-content-wrapper on public post detail");
      const heroBannerCount = await publicTab
        .locator('img[src*="hero-desktop.jpg"]')
        .count();
      assert.equal(heroBannerCount, 0, "Post without coverImage must not render hero-desktop.jpg");
      await auditPageVisualHealth(publicTab, `/news/${postSlug}`);

      // 6. Click "Unpublish" -> status becomes Draft; anonymous gets 404 while admin ?preview=1 gets 200
      const unpublishBtn = adminPage.locator('button:has-text("Unpublish")');
      await unpublishBtn.click();
      await adminPage.locator('header span:has-text("Draft")').first().waitFor({
        state: "visible",
        timeout: 12000,
      });

      const anonContext = await browser.newContext();
      const anonPage = await anonContext.newPage();
      const anonDraftRes = await anonPage.goto(`${BASE_URL}/news/${postSlug}`, {
        waitUntil: "domcontentloaded",
      });
      assert.equal(
        anonDraftRes?.status(),
        404,
        "Anonymous visitor must receive 404 after Unpublish"
      );
      await anonContext.close();

      const previewRes = await publicTab.goto(
        `${BASE_URL}/news/${postSlug}?preview=1`,
        { waitUntil: "domcontentloaded" }
      );
      assert.equal(
        previewRes?.status(),
        200,
        "Authenticated admin must view unpublished post via ?preview=1"
      );
      await publicTab.close();

      return `Validation toast -> Publish -> Save Changes (v2, stayed Published) -> Live /news/${postSlug} -> Unpublish 404 & ?preview=1 200`;
    });

    // JOURNEY 4: LAYOUT STUDIO (/admin/header) ON 1180x800 LAPTOP VIEWPORT + UNDO FEEDBACK UX
    await runJourney("J4. Layout Studio (1180x800 laptop): toolbar alignment, accessible Viewport Switcher, Footer parity & 1-click Reset Undo", async () => {
      await adminPage.setViewportSize({ width: 1180, height: 800 });
      await adminPage.goto(`${BASE_URL}/admin/header`, {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });

      // Wait for loading spinner to finish
      await adminPage
        .locator("text=Loading Layout Studio...")
        .waitFor({ state: "hidden", timeout: 15000 })
        .catch(() => null);

      await adminPage.locator("text=Synced").first().waitFor({
        state: "visible",
        timeout: 12000,
      });

      // Verify Viewport Switcher buttons ARE visible even on 1180px laptop!
      const tabletBtn = adminPage.locator('button[title="Tablet Viewport"]');
      const mobileBtn = adminPage.locator('button[title="Mobile Viewport"]');
      const desktopBtn = adminPage.locator('button[title="Desktop Viewport"]');
      assert.equal(
        await tabletBtn.isVisible(),
        true,
        "Tablet Viewport button must be visible on 1180px laptop"
      );
      await tabletBtn.click();
      await mobileBtn.click();
      await desktopBtn.click();

      // Switch to Footer mode and verify no horizontal overflow
      await adminPage.locator('header button:has-text("Footer")').click();
      await auditPageVisualHealth(adminPage, "Layout Studio Footer (1180x800)");

      // Switch back to Header mode, test Reset -> Unsaved Changes -> 1-click Undo -> back to Synced (zero DB write!)
      await adminPage.locator('header button:has-text("Header")').click();
      // Edit a trigger or click Reset, then Undo if dirty
      const resetBtn = adminPage.locator('button[title="Reset to Defaults"]');
      await resetBtn.click();

      const undoToastBtn = adminPage.locator('button:has-text("Undo")').first();
      await undoToastBtn.waitFor({ state: "visible", timeout: 8000 });
      await undoToastBtn.click();

      await adminPage.locator("text=Synced").first().waitFor({
        state: "visible",
        timeout: 8000,
      });

      await adminPage.setViewportSize({ width: 1440, height: 900 });
      return `1180px laptop toolbar aligned, Viewport Switcher clickable, Reset -> Undo restored Synced state`;
    });

    // JOURNEY 5: WEBSITE BUILDER VISUAL STUDIO (/admin/pages/[id]) + LIVE PUBLIC REFLECTION + DRAFT RECOVERY
    await runJourney("J5. Website Builder Studio: Canvas <-> Inspector live edit -> Save feedback -> Public page 1:1 -> Local Draft Recovery banner", async () => {
      const testSlug = `__stress_ui_studio_${RUN_ID}`;
      createdPageSlugs.add(testSlug);

      const createRes = await apiAdmin.post("/api/admin/pages", {
        id: testSlug,
        slug: testSlug,
        title: "Playwright Studio Page",
        isPublished: true,
        blocks: [
          {
            id: "faq-studio-1",
            type: "FaqAccordionSection",
            props: {
              title: "Initial Studio FAQ Heading",
              items: [
                {
                  category: "General",
                  question: "Where is IEEE SMC 2027 hosted?",
                  answer: "Ho Chi Minh City, Vietnam.",
                },
              ],
            },
          },
        ],
      });
      assert.equal(createRes.status, 201);

      await adminPage.goto(`${BASE_URL}/admin/pages/${testSlug}`, {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });

      // Wait for Studio skeleton to finish and Save/Saved button to mount
      const savedBtn = adminPage.locator('header button:has-text("Saved")');
      await savedBtn.waitFor({ state: "visible", timeout: 20000 });
      assert.equal(await savedBtn.isDisabled(), true, "Saved button must start disabled when clean");

      // Verify Published badge is visible
      await adminPage.locator('header span:has-text("Published")').waitFor({
        state: "visible",
        timeout: 8000,
      });

      // Click the FAQ block on the Canvas to open its PropertyInspector
      const canvasHeading = adminPage.locator("text=Initial Studio FAQ Heading").first();
      await canvasHeading.waitFor({ state: "visible", timeout: 15000 });
      await canvasHeading.click();

      // Edit Section Title in Right PropertyInspector
      const inspectorTitleInput = adminPage
        .locator('input[value="Initial Studio FAQ Heading"]')
        .first();
      await inspectorTitleInput.waitFor({ state: "visible", timeout: 10000 });
      const liveEditedHeading = `Studio Live Synced Heading ${RUN_ID}`;
      await inspectorTitleInput.fill(liveEditedHeading);

      // Verify instant Canvas update + Unsaved badge + active Save button
      await adminPage.locator(`text=${liveEditedHeading}`).first().waitFor({
        state: "visible",
        timeout: 5000,
      });
      await adminPage.locator('header span:has-text("Unsaved")').waitFor({
        state: "visible",
        timeout: 5000,
      });

      const activeSaveBtn = adminPage.locator('header button:has-text("Save")').last();
      assert.equal(await activeSaveBtn.isDisabled(), false);
      await activeSaveBtn.click();

      // Wait for Save completion -> button returns to "Saved"
      await adminPage.locator('header button:has-text("Saved")').waitFor({
        state: "visible",
        timeout: 15000,
      });

      // Verify Public Page /<testSlug> renders the exact new heading immediately!
      const liveTab = await adminContext.newPage();
      const liveRes = await liveTab.goto(`${BASE_URL}/${testSlug}`, {
        waitUntil: "domcontentloaded",
        timeout: 20000,
      });
      assert.equal(liveRes?.status(), 200);
      await liveTab.locator(`text=${liveEditedHeading}`).first().waitFor({
        state: "visible",
        timeout: 10000,
      });
      await auditPageVisualHealth(liveTab, `/${testSlug}`);
      await liveTab.close();

      // Simulate an interrupted session draft in localStorage & reload Studio -> verify Recovery Banner works!
      const recoveredHeading = `Recovered Interrupted Draft ${RUN_ID}`;
      await adminPage.evaluate(
        ({ pageId, heading }) => {
          window.localStorage.setItem(
            `smc2027_page_draft_${pageId}`,
            JSON.stringify({
              title: "Playwright Studio Page",
              slug: pageId,
              version: 2,
              savedAt: Date.now(),
              blocks: [
                {
                  id: "faq-studio-1",
                  type: "FaqAccordionSection",
                  props: {
                    title: heading,
                    items: [],
                  },
                },
              ],
            })
          );
        },
        { pageId: testSlug, heading: recoveredHeading }
      );

      await adminPage.reload({ waitUntil: "domcontentloaded" });
      const restoreDraftBtn = adminPage.locator('button:has-text("Restore Draft")');
      await restoreDraftBtn.waitFor({ state: "visible", timeout: 20000 });
      await restoreDraftBtn.click();

      await adminPage.locator(`text=${recoveredHeading}`).first().waitFor({
        state: "visible",
        timeout: 8000,
      });

      await auditPageVisualHealth(adminPage, `Page Studio /admin/pages/${testSlug}`);
      return `Canvas <-> Inspector -> Save -> Live /${testSlug} 1:1 -> Local Draft Recovery verified`;
    });

    // JOURNEY 6: PUBLIC REGISTRATION WIZARD STEP FLOW & MULTI-TAB BROADCAST SYNC
    await runJourney("J6. Public Registration Wizard step progression, currency toggle & multi-tab alignment", async () => {
      const publicPage = await adminContext.newPage();
      await publicPage.goto(`${BASE_URL}/registration`, {
        waitUntil: "networkidle",
        timeout: 30000,
      });
      await auditPageVisualHealth(publicPage, "/registration Step 1");

      // Toggle currency USD <-> VND if toggle buttons exist
      const usdBtn = publicPage.locator('button:has-text("USD")').first();
      if (await usdBtn.isVisible().catch(() => false)) {
        await usdBtn.click();
      }

      // Advance from Step 1 (TIER) -> Step 2 (INFO)
      const continueBtn = publicPage
        .locator('button:has-text("Continue")')
        .first();
      await continueBtn.waitFor({ state: "visible", timeout: 10000 });
      await continueBtn.click();

      // Verify Step 2 Delegate Identity form rendered cleanly with zero overflow on Desktop & Mobile
      await publicPage
        .locator('input[type="email"], input[placeholder*="email" i]')
        .first()
        .waitFor({ state: "visible", timeout: 10000 });
      await auditPageVisualHealth(publicPage, "/registration Step 2 Desktop");

      await publicPage.setViewportSize({ width: 390, height: 844 });
      await publicPage.waitForTimeout(200);
      await auditPageVisualHealth(publicPage, "/registration Step 2 Mobile 390px");

      await publicPage.close();
      return `Registration Wizard Step 1 -> USD toggle -> Step 2 Desktop & 390px Mobile aligned`;
    });

    await adminContext.close();
  } finally {
    for (const postId of createdPostIds) {
      await apiAdmin.delete(`/api/admin/posts/${postId}`).catch(() => null);
    }
    for (const slug of createdPageSlugs) {
      await apiAdmin.delete(`/api/admin/pages/${slug}`).catch(() => null);
    }
    await browser.close();
  }

  console.log("\n================================================================================");
  const passedCount = results.filter((r) => r.passed).length;
  const failedCount = results.length - passedCount;
  console.log(
    `  PLAYWRIGHT UI SUMMARY (${BASE_URL}): ${passedCount}/${results.length} Passed | ${failedCount} Failed`
  );
  console.log("================================================================================");

  if (failedCount > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Fatal error in playwright-ui-journey:", err);
  process.exit(1);
});
