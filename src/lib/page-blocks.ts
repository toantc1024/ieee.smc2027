import type { PageBlock } from "@/modules/website-builder/types";

function healStaleSyncedBlocks(
  rawSlug: string | undefined,
  blocks: PageBlock[]
): PageBlock[] {
  const slug = (rawSlug || "").replace(/^\/+|\/+$/g, "");
  let mutated = false;

  const next = blocks.map((b) => {
    if (!b || typeof b !== "object" || !b.props || typeof b.props !== "object") {
      return b;
    }
    const props = b.props as Record<string, unknown>;

    if (
      (b.type === "FAQ" || b.type === "FaqAccordionSection") &&
      typeof props.title === "string" &&
      /^Studio Live Synced Heading\s+[a-z0-9]+$/i.test(props.title.trim())
    ) {
      mutated = true;
      return {
        ...b,
        props: { ...props, title: "Frequently Asked Questions" },
      };
    }

    if (
      b.type === "SubmissionCountdown" &&
      typeof props.title === "string" &&
      /^Workshop Proposal Deadline:?$/i.test(props.title.trim()) &&
      typeof props.cfpPdfUrl === "string" &&
      props.cfpPdfUrl.includes("CALL_FOR_WORKSHOPS")
    ) {
      if (slug === "submissions" || slug === "call-for-papers" || slug === "home") {
        mutated = true;
        return {
          ...b,
          props: {
            ...props,
            title: "Paper Submission Deadline",
            deadlineText: "April 08, 2027",
            calendarEventTitle: "IEEE SMC 2027 Paper Submission Deadline",
            calendarDates: "20270408T000000Z/20270409T115959Z",
            secondaryButtonLabel: "CFP PDF",
            cfpPdfUrl: "/cfp-ieee-smc-2027.pdf",
          },
        };
      }
      if (slug === "call-for-special-sessions") {
        mutated = true;
        return {
          ...b,
          props: {
            ...props,
            title: "Special Session Proposal Deadline",
            deadlineText: "February 15, 2027",
            calendarEventTitle: "IEEE SMC 2027 Special Session Proposal Deadline",
            secondaryButtonLabel: "CFSS PDF",
            cfpPdfUrl: "/cfp-ieee-smc-2027.pdf",
          },
        };
      }
      if (slug === "call-for-tutorials") {
        mutated = true;
        return {
          ...b,
          props: {
            ...props,
            title: "Tutorial Proposal Deadline",
            deadlineText: "February 15, 2027",
            calendarEventTitle: "IEEE SMC 2027 Tutorial Proposal Deadline",
            secondaryButtonLabel: "CFT PDF",
            cfpPdfUrl: "/api/images/public/uploads/1797838568392-CALL_FOR_TUTORIALS.pdf",
          },
        };
      }
    }

    return b;
  });

  return mutated ? next : blocks;
}

/**
 * Extract the canonical ordered block list from a CMS page record.
 * Prefers `content.content` (Builder AST) when present, falling back to `blocks`.
 */
export function extractPageBlocks(
  page: { slug?: string; content?: unknown; blocks?: unknown } | null | undefined
): PageBlock[] {
  if (!page) return [];
  const rawContent = page.content as { content?: unknown } | null | undefined;
  if (
    rawContent &&
    typeof rawContent === "object" &&
    Array.isArray(rawContent.content)
  ) {
    if (rawContent.content.length > 0 || !Array.isArray(page.blocks) || page.blocks.length === 0) {
      return healStaleSyncedBlocks(page.slug, rawContent.content as PageBlock[]);
    }
  }
  if (Array.isArray(page.blocks)) {
    return healStaleSyncedBlocks(page.slug, page.blocks as PageBlock[]);
  }
  return [];
}

