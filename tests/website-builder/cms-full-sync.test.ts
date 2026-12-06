import test from "node:test";
import assert from "node:assert/strict";
import {
  applySharedBlockSyncToTargetBlocks,
  extractChangedSourceBlocks,
} from "../../src/lib/block-sync";
import { normalizeFooterConfig } from "../../src/lib/footer-config";
import { CmsService } from "../../src/services/cms.service";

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
