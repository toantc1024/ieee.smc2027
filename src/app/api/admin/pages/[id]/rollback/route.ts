import { cmsService } from "@/services";
import {
  prisma,
  requireAdminRequest,
  apiSuccess,
  apiError,
  revalidatePagePaths,
} from "@/lib";
import { STANDARD_CONFERENCE_PAGES, formatPageRecord } from "../../route";
import { extractPageBlocks } from "@/lib/page-blocks";
import { syncSharedBlocksAcrossPages } from "@/lib/block-sync";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminRequest();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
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
            content: {
              root: { title: stdPage.title, slug: stdPage.slug },
              content: stdPage.blocks,
            },
            isPublished: true,
            metaTitle: stdPage.metaTitle,
            metaDescription: stdPage.metaDescription,
            version: 1,
            histories: {
              create: {
                version: 1,
                content: {
                  root: { title: stdPage.title, slug: stdPage.slug },
                  content: stdPage.blocks,
                },
                changeSummary: "Standard conference seed page",
              },
            },
          },
        });
      } else {
        return apiError("Page not found", 404);
      }
    }

    const body = await request.json().catch(() => ({}));
    const { version, historyId } = body;

    if (version === undefined && !historyId) {
      return apiError("Either version or historyId is required for rollback", 400);
    }

    let historySnapshot = null;
    if (historyId) {
      if (typeof historyId !== "string") {
        return apiError("Invalid historyId", 400);
      }
      historySnapshot = await prisma.pageHistory.findUnique({
        where: { id: historyId },
      });
      if (historySnapshot && historySnapshot.pageId !== existing.id) {
        return apiError("Page history snapshot does not belong to this page", 400);
      }
    } else if (version !== undefined) {
      const parsedVersion = Number(version);
      if (!Number.isInteger(parsedVersion) || parsedVersion < 1) {
        return apiError("Invalid rollback version number", 400);
      }
      historySnapshot = await prisma.pageHistory.findUnique({
        where: {
          pageId_version: {
            pageId: existing.id,
            version: parsedVersion,
          },
        },
      });
    }

    if (!historySnapshot) {
      return apiError("Page history snapshot not found", 404);
    }

    const rawContent: any = historySnapshot.content;
    let restoredBlocks: any = [];
    let restoredContent: any = rawContent;

    if (rawContent && typeof rawContent === "object") {
      if (Array.isArray(rawContent.content)) {
        restoredBlocks = rawContent.content;
      } else if (Array.isArray(rawContent)) {
        restoredBlocks = rawContent;
        restoredContent = {
          root: (existing.content as any)?.root || { title: existing.title, slug: existing.slug },
          content: restoredBlocks,
        };
      }
    }

    const newVersion = existing.version + 1;
    const changeSummary = `Rolled back to revision v${historySnapshot.version}`;

    const previousBlocks = extractPageBlocks(existing);
    const [updatedPage] = await prisma.$transaction([
      prisma.page.update({
        where: { id: existing.id },
        data: {
          blocks: restoredBlocks,
          content: restoredContent,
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
          content: restoredContent,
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

    revalidatePagePaths(updatedPage.slug);
    await syncSharedBlocksAcrossPages(
      updatedPage.slug,
      restoredBlocks,
      previousBlocks
    );

    return apiSuccess({
      page: formatPageRecord(updatedPage),
      restoredVersion: historySnapshot.version,
    });
  } catch (error: unknown) {
    console.error("Error executing page rollback:", error);
    return apiError(error, 500);
  }
}
