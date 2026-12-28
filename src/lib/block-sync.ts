import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { cmsService } from "@/services";
import { revalidatePagePaths } from "@/lib/page-cache";
import { extractPageBlocks } from "@/lib/page-blocks";
import {
  DEFAULT_FOOTER_CONFIG,
  normalizeFooterConfig,
  normalizeFooterHref,
} from "@/lib/footer-config";
import { DEFAULT_HEADER_DATA, normalizeHeaderConfig } from "@/lib/header-config";

export type PageBlockLike = {
  id?: string;
  type?: string;
  props?: Record<string, unknown>;
  hidden?: boolean;
  [key: string]: unknown;
};

/**
 * Canonical families of shared conference blocks and their legacy/alias names.
 * Editing ANY block in a family on ANY page automatically propagates its props
 * to all blocks in the same family across every other page.
 *
 * Page-specific layout/hero/text blocks (HeroCarousel, RichTextBlock, CustomHTML,
 * Grid, Columns, etc.) are intentionally excluded so each page keeps its own layout.
 */
export const SHARED_BLOCK_FAMILIES: readonly (readonly string[])[] = [
  ["CommitteesSection", "Committee"],
  ["ContactCards", "ContactSupportSection"],
  ["FAQ", "FaqAccordionSection"],
  ["Keynotes", "KeynoteSpeakersSection"],
  ["ConferenceVideo", "ConferenceVideoSection", "MediaGallerySection"],
  ["NewsList", "NewsGridSection"],
  ["ImportantDates", "ImportantDatesSection"],
  ["TracksExplorer", "ConferenceTracksSection"],
  ["PaperTemplates", "PaperSubmissionGuidelinesSection"],
  ["CallForPapers"],
  ["SubmissionPortalsBlock"],
  ["CfpPoliciesBlock"],
  ["SubmissionCategoriesBlock"],
  ["CfpBrochureBannerBlock"],
  ["CfpSubscribe"],
  ["VenueOverviewBlock", "Venue", "VenueLocationSection"],
  ["TransitLogisticsBlock"],
  ["VisitorInfoBlock"],
  ["CityAttractionsBlock"],
  ["Sponsors", "SponsorsSection", "SponsorshipSection"],
  ["RegistrationWizardBlock"],
  ["RegistrationFeeTableBlock", "PaymentMethods", "RegistrationFeesSection"],
  ["PaymentChannelsBlock"],
  ["VatInvoiceNoticeBlock"],
  ["ScheduleTimelineSection"],
  ["TechnicalSessionsBlock"],
  ["WorkshopTutorialSection"],
  ["AwardsSection"],
  ["PastConferencesSection"],
  ["VisaInformationSection"],
  ["TravelAccommodationSection"],
  ["ConferenceHighlights", "ConferenceHighlightsSection"],
  ["About", "AboutConferenceSection"],
  ["WelcomeLetter", "WelcomeLetterSection"],
] as const;

const TYPE_TO_FAMILY_INDEX = new Map<string, number>();
SHARED_BLOCK_FAMILIES.forEach((family, idx) => {
  for (const type of family) {
    TYPE_TO_FAMILY_INDEX.set(type, idx);
  }
});

const COMMITTEE_TYPES = new Set(["CommitteesSection", "Committee"]);

function hasNonEmptyProps(props: unknown): boolean {
  return Boolean(props && typeof props === "object" && Object.keys(props).length > 0);
}

function mergeAllDefinedProps(
  targetProps: Record<string, unknown> | undefined,
  sourceProps: Record<string, unknown>
): Record<string, unknown> {
  const nextProps: Record<string, unknown> = { ...(targetProps || {}) };
  for (const [key, val] of Object.entries(sourceProps)) {
    if (val !== undefined) {
      nextProps[key] = structuredClone(val);
    }
  }
  return nextProps;
}

function extractCfpPdfUrl(blocks: PageBlockLike[]): string | undefined {
  for (const b of blocks) {
    if (
      (b?.type === "CfpPoliciesBlock" ||
        b?.type === "CfpBrochureBannerBlock" ||
        b?.type === "CallForPapers") &&
      typeof b.props?.cfpPdfUrl === "string" &&
      b.props.cfpPdfUrl.trim().length > 0
    ) {
      return b.props.cfpPdfUrl.trim();
    }
  }
  return undefined;
}

/**
 * Pure, deterministic universal shared-block propagation from a saved source page's blocks
 * into another page's blocks. Handles:
 * - ALL shared conference block families (Committees, ContactCards, FAQ, Keynotes,
 *   ConferenceVideo, NewsList, ImportantDates, TracksExplorer, PaperTemplates,
 *   Sponsors, Venue, Registration, Schedule, TechnicalSessions, Workshops, Awards, etc.)
 * - Bidirectional monolithic `CallForPapers` <-> split CFP blocks (`CfpPoliciesBlock`,
 *   `SubmissionCategoriesBlock`, `CfpBrochureBannerBlock`)
 * - Global `cfpPdfUrl` propagation across CFP blocks, SubmissionCountdown, and FooterSection
 * - Legacy duplicate `Committee` cleanup when `CommitteesSection` exists
 */
export function applySharedBlockSyncToTargetBlocks(
  sourceBlocks: PageBlockLike[],
  targetBlocks: PageBlockLike[]
): { updated: PageBlockLike[]; changed: boolean; syncedCfpPdfUrl?: string } {
  let changed = false;

  // Index source blocks by exact type and by canonical family index
  const sourceByType = new Map<string, PageBlockLike>();
  const sourceByFamily = new Map<number, PageBlockLike>();

  for (const b of sourceBlocks) {
    if (!b?.type || !hasNonEmptyProps(b.props)) continue;
    sourceByType.set(b.type, b);
    const familyIdx = TYPE_TO_FAMILY_INDEX.get(b.type);
    if (familyIdx !== undefined) {
      // Prefer canonical (first) type in family if both exist on source page
      const existing = sourceByFamily.get(familyIdx);
      if (!existing || b.type === SHARED_BLOCK_FAMILIES[familyIdx][0]) {
        sourceByFamily.set(familyIdx, b);
      }
    }
  }

  const sourceCallForPapers = sourceByType.get("CallForPapers");
  const sourceCfpPolicies = sourceByType.get("CfpPoliciesBlock");
  const sourceSubmissionCategories = sourceByType.get("SubmissionCategoriesBlock");
  const sourceCfpBrochure = sourceByType.get("CfpBrochureBannerBlock");
  const sourceVenue =
    sourceByType.get("Venue") || sourceByType.get("VenueLocationSection");
  const sourceTransit = sourceByType.get("TransitLogisticsBlock");
  const sourceAttractions = sourceByType.get("CityAttractionsBlock");
  const syncedCfpPdfUrl = extractCfpPdfUrl(sourceBlocks);

  const targetHasCommitteesSection = targetBlocks.some(
    (b) => b?.type === "CommitteesSection"
  );
  const hasSourceCommittee = sourceByFamily.has(
    TYPE_TO_FAMILY_INDEX.get("CommitteesSection")!
  );

  // Deduplicate legacy Committee alias if target already has CommitteesSection
  const filteredTargets = targetBlocks.filter((block) => {
    if (
      hasSourceCommittee &&
      targetHasCommitteesSection &&
      block?.type === "Committee"
    ) {
      changed = true;
      return false;
    }
    return true;
  });

  const nextBlocks = filteredTargets.map((target) => {
    const type = target?.type || "";
    let nextProps: Record<string, unknown> = { ...(target.props || {}) };

    // 1. Universal family sync (matches exact type OR any alias in the same family)
    const familyIdx = TYPE_TO_FAMILY_INDEX.get(type);
    if (familyIdx !== undefined && sourceByFamily.has(familyIdx)) {
      const sourceBlock = sourceByFamily.get(familyIdx)!;
      if (
        !COMMITTEE_TYPES.has(type) ||
        type === "CommitteesSection" ||
        !targetHasCommitteesSection
      ) {
        nextProps = mergeAllDefinedProps(nextProps, sourceBlock.props!);
      }
    }

    // 2. Monolithic CallForPapers -> split CFP blocks
    if (sourceCallForPapers?.props) {
      const sp = sourceCallForPapers.props;
      if (type === "CfpPoliciesBlock" && !sourceCfpPolicies) {
        if (sp.title !== undefined) nextProps.title = structuredClone(sp.title);
        if (sp.subtitle !== undefined) nextProps.subtitle = structuredClone(sp.subtitle);
        if (sp.introText !== undefined) nextProps.introText = structuredClone(sp.introText);
        if (sp.downloadButtonLabel !== undefined) {
          nextProps.downloadButtonLabel = structuredClone(sp.downloadButtonLabel);
        }
        if (sp.cfpPdfUrl !== undefined) nextProps.cfpPdfUrl = structuredClone(sp.cfpPdfUrl);
        if (Array.isArray(sp.policyCards)) {
          nextProps.policies = structuredClone(sp.policyCards);
        }
      }
      if (type === "SubmissionCategoriesBlock" && !sourceSubmissionCategories) {
        if (Array.isArray(sp.trackCards)) {
          nextProps.categories = structuredClone(sp.trackCards);
        }
      }
      if (type === "CfpBrochureBannerBlock" && !sourceCfpBrochure) {
        if (sp.cfpPdfUrl !== undefined) nextProps.cfpPdfUrl = structuredClone(sp.cfpPdfUrl);
        if (sp.brochureBanner && typeof sp.brochureBanner === "object") {
          const bb = sp.brochureBanner as Record<string, unknown>;
          if (bb.title !== undefined) nextProps.title = structuredClone(bb.title);
          if (bb.description !== undefined) nextProps.description = structuredClone(bb.description);
          if (bb.previewButtonLabel !== undefined) {
            nextProps.previewButtonLabel = structuredClone(bb.previewButtonLabel);
          }
          if (bb.hidePreviewButtonLabel !== undefined) {
            nextProps.hidePreviewButtonLabel = structuredClone(bb.hidePreviewButtonLabel);
          }
          if (bb.openButtonLabel !== undefined) {
            nextProps.openButtonLabel = structuredClone(bb.openButtonLabel);
          }
        }
      }
    }

    // 3. Split CFP blocks -> Monolithic CallForPapers (e.g. submissions/call-for-papers -> home)
    if (type === "CallForPapers" && !sourceCallForPapers) {
      if (sourceCfpPolicies?.props) {
        const sp = sourceCfpPolicies.props;
        if (sp.title !== undefined) nextProps.title = structuredClone(sp.title);
        if (sp.subtitle !== undefined) nextProps.subtitle = structuredClone(sp.subtitle);
        if (sp.introText !== undefined) nextProps.introText = structuredClone(sp.introText);
        if (sp.downloadButtonLabel !== undefined) {
          nextProps.downloadButtonLabel = structuredClone(sp.downloadButtonLabel);
        }
        if (sp.cfpPdfUrl !== undefined) nextProps.cfpPdfUrl = structuredClone(sp.cfpPdfUrl);
        if (Array.isArray(sp.policies)) {
          nextProps.policyCards = structuredClone(sp.policies);
        }
      }
      if (
        sourceSubmissionCategories?.props &&
        Array.isArray(sourceSubmissionCategories.props.categories)
      ) {
        nextProps.trackCards = structuredClone(sourceSubmissionCategories.props.categories);
      }
      if (sourceCfpBrochure?.props) {
        const sb = sourceCfpBrochure.props;
        if (sb.cfpPdfUrl !== undefined) nextProps.cfpPdfUrl = structuredClone(sb.cfpPdfUrl);
        const existingBanner =
          nextProps.brochureBanner && typeof nextProps.brochureBanner === "object"
            ? { ...(nextProps.brochureBanner as Record<string, unknown>) }
            : {};
        if (sb.title !== undefined) existingBanner.title = structuredClone(sb.title);
        if (sb.description !== undefined) existingBanner.description = structuredClone(sb.description);
        if (sb.previewButtonLabel !== undefined) {
          existingBanner.previewButtonLabel = structuredClone(sb.previewButtonLabel);
        }
        if (sb.hidePreviewButtonLabel !== undefined) {
          existingBanner.hidePreviewButtonLabel = structuredClone(sb.hidePreviewButtonLabel);
        }
        if (sb.openButtonLabel !== undefined) {
          existingBanner.openButtonLabel = structuredClone(sb.openButtonLabel);
        }
        if (Object.keys(existingBanner).length > 0) {
          nextProps.brochureBanner = existingBanner;
        }
      }
    }

    // 4. Bidirectional Venue (home) <-> TransitLogisticsBlock & CityAttractionsBlock (travel)
    if (sourceVenue?.props) {
      if (
        type === "TransitLogisticsBlock" &&
        !sourceTransit &&
        Array.isArray(sourceVenue.props.transitCards)
      ) {
        nextProps.cards = structuredClone(sourceVenue.props.transitCards);
      }
      if (
        type === "CityAttractionsBlock" &&
        !sourceAttractions &&
        Array.isArray(sourceVenue.props.attractions)
      ) {
        nextProps.attractions = structuredClone(sourceVenue.props.attractions);
      }
    }
    if ((type === "Venue" || type === "VenueLocationSection") && !sourceVenue) {
      if (sourceTransit?.props && Array.isArray(sourceTransit.props.cards)) {
        nextProps.transitCards = structuredClone(sourceTransit.props.cards);
      }
      if (
        sourceAttractions?.props &&
        Array.isArray(sourceAttractions.props.attractions)
      ) {
        nextProps.attractions = structuredClone(
          sourceAttractions.props.attractions
        );
      }
    }

    // 5. Propagate updated cfpPdfUrl to all CFP-linked blocks (excluding SubmissionCountdown, which is page/SS-specific)
    if (syncedCfpPdfUrl) {
      if (
        type === "CallForPapers" ||
        type === "CfpPoliciesBlock" ||
        type === "CfpBrochureBannerBlock" ||
        type === "FooterSection"
      ) {
        nextProps.cfpPdfUrl = syncedCfpPdfUrl;
      }

      if (type === "HeroCarousel" && Array.isArray(nextProps.slides)) {
        nextProps.slides = (nextProps.slides as Array<Record<string, unknown>>).map((slide) => {
          if (!slide || typeof slide !== "object") return slide;
          const sec = slide.secondaryAction as { label?: string; href?: string } | undefined;
          if (
            sec &&
            typeof sec.href === "string" &&
            (/\.pdf($|\?)/i.test(sec.href) ||
              sec.href.startsWith("/api/images/") ||
              /cfp/i.test(sec.label || ""))
          ) {
            return { ...slide, secondaryAction: { ...sec, href: syncedCfpPdfUrl } };
          }
          return slide;
        });
      }

      if (type === "Hero" && nextProps.secondaryAction && typeof nextProps.secondaryAction === "object") {
        const sec = nextProps.secondaryAction as { label?: string; href?: string };
        if (
          typeof sec.href === "string" &&
          (/\.pdf($|\?)/i.test(sec.href) ||
            sec.href.startsWith("/api/images/") ||
            /cfp/i.test(sec.label || ""))
        ) {
          nextProps.secondaryAction = { ...sec, href: syncedCfpPdfUrl };
        }
      }

      if (type === "FooterSection" && Array.isArray(nextProps.linkGroups)) {
        nextProps.linkGroups = (nextProps.linkGroups as Array<Record<string, unknown>>).map((grp) => {
          if (!grp || typeof grp !== "object" || !Array.isArray(grp.links)) return grp;
          return {
            ...grp,
            links: (grp.links as Array<Record<string, unknown>>).map((l) => {
              if (
                l &&
                typeof l.href === "string" &&
                (/\.pdf($|\?)/i.test(l.href) || /cfp/i.test(String(l.label || "")))
              ) {
                return { ...l, href: syncedCfpPdfUrl };
              }
              return l;
            }),
          };
        });
      }
    }

    if (JSON.stringify(target.props || {}) !== JSON.stringify(nextProps)) {
      changed = true;
      return { ...target, props: nextProps };
    }
    return target;
  });

  return { updated: nextBlocks, changed, syncedCfpPdfUrl };
}

function normalizeFooterBlockProps(props: Record<string, unknown>): Record<string, unknown> {
  const linkGroups = Array.isArray(props.linkGroups)
    ? props.linkGroups.map((group) => {
        if (!group || typeof group !== "object") return group;
        const g = group as Record<string, unknown>;
        return {
          ...g,
          links: Array.isArray(g.links)
            ? g.links.map((link) => {
                if (!link || typeof link !== "object") return link;
                const l = link as Record<string, unknown>;
                return {
                  ...l,
                  href:
                    typeof l.href === "string"
                      ? normalizeFooterHref(l.href)
                      : l.href,
                };
              })
            : [],
        };
      })
    : undefined;

  return {
    ...DEFAULT_FOOTER_CONFIG,
    ...props,
    ...(linkGroups !== undefined ? { linkGroups } : {}),
  };
}

/**
 * Return only blocks from `currentBlocks` that were added or whose `props` changed
 * relative to `previousBlocks`, preventing untouched blocks on a multi-section page
 * from overwriting newer edits saved on another page.
 */
export function extractChangedSourceBlocks(
  previousBlocks: unknown,
  currentBlocks: unknown
): PageBlockLike[] {
  const curr = Array.isArray(currentBlocks)
    ? (currentBlocks as PageBlockLike[])
    : [];
  if (!Array.isArray(previousBlocks)) return curr;
  const prev = previousBlocks as PageBlockLike[];

  const prevById = new Map<string, PageBlockLike>();
  const prevByFamily = new Map<number, PageBlockLike>();
  const prevByType = new Map<string, PageBlockLike>();

  for (const b of prev) {
    if (!b || typeof b !== "object") continue;
    if (b.id) prevById.set(b.id, b);
    if (b.type) {
      prevByType.set(b.type, b);
      const fam = TYPE_TO_FAMILY_INDEX.get(b.type);
      if (fam !== undefined && !prevByFamily.has(fam)) {
        prevByFamily.set(fam, b);
      }
    }
  }

  return curr.filter((b) => {
    if (!b || typeof b !== "object" || !b.type) return false;
    const fam = TYPE_TO_FAMILY_INDEX.get(b.type);
    const match =
      (b.id ? prevById.get(b.id) : undefined) ||
      prevByType.get(b.type) ||
      (fam !== undefined ? prevByFamily.get(fam) : undefined);
    if (!match) return true;
    return JSON.stringify(match.props || {}) !== JSON.stringify(b.props || {});
  });
}

async function persistUpdatedPageBlocks(
  targetPage: { id: string; slug: string; title: string; blocks: unknown; content: unknown },
  updatedBlocks: PageBlockLike[]
) {
  const existingContent =
    targetPage.content && typeof targetPage.content === "object"
      ? (targetPage.content as Record<string, unknown>)
      : {};
  const existingRoot =
    existingContent.root && typeof existingContent.root === "object"
      ? (existingContent.root as Record<string, unknown>)
      : {};

  const nextContent = {
    ...existingContent,
    root: {
      ...existingRoot,
      title: existingRoot.title || targetPage.title,
      slug: targetPage.slug,
    },
    content: updatedBlocks,
  };

  const saved = await prisma.page.update({
    where: { id: targetPage.id },
    data: {
      blocks: updatedBlocks as unknown as Prisma.InputJsonValue,
      content: nextContent as unknown as Prisma.InputJsonValue,
      version: { increment: 1 },
    },
  });

  cmsService.setPageLkg({
    id: saved.id,
    slug: saved.slug,
    title: saved.title,
    blocks: saved.blocks,
    content: saved.content,
    version: saved.version,
    is_published: saved.isPublished,
    meta_title: saved.metaTitle,
    meta_description: saved.metaDescription,
    created_at: saved.createdAt.toISOString(),
    updated_at: saved.updatedAt.toISOString(),
  });

  revalidatePagePaths(targetPage.slug);
}

const CORE_SYNCED_PAGE_SLUGS = new Set([
  "",
  "home",
  "index",
  "committees",
  "submissions",
  "call-for-papers",
  "program",
  "registration",
  "travel",
  "venue",
  "venue-travel",
  "news",
  "contact",
  "sponsors",
  "partnership-exhibition",
  "keynotes",
  "faq",
  "about",
]);

/**
 * Synchronize ALL shared conference sections across core canonical pages and global Settings
 * whenever a core page is saved or rolled back.
 * Custom sub-pages (such as individual Special Sessions, Call for Workshops, Call for Tutorials,
 * or dedicated SS pages) stay isolated so their custom deadlines, portals, and content never
 * overwrite each other or clobber core pages.
 */
export async function syncSharedBlocksAcrossPages(
  sourceSlug: string,
  savedBlocks: unknown,
  previousBlocks?: unknown
): Promise<void> {
  const fullBlockList = Array.isArray(savedBlocks)
    ? (savedBlocks as PageBlockLike[])
    : [];
  const blockList =
    previousBlocks !== undefined
      ? extractChangedSourceBlocks(previousBlocks, fullBlockList)
      : fullBlockList;

  if (blockList.length === 0) {
    return;
  }

  const normalizedSource = sourceSlug.replace(/^\/+|\/+$/g, "");
  if (!CORE_SYNCED_PAGE_SLUGS.has(normalizedSource)) {
    return;
  }

  // 1. Universal shared-block propagation across other core canonical pages (parallelized)
  const otherPages = await prisma.page.findMany({
    where: {
      slug: {
        not: normalizedSource,
        in: Array.from(CORE_SYNCED_PAGE_SLUGS).filter(Boolean),
      },
    },
    select: { id: true, slug: true, title: true, blocks: true, content: true },
  });

  let propagatedCfpPdfUrl: string | undefined;
  const pendingWrites: Promise<void>[] = [];

  for (const page of otherPages) {
    const pageBlocks = extractPageBlocks(page) as PageBlockLike[];
    const { updated, changed, syncedCfpPdfUrl } = applySharedBlockSyncToTargetBlocks(
      blockList,
      pageBlocks
    );
    if (syncedCfpPdfUrl) propagatedCfpPdfUrl = syncedCfpPdfUrl;
    if (changed) {
      pendingWrites.push(persistUpdatedPageBlocks(page, updated));
    }
  }

  if (pendingWrites.length > 0) {
    await Promise.all(pendingWrites);
  }

  // 2. Propagate updated cfpPdfUrl to global Header & Footer settings
  if (propagatedCfpPdfUrl) {
    const headerSetting = await prisma.setting.findUnique({ where: { key: "header" } });
    const normalizedHeader = normalizeHeaderConfig(
      (headerSetting?.data as Record<string, unknown> | null) || DEFAULT_HEADER_DATA
    );
    let headerChanged = false;
    const nextQuickLinks = (normalizedHeader.topbar?.quickLinks || []).map((ql) => {
      if (ql.id === "top-cfp-pdf" && ql.href !== propagatedCfpPdfUrl) {
        headerChanged = true;
        return { ...ql, href: propagatedCfpPdfUrl };
      }
      return ql;
    });
    if (headerChanged) {
      const updatedHeader = {
        ...normalizedHeader,
        topbar: { ...normalizedHeader.topbar, quickLinks: nextQuickLinks },
      };
      await cmsService.saveHeaderSetting(
        updatedHeader as unknown as Prisma.InputJsonValue
      );
    }

    const footerSetting = await prisma.setting.findUnique({ where: { key: "footer" } });
    if (footerSetting?.data && typeof footerSetting.data === "object") {
      const fData = footerSetting.data as Record<string, unknown>;
      if (fData.cfpPdfUrl !== propagatedCfpPdfUrl) {
        const updatedFooter = normalizeFooterConfig({
          ...fData,
          cfpPdfUrl: propagatedCfpPdfUrl,
        });
        await cmsService.saveFooterSetting(
          updatedFooter as unknown as Prisma.InputJsonValue
        );
      }
    }
    revalidatePagePaths("home");
    revalidatePagePaths("submissions");
    revalidatePagePaths("call-for-papers");
  }

  // 3. FooterSection sync to global `footer` Setting
  const footerBlock = blockList.find(
    (b) => b?.type === "FooterSection" && hasNonEmptyProps(b?.props)
  );
  if (footerBlock?.props) {
    const normalizedFooter = normalizeFooterBlockProps(footerBlock.props);
    await cmsService.saveFooterSetting(
      normalizedFooter as unknown as Prisma.InputJsonValue
    );
    revalidatePagePaths("home");
  }

  // 4. TechnicalSessionsBlock sync to `program_sessions` Setting
  const sessionsBlock = blockList.find(
    (b) => b?.type === "TechnicalSessionsBlock" && Array.isArray(b?.props?.sessions)
  );
  if (sessionsBlock?.props && Array.isArray(sessionsBlock.props.sessions)) {
    const sessionsData = sessionsBlock.props.sessions;
    await prisma.setting.upsert({
      where: { key: "program_sessions" },
      update: { data: sessionsData as unknown as Prisma.InputJsonValue },
      create: {
        key: "program_sessions",
        data: sessionsData as unknown as Prisma.InputJsonValue,
      },
    });
    revalidatePagePaths("program/sessions");
  }
}
