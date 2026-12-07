import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  applySharedBlockSyncToTargetBlocks,
  extractChangedSourceBlocks,
} from "../../src/lib/block-sync";
import {
  normalizeFooterConfig,
  isExternalOrFileHref,
} from "../../src/lib/footer-config";
import { CmsService } from "../../src/services/cms.service";
import { Footer, type FooterProps } from "../../src/components/layout/Footer";
import { CommitteesSection } from "../../src/components/sections/CommitteesSection";
import { ContactCards } from "../../src/components/sections/ContactCards";
import { NewsList } from "../../src/components/sections/NewsList";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";

test("extractChangedSourceBlocks isolates only edited blocks so untouched blocks never clobber other pages", () => {
  const previousHomeBlocks = [
    {
      id: "hero-1",
      type: "HeroCarousel",
      props: { title: "Original Hero" },
    },
    {
      id: "comm-1",
      type: "CommitteesSection",
      props: { title: "Original Committee" },
    },
  ];

  const savedHomeBlocks = [
    {
      id: "hero-1",
      type: "HeroCarousel",
      props: { title: "Updated Hero Headline" },
    },
    {
      id: "comm-1",
      type: "CommitteesSection",
      props: { title: "Original Committee" },
    },
  ];

  const changed = extractChangedSourceBlocks(previousHomeBlocks, savedHomeBlocks);
  assert.equal(changed.length, 1);
  assert.equal(changed[0].type, "HeroCarousel");

  // Applying delta blocks to /committees leaves newer edits on /committees untouched
  const committeesBlocks = [
    {
      id: "comm-page-1",
      type: "CommitteesSection",
      props: { title: "Newer Committee Saved On /committees" },
    },
  ];
  const syncRes = applySharedBlockSyncToTargetBlocks(changed, committeesBlocks);
  assert.equal(syncRes.changed, false);
  assert.equal(
    syncRes.updated[0].props?.title,
    "Newer Committee Saved On /committees"
  );
});

test("applySharedBlockSyncToTargetBlocks syncs canonical aliases and bidirectional Venue <-> Travel blocks", () => {
  const homeEditedBlocks = [
    {
      id: "vid-1",
      type: "MediaGallerySection",
      props: { title: "HCM-UTE Host Video" },
    },
    {
      id: "spon-1",
      type: "SponsorshipSection",
      props: { title: "Strategic Partners" },
    },
    {
      id: "venue-1",
      type: "VenueLocationSection",
      props: {
        venueName: "Sheraton Saigon Grand Opera",
        transitCards: [{ title: "Metro Line 1", detail: "Opera House Station" }],
        attractions: [{ name: "Ben Thanh Market", category: "Heritage" }],
      },
    },
  ];

  const travelTargetBlocks = [
    { id: "t-ov", type: "VenueOverviewBlock", props: {} },
    { id: "t-tr", type: "TransitLogisticsBlock", props: {} },
    { id: "t-at", type: "CityAttractionsBlock", props: {} },
    { id: "t-vd", type: "ConferenceVideo", props: {} },
    { id: "t-sp", type: "Sponsors", props: {} },
  ];

  const res = applySharedBlockSyncToTargetBlocks(
    homeEditedBlocks,
    travelTargetBlocks
  );
  assert.equal(res.changed, true);
  assert.equal(res.updated[0].props?.venueName, "Sheraton Saigon Grand Opera");
  assert.deepEqual(res.updated[1].props?.cards, [
    { title: "Metro Line 1", detail: "Opera House Station" },
  ]);
  assert.deepEqual(res.updated[2].props?.attractions, [
    { name: "Ben Thanh Market", category: "Heritage" },
  ]);
  assert.equal(res.updated[3].props?.title, "HCM-UTE Host Video");
  assert.equal(res.updated[4].props?.title, "Strategic Partners");
});

test("normalizeFooterConfig preserves cleared fields, empty socialLinks, and derives hotlineRaw", () => {
  const edited = normalizeFooterConfig({
    heading: "",
    cfpButtonLabel: "",
    hotline: "+84 (28) 3896-1333",
    hotlineRaw: "+84981479507",
    contactEmail: "",
    socialLinks: [],
    linkGroups: [
      {
        heading: "Quick Access",
        links: [{ label: "Deadlines", href: "#dates" }],
      },
    ],
  });

  assert.equal(edited.heading, "");
  assert.equal(edited.cfpButtonLabel, "");
  assert.equal(edited.contactEmail, "");
  assert.equal(edited.hotlineRaw, "+842838961333");
  assert.deepEqual(edited.socialLinks, []);
  assert.equal(edited.linkGroups[0].links[0].href, "/#dates");

  const clearedPhone = normalizeFooterConfig({ hotline: "" });
  assert.equal(clearedPhone.hotline, "");
  assert.equal(clearedPhone.hotlineRaw, "");
});

test("CmsService Last-Known-Good store updates and clears immediately on page/layout mutations", () => {
  const svc = new CmsService();
  svc.setPageLkg({
    id: "travel",
    slug: "travel",
    title: "Venue & Travel",
    blocks: [{ id: "b1", type: "VenueOverviewBlock", props: { title: "Saved" } }],
    content: { root: { title: "Venue & Travel", slug: "travel" }, content: [] },
    version: 5,
    is_published: true,
    meta_title: "Venue",
    meta_description: "Desc",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  assert.equal(svc.getCachedPage("/travel")?.version, 5);
  svc.removePageLkg("travel", "travel");
  assert.equal(svc.getCachedPage("travel"), null);
});

test("isExternalOrFileHref detects MinIO proxy files, documents, external URLs, and mailto/tel links", () => {
  assert.equal(isExternalOrFileHref("/api/images/2026/cfp.pdf"), true);
  assert.equal(isExternalOrFileHref("/templates/IEEE-conference-template.zip"), true);
  assert.equal(isExternalOrFileHref("/templates/word-template.docx"), true);
  assert.equal(isExternalOrFileHref("https://easychair.org/cfp/smc2027"), true);
  assert.equal(isExternalOrFileHref("mailto:ieeesmc2027@hcmute.edu.vn"), true);
  assert.equal(isExternalOrFileHref("tel:+84981479507"), true);
  assert.equal(isExternalOrFileHref("/submissions", true), true);
  assert.equal(isExternalOrFileHref("/submissions"), false);
  assert.equal(isExternalOrFileHref("/#dates"), false);
});

test("Footer renders both secondaryDescription and universityNote independently and syncs CFP links", () => {
  const normalized = normalizeFooterConfig({
    secondaryDescription: "Ho Chi Minh City University of Technology and Engineering",
    universityNote: "A premier hub for technical education, research, and innovation in Vietnam.",
    cfpPdfUrl: "/api/images/uploads/custom-cfp-2027.pdf",
    socialLinks: [
      { label: "YouTube Channel", href: "https://youtube.com/@hcmute" },
    ],
  });

  assert.equal(
    normalized.linkGroups
      .flatMap((g) => g.links)
      .find((l) => l.label.includes("CFP"))?.href,
    "/api/images/uploads/custom-cfp-2027.pdf"
  );
  assert.equal(normalized.socialLinks[0].platform, "youtube");

  const html = renderToStaticMarkup(
    React.createElement<FooterProps>(Footer, { initialConfig: normalized })
  );
  assert.ok(
    html.includes("Ho Chi Minh City University of Technology and Engineering"),
    "Footer should render secondaryDescription"
  );
  assert.ok(
    html.includes(
      "A premier hub for technical education, research, and innovation in Vietnam."
    ),
    "Footer must also render universityNote instead of swallowing it"
  );
});

test("CommitteesSection and ContactCards avoid duplicate '&' headings and respect cleared titleAccent", () => {
  const ampersandHtml = renderToStaticMarkup(
    React.createElement(CommitteesSection, {
      title: "Organizing & Technical Committees",
      titleAccent: "& Leadership",
      groups: [],
    })
  );
  assert.ok(ampersandHtml.includes("Organizing"));
  assert.ok(ampersandHtml.includes("&amp; Technical Committees"));
  assert.ok(
    !ampersandHtml.includes("&amp; Leadership"),
    "Should not duplicate '& Leadership' when title already contains '&'"
  );

  const clearedAccentHtml = renderToStaticMarkup(
    React.createElement(CommitteesSection, {
      title: "International Steering Board",
      titleAccent: "",
      groups: [],
    })
  );
  assert.ok(clearedAccentHtml.includes("International Steering Board"));
  assert.ok(
    !clearedAccentHtml.includes("Leadership"),
    "Explicitly cleared titleAccent='' must not resurrect '& Leadership'"
  );

  const contactClearedHtml = renderToStaticMarkup(
    React.createElement(ContactCards, {
      title: "Conference Secretariat",
      titleAccent: "",
      cards: [],
    })
  );
  assert.ok(contactClearedHtml.includes("Conference Secretariat"));
  assert.ok(!contactClearedHtml.includes("Get in Touch"));
});

test("NewsList uses valid conference lockup placeholder when coverImage is empty", () => {
  const mockRouter = {
    back: () => {},
    forward: () => {},
    refresh: () => {},
    push: () => {},
    replace: () => {},
    prefetch: () => {},
  } as unknown as React.ContextType<typeof AppRouterContext>;
  const html = renderToStaticMarkup(
    React.createElement(
      AppRouterContext.Provider,
      { value: mockRouter },
      React.createElement(NewsList, {
        items: [
          {
            id: "p1",
            slug: "hcm-ute-to-host-ieee-smc-2027-vietnam",
            title: "HCM-UTE to Host IEEE SMC 2027",
            date: "12/07/2026",
            day: "07",
            month: "12",
            year: "2026",
            category: "General News",
            summary: "Official announcement",
            content: "Official announcement",
            image: "",
          },
        ],
      })
    )
  );
  assert.ok(
    html.includes("/logo/ieee-smc-2027-conference-lockup-transparent.png"),
    "Post without coverImage should render transparent conference lockup"
  );
  assert.ok(
    !html.includes("/news/keynote-hoi-thao.jpg"),
    "Must never reference missing /news/keynote-hoi-thao.jpg"
  );
});

test("All static public asset paths in conference defaults and post editor sync invariants are intact", () => {
  const repoRoot = path.resolve(__dirname, "../..");
  const filesToCheck = [
    "src/modules/website-builder/registry/conference-content-fields.ts",
    "src/components/sections/NewsList.tsx",
    "src/lib/header-config.ts",
    "src/lib/footer-config.ts",
  ];
  const assetRegex =
    /["'](\/(?:images|assets|logo|carousel|news|chairs|templates)\/[^"'?#]+\.(?:jpg|jpeg|png|svg|webp|pdf|zip|docx|tex))["']/g;

  for (const relFile of filesToCheck) {
    const source = fs.readFileSync(path.join(repoRoot, relFile), "utf8");
    let match: RegExpExecArray | null;
    while ((match = assetRegex.exec(source)) !== null) {
      const publicAssetPath = path.join(repoRoot, "public", match[1]);
      assert.ok(
        fs.existsSync(publicAssetPath),
        `Missing static asset in public/: ${match[1]} (referenced in ${relFile})`
      );
    }
  }

  // Verify PostEditorForm keeps PUBLISHED status via Save Changes and view counter does not mutate updated_at
  const postEditorSource = fs.readFileSync(
    path.join(repoRoot, "src/components/admin/posts/PostEditorForm.tsx"),
    "utf8"
  );
  assert.ok(
    postEditorSource.includes('handleSave("PUBLISHED")') &&
      postEditorSource.includes("Save Changes"),
    "PostEditorForm must provide Save Changes preserving PUBLISHED status"
  );

  const publicNewsDetailSource = fs.readFileSync(
    path.join(repoRoot, "src/app/news/[slug]/page.tsx"),
    "utf8"
  );
  assert.ok(
    publicNewsDetailSource.includes('UPDATE "posts" SET "views"') &&
      !publicNewsDetailSource.includes("views: { increment: 1 }"),
    "Public post detail must increment views without mutating @updatedAt"
  );
  assert.ok(
    !publicNewsDetailSource.includes("/carousel/hero-desktop.jpg"),
    "Public post detail must not force hero-desktop.jpg when coverImage is cleared"
  );
});
