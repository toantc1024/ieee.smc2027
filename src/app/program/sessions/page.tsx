import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cmsService } from "@/services";
import { prisma, withTimeout } from "@/lib";
import { getCurrentUser } from "@/lib/auth";
import { canViewPage } from "@/lib/page-access";
import { extractPageBlocks } from "@/lib/page-blocks";
import { PublicPageRenderer } from "@/app/(public)/[slug]/public-page-renderer";
import { DraftPreviewBanner } from "@/components/shared/draft-preview-banner";
import {
  TechnicalSessionsBlock,
  DEFAULT_TECHNICAL_SESSIONS,
} from "@/components/sections/TechnicalSessionsBlock";

export const dynamic = "force-dynamic";

function stripSiteTitleSuffix(rawTitle?: string | null): string {
  const cleaned = (rawTitle || "")
    .replace(/(?:\s*[|•–—-]\s*IEEE SMC 2027)+$/i, "")
    .trim();
  return cleaned || "Technical Sessions & Tracks";
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await withTimeout(
    cmsService.getPageByIdOrSlug("program/sessions").catch(() => null),
    5000,
    null
  );
  return {
    title: stripSiteTitleSuffix(page?.meta_title),
    description:
      page?.meta_description ||
      "Five-day technical program schedule of workshops, oral sessions, special sessions, and closing plenary across October 6–10, 2027 at IEEE SMC 2027 in Ho Chi Minh City.",
  };
}

export default async function ProgramSessionsPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const { preview } = await searchParams;
  const isPreview = preview === "true" || preview === "1";
  let page: Awaited<ReturnType<typeof cmsService.getPageByIdOrSlug>> = null;

  try {
    const cached =
      typeof cmsService.getCachedPage === "function"
        ? cmsService.getCachedPage("program/sessions")
        : null;
    page = await withTimeout(
      cmsService.getPageByIdOrSlug("program/sessions"),
      15000,
      cached
    );
  } catch (err) {
    console.error("Failed to fetch program/sessions page blocks, using fallback", err);
  }

  if (page) {
    const user = !page.is_published && isPreview ? await getCurrentUser() : null;
    if (!canViewPage(page.is_published, preview, user?.role)) notFound();

    let blocks = extractPageBlocks(page);
    const needsDbSessions = blocks.some(
      (b) =>
        b.type === "TechnicalSessionsBlock" &&
        b.props?.syncFromDatabase !== false
    );
    if (needsDbSessions) {
      let hydratedSessions: unknown = DEFAULT_TECHNICAL_SESSIONS;
      try {
        const setting = await withTimeout(
          prisma.setting.findUnique({
            where: { key: "program_sessions" },
          }),
          4000,
          null
        );
        if (Array.isArray(setting?.data) && setting.data.length > 0) {
          hydratedSessions = setting.data;
        }
      } catch {
        // Non-fatal fallback to DEFAULT_TECHNICAL_SESSIONS
      }
      blocks = blocks.map((b) =>
        b.type === "TechnicalSessionsBlock" &&
        b.props?.syncFromDatabase !== false
          ? { ...b, props: { ...(b.props || {}), sessions: hydratedSessions } }
          : b
      );
    }

    return (
      <div className="w-full flex flex-col">
        {!page.is_published && isPreview && (
          <DraftPreviewBanner version={page.version} />
        )}
        <PublicPageRenderer blocks={blocks} />
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col">
      <TechnicalSessionsBlock sessions={DEFAULT_TECHNICAL_SESSIONS} />
    </div>
  );
}
