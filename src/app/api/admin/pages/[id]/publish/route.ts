import { cmsService } from "@/services";
import {
  prisma,
  requireAdminRequest,
  apiSuccess,
  apiError,
  revalidatePagePaths,
} from "@/lib";
import { STANDARD_CONFERENCE_PAGES, formatPageRecord } from "../../route";
import { syncPaymentSettingFromRegistrationPage } from "@/lib/payment-status";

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
          },
        });
      } else {
        return apiError("Page not found", 404);
      }
    }

    const body = await request.json().catch(() => ({}));
    const newPublished =
      typeof body.isPublished === "boolean"
        ? body.isPublished
        : typeof body.is_published === "boolean"
        ? body.is_published
        : !existing.isPublished;

    const updated = await prisma.page.update({
      where: { id: existing.id },
      data: { isPublished: newPublished },
      include: {
        histories: {
          orderBy: { version: "desc" },
        },
        children: true,
        parent: true,
      },
    });

    cmsService.setPageLkg({
      id: updated.id,
      slug: updated.slug,
      title: updated.title,
      blocks: updated.blocks,
      content: updated.content,
      version: updated.version,
      is_published: updated.isPublished,
      meta_title: updated.metaTitle,
      meta_description: updated.metaDescription,
      created_at: updated.createdAt.toISOString(),
      updated_at: updated.updatedAt.toISOString(),
    });

    revalidatePagePaths(updated.slug);
    if (updated.slug === "registration") {
      await syncPaymentSettingFromRegistrationPage(
        updated.isPublished,
        updated.blocks
      ).catch((err) =>
        console.warn("[publish] payment_settings sync warning:", err)
      );
      revalidatePagePaths("portal");
    }
    if (updated.slug === "committees") {
      revalidatePagePaths("home");
    }
    if (
      updated.slug === "home" ||
      updated.slug === "submissions" ||
      updated.slug === "call-for-papers"
    ) {
      revalidatePagePaths("home");
      revalidatePagePaths("submissions");
      revalidatePagePaths("call-for-papers");
    }

    return apiSuccess({ page: formatPageRecord(updated) });
  } catch (error: unknown) {
    console.error("Error toggling page publish status:", error);
    return apiError(error, 500);
  }
}
