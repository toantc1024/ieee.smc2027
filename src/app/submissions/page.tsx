import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cmsService } from "@/services";
import { withTimeout } from "@/lib";
import { getCurrentUser } from "@/lib/auth";
import { canViewPage } from "@/lib/page-access";
import { PublicPageRenderer } from "@/app/(public)/[slug]/public-page-renderer";
import { DraftPreviewBanner } from "@/components/shared/draft-preview-banner";
import type { PageBlock } from "@/modules/website-builder/types";
import { SubmissionsFallbackView } from "./submissions-fallback";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}): Promise<Metadata> {
  const page = await cmsService.getPageByIdOrSlug("submissions").catch(() => null);
  if (page?.meta_title || page?.meta_description) {
    return {
      title: (page.meta_title || "Call for Papers & Submissions").replace(/\s*\|\s*IEEE SMC 2027$/i, ""),
      description:
        page.meta_description ||
        "Author submission guidelines, templates, and key paper submission deadlines for IEEE SMC 2027.",
    };
  }
  return {
    title: "Call for Papers & Submissions",
    description:
      "Author submission guidelines, IEEE manuscript templates, and key paper submission deadlines for IEEE SMC 2027 in Ho Chi Minh City, Vietnam.",
    openGraph: {
      title: "Call for Papers & Submissions | IEEE SMC 2027",
      description:
        "Author submission guidelines, IEEE manuscript templates, and key paper submission deadlines for IEEE SMC 2027 in Ho Chi Minh City, Vietnam.",
    },
  };
}

export default async function SubmissionsPage({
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
        ? cmsService.getCachedPage("submissions")
        : null;
    page = await withTimeout(
      cmsService.getPageByIdOrSlug("submissions"),
      15000,
      cached
    );
  } catch (err) {
    console.error("Failed to fetch submissions page blocks via Prisma, using fallback", err);
  }

  if (page) {
    const user = !page.is_published && isPreview ? await getCurrentUser() : null;
    if (!canViewPage(page.is_published, preview, user?.role)) notFound();

    let blocks: PageBlock[] = [];
    const contentRecord = page.content as unknown as { content?: PageBlock[] } | null;
    if (
      contentRecord &&
      typeof contentRecord === "object" &&
      Array.isArray(contentRecord.content) &&
      (contentRecord.content.length > 0 ||
        !Array.isArray(page.blocks) ||
        page.blocks.length === 0)
    ) {
      blocks = contentRecord.content;
    } else if (Array.isArray(page.blocks)) {
      blocks = page.blocks as unknown as PageBlock[];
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

  return <SubmissionsFallbackView />;
}
