import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { cmsService } from "@/services";
import {
  requireAdminRequest,
  apiError,
  revalidatePagePaths,
} from "@/lib";
import {
  DEFAULT_FOOTER_CONFIG,
  normalizeFooterConfig,
} from "@/lib/footer-config";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-cache, no-store, max-age=0, must-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

export async function GET() {
  try {
    const footer = await cmsService.getFooterSetting();
    return NextResponse.json(
      { success: true, footer },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Error loading footer setting:", error);
    return NextResponse.json(
      {
        success: true,
        footer: normalizeFooterConfig(DEFAULT_FOOTER_CONFIG),
      },
      { headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(request: Request) {
  const { errorResponse } = await requireAdminRequest();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return apiError("Invalid footer configuration payload.", 400);
    }

    const payload = normalizeFooterConfig(
      "footer" in body && body.footer && typeof body.footer === "object"
        ? body.footer
        : body
    );

    await cmsService.saveFooterSetting(
      payload as unknown as Prisma.InputJsonValue
    );

    try {
      revalidatePath("/", "layout");
      revalidatePagePaths("home");
    } catch (revalidateErr) {
      console.warn("[footer] revalidatePath warning:", revalidateErr);
    }

    return NextResponse.json(
      { success: true, footer: payload },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return apiError(error, 500);
  }
}

export const POST = PUT;
