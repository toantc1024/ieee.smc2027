import { NextResponse } from "next/server";
import { cmsService } from "@/services";
import {
  prisma,
  requireAdminRequest,
  apiSuccess,
  apiError,
  revalidatePagePaths,
} from "@/lib";
import { extractPageBlocks } from "@/lib/page-blocks";
import { STANDARD_CONFERENCE_PAGES, normalizeSlug, formatPageRecord } from "../route";
import { isValidPageParent } from "@/modules/website-builder/utils/page-tree";
import { syncSharedBlocksAcrossPages } from "@/lib/block-sync";
import { syncPaymentSettingFromRegistrationPage } from "@/lib/payment-status";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-cache, no-store, max-age=0, must-revalidate",
};

type PageBlockLike = {
  id?: string;
  type?: string;
  props?: Record<string, unknown>;
  [key: string]: unknown;
};

function hasNonEmptyProps(props: unknown): boolean {
  return Boolean(props && typeof props === "object" && Object.keys(props).length > 0);
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminRequest();
  if (errorResponse) return errorResponse;
  try {
    const { id } = await params;
    let page = await prisma.page.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        histories: {
          orderBy: { version: "desc" },
        },
        children: {
          orderBy: { orderIndex: "asc" },
        },
        parent: true,
      },
    });

    if (!page) {
      const stdPage = STANDARD_CONFERENCE_PAGES.find(
        (p) => p.id === id || p.slug === id
      );
      if (stdPage) {
        page = await prisma.page.create({
          data: {
            id: stdPage.id,
            slug: stdPage.slug,
            title: stdPage.title,
            blocks: stdPage.blocks,
            content: { root: { title: stdPage.title, slug: stdPage.slug }, content: stdPage.blocks },
            isPublished: true,
            metaTitle: stdPage.metaTitle,
            metaDescription: stdPage.metaDescription,
            version: 1,
            histories: {
              create: {
                version: 1,
                content: { root: { title: stdPage.title, slug: stdPage.slug }, content: stdPage.blocks },
                changeSummary: "Standard conference seed page",
              },
            },
          },
          include: {
            histories: {
              orderBy: { version: "desc" },
            },
            children: true,
            parent: true,
          },
        });
      } else {
        return apiError("Page not found", 404);
      }
    }

    return NextResponse.json(
      { page: formatPageRecord(page) },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    console.error("Error fetching page:", error);
    return apiError(error, 500);
  }
}

async function handleUpdate(
  request: Request,
  paramsPromise: Promise<{ id: string }>
) {
  const { errorResponse } = await requireAdminRequest();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await paramsPromise;
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return apiError("Invalid JSON body", 400);
    }
    if (body.title !== undefined && typeof body.title !== "string") {
      return apiError("Page title must be a string", 400);
    }
    if (body.slug !== undefined && typeof body.slug !== "string") {
      return apiError("Page slug must be a string", 400);
    }

    let existing = await prisma.page.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
    });

    if (!existing) {
      const stdPage = STANDARD_CONFERENCE_PAGES.find(
        (p) => p.id === id || p.slug === id
      );
      if (stdPage) {
        existing = await prisma.page.create({
          data: {
            id: stdPage.id,
            slug: stdPage.slug,
            title: stdPage.title,
            blocks: stdPage.blocks,
            content: { root: { title: stdPage.title, slug: stdPage.slug }, content: stdPage.blocks },
            isPublished: true,
            metaTitle: stdPage.metaTitle,
            metaDescription: stdPage.metaDescription,
            version: 1,
          },
        });
      } else {
        return apiError("Page not found", 404);
      }
    }

    // Optimistic locking check: enforce strict version match on PATCH unless forceSave is set;
    // PUT saves from Visual Studio always succeed cleanly against the current DB version.
    const expectedVersion =
      request.method !== "PATCH" || body.forceSave === true
        ? existing.version
        : typeof body.version === "number"
        ? body.version
        : existing.version;

    if (expectedVersion !== existing.version) {
      return apiError(
        "Conflict: Page version mismatch. The page has been updated concurrently.",
        409
      );
    }

    const title =
      (typeof body.title === "string" && body.title.trim()
        ? body.title.trim()
        : existing.title) || existing.title;
    let slug = existing.slug;
    if (typeof body.slug === "string" && body.slug.trim()) {
      slug = normalizeSlug(body.slug);
      if (!slug) {
        return apiError("Invalid page slug", 400);
      }
      if (slug !== existing.slug) {
        const slugConflict = await prisma.page.findFirst({
          where: {
            slug,
            id: { not: existing.id },
          },
        });
        if (slugConflict) {
          return apiError(`A page with slug '${slug}' already exists`, 409);
        }
      }
    }

    const isPublished =
      body.isPublished !== undefined
        ? body.isPublished
        : body.is_published !== undefined
        ? body.is_published
        : existing.isPublished;

    const metaTitle =
      body.metaTitle !== undefined
        ? body.metaTitle
        : body.meta_title !== undefined
        ? body.meta_title
        : existing.metaTitle;

    const metaDescription =
      body.metaDescription !== undefined
        ? body.metaDescription
        : body.meta_description !== undefined
        ? body.meta_description
        : existing.metaDescription;

    const parentId =
      body.parentId !== undefined ? (body.parentId || null) : existing.parentId;

    if (body.parentId !== undefined && parentId !== existing.parentId) {
      const hierarchy = await prisma.page.findMany({ select: { id: true, parentId: true } });
      if (!isValidPageParent(hierarchy, existing.id, parentId)) {
        return apiError("Select an existing parent outside this page's descendants", 400);
      }
    }

    // Sync blocks and content AST so both fields stay 100% identical
    let blocks: PageBlockLike[] = Array.isArray(existing.blocks)
      ? (existing.blocks as PageBlockLike[])
      : [];

    if (Array.isArray(body.blocks)) {
      blocks = body.blocks;
    } else if (body.content && typeof body.content === "object" && Array.isArray(body.content.content)) {
      blocks = body.content.content;
    } else if (body.blocks !== undefined) {
      blocks = [];
    }

    if (slug === "home" || slug === "committees") {
      const hasCommitteesSection = blocks.some((b) => b?.type === "CommitteesSection");
      if (hasCommitteesSection) {
        blocks = blocks.filter(
          (b) => !(b?.type === "Committee" && !hasNonEmptyProps(b.props))
        );
      }
    }

    const baseContent =
      body.content !== undefined && body.content && typeof body.content === "object"
        ? (body.content as Record<string, unknown>)
        : existing.content && typeof existing.content === "object"
        ? (existing.content as Record<string, unknown>)
        : {};
    const existingRoot =
      baseContent.root && typeof baseContent.root === "object"
        ? (baseContent.root as Record<string, unknown>)
        : {};

    const content: any = {
      ...baseContent,
      root: {
        ...existingRoot,
        title,
        slug,
        parentId,
        metaTitle,
        metaDescription,
      },
      content: blocks,
    };

    const orderIndex =
      typeof body.orderIndex === "number" ? body.orderIndex : existing.orderIndex;

    const templateId =
      body.templateId !== undefined ? (body.templateId || null) : existing.templateId;

    const newVersion = existing.version + 1;
    const changeSummary =
      body.changeSummary || body.change_summary || "Updated page content";

    const previousBlocks = extractPageBlocks(existing);
    const [updatedPage] = await prisma.$transaction([
      prisma.page.update({
        where: { id: existing.id },
        data: {
          slug,
          title,
          blocks: blocks as any,
          content,
          isPublished,
          metaTitle,
          metaDescription,
          parentId,
          orderIndex,
          templateId,
          version: newVersion,
        },
        include: {
          histories: {
            orderBy: { version: "desc" },
          },
          children: true,
          parent: true,
        },
      }),
      prisma.pageHistory.create({
        data: {
          pageId: existing.id,
          version: newVersion,
          content: content ?? { root: { title, slug }, content: blocks },
          changeSummary,
        },
      }),
    ]);

    cmsService.setPageLkg({
      id: updatedPage.id,
      slug: updatedPage.slug,
      title: updatedPage.title,
      blocks: updatedPage.blocks,
      content: updatedPage.content,
      version: updatedPage.version,
      is_published: updatedPage.isPublished,
      meta_title: updatedPage.metaTitle,
      meta_description: updatedPage.metaDescription,
      created_at: updatedPage.createdAt.toISOString(),
      updated_at: updatedPage.updatedAt.toISOString(),
    });

    revalidatePagePaths(slug);
    if (existing.slug !== slug) {
      cmsService.removePageLkg(existing.id, existing.slug);
      revalidatePagePaths(existing.slug);
    }

    await syncSharedBlocksAcrossPages(
      updatedPage.slug,
      updatedPage.blocks,
      previousBlocks
    );

    if (updatedPage.slug === "registration") {
      await syncPaymentSettingFromRegistrationPage(
        updatedPage.isPublished,
        updatedPage.blocks
      ).catch((err) =>
        console.warn("[pages] payment_settings sync warning:", err)
      );
      revalidatePagePaths("portal");
    }

    const res = apiSuccess({ page: formatPageRecord(updatedPage) }, 200);
    res.headers.set("Cache-Control", NO_STORE_HEADERS["Cache-Control"]);
    return res;
  } catch (error: unknown) {
    console.error("Error updating page:", error);
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      ((error as { code: string }).code === "P2002" || (error as { code: string }).code === "P2034")
    ) {
      return apiError("Conflict during concurrent update", 409);
    }
    return apiError(error, 500);
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return handleUpdate(request, params);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return handleUpdate(request, params);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminRequest();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    if (id === "home") {
      return apiError("Cannot delete default home page", 400);
    }

    const existing = await prisma.page.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
    });

    if (!existing) {
      return apiError("Page not found", 404);
    }

    if (existing.slug === "home") {
      return apiError("Cannot delete default home page", 400);
    }

    // Cascade re-parent child pages to prevent orphaned routes
    await prisma.page.updateMany({
      where: { parentId: existing.id },
      data: { parentId: existing.parentId || null },
    });

    // Delete history snapshots and page in a transaction
    await prisma.$transaction([
      prisma.pageHistory.deleteMany({
        where: { pageId: existing.id },
      }),
      prisma.page.delete({
        where: { id: existing.id },
      }),
    ]);

    cmsService.removePageLkg(existing.id, existing.slug);
    revalidatePagePaths(existing.slug);

    return apiSuccess({ message: "Page deleted successfully" });
  } catch (error: unknown) {
    console.error("Error deleting page:", error);
    return apiError(error, 500);
  }
}
