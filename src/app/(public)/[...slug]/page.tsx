import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma, withTimeout } from "@/lib";
import { cmsService } from "@/services";
import { getCurrentUser } from "@/lib/auth";
import { canViewPage } from "@/lib/page-access";
import { extractPageBlocks } from "@/lib/page-blocks";
import { PublicPageRenderer } from "../[slug]/public-page-renderer";
import { STANDARD_CONFERENCE_PAGES } from "@/app/api/admin/pages/route";
import { DraftPreviewBanner } from "@/components/shared/draft-preview-banner";

export const dynamic = "force-dynamic";

function resolveSlugPath(slugSegments: string[] | undefined): string {
  return (slugSegments || []).map((s) => decodeURIComponent(s)).join("/");
}

async function fetchPageWithLkg(slug: string) {
  const cached =
    typeof cmsService.getCachedPage === "function"
      ? cmsService.getCachedPage(slug)
      : null;
  let dbLookupCompleted = false;
  const page = await withTimeout(
    cmsService.getPageByIdOrSlug(slug).then((res) => {
      dbLookupCompleted = true;
      return res;
    }),
    15000,
    cached
  );
  return { page, dbLookupCompleted };
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ preview?: string }>;
}): Promise<Metadata> {
  const { slug: slugSegments } = await params;
  const slug = resolveSlugPath(slugSegments);
  const { preview } = await searchParams;

  const { page } = await fetchPageWithLkg(slug).catch(() => ({
    page: null,
    dbLookupCompleted: false,
  }));

  if (!page) {
    const std = STANDARD_CONFERENCE_PAGES.find(
      (p) => p.slug === slug || p.id === slug
    );
    if (std) {
      return {
        title: (std.metaTitle || std.title).replace(/\s*\|\s*IEEE SMC 2027$/i, ""),
        description:
          std.metaDescription ||
          "Official Conference Website for IEEE SMC 2027 in Ho Chi Minh City, Vietnam",
      };
    }
    return { title: "Page Not Found" };
  }

  const user =
    !page.is_published && (preview === "true" || preview === "1")
      ? await getCurrentUser()
      : null;
  if (!canViewPage(page.is_published, preview, user?.role)) {
    return {
      title: "Page Not Found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: (page.meta_title || page.title).replace(/\s*\|\s*IEEE SMC 2027$/i, ""),
    description:
      page.meta_description ||
      "Official Conference Website for IEEE SMC 2027 in Ho Chi Minh City, Vietnam",
    openGraph: {
      title: page.meta_title || `${page.title} | IEEE SMC 2027`,
      description:
        page.meta_description ||
        "Official Conference Website for IEEE SMC 2027 in Ho Chi Minh City, Vietnam",
      type: "website",
    },
    ...(!page.is_published ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function PublicPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug: slugSegments } = await params;
  const slug = resolveSlugPath(slugSegments);
  const { preview } = await searchParams;
  const isPreview = preview === "true" || preview === "1";

  const { page: initialPage, dbLookupCompleted } = await fetchPageWithLkg(
    slug
  ).catch(() => ({
    page: null,
    dbLookupCompleted: false,
  }));
  let page = initialPage;

  if (!page && dbLookupCompleted) {
    const stdPage = STANDARD_CONFERENCE_PAGES.find(
      (p) => p.id === slug || p.slug === slug
    );
    if (stdPage) {
      const created = await prisma.page.create({
        data: {
          id: stdPage.id,
          slug: stdPage.slug,
          title: stdPage.title,
          blocks: stdPage.blocks,
          content: {
            root: { title: stdPage.title, slug: stdPage.slug },
            content: stdPage.blocks,
          },
          isPublished: true,
          metaTitle: stdPage.metaTitle,
          metaDescription: stdPage.metaDescription,
          version: 1,
        },
      });
      page = {
        id: created.id,
        slug: created.slug,
        title: created.title,
        blocks: created.blocks,
        content: created.content,
        version: created.version,
        is_published: created.isPublished,
        meta_title: created.metaTitle,
        meta_description: created.metaDescription,
        created_at: created.createdAt.toISOString(),
        updated_at: created.updatedAt.toISOString(),
      };
      cmsService.setPageLkg(page);
    }
  }

  if (!page) {
    notFound();
  }

  const user = !page.is_published && isPreview ? await getCurrentUser() : null;
  if (!canViewPage(page.is_published, preview, user?.role)) {
    notFound();
  }

  const blocks = extractPageBlocks(page);

  return (
    <div className="w-full flex flex-col">
      {!page.is_published && isPreview && (
        <DraftPreviewBanner version={page.version} />
      )}

      <PublicPageRenderer blocks={blocks} />
    </div>
  );
}

