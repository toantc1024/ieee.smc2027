import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { cmsService } from "@/services";
import {
  prisma,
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

export async function GET(request: Request) {
  const url = new URL(request.url);
  const strict = url.searchParams.get("strict") === "1";

  try {
    if (strict) {
      const setting = await prisma.setting.findUnique({
        where: { key: "footer" },
      });
      const footer = normalizeFooterConfig(setting?.data);
      cmsService.setFooterLkg(footer);
      return NextResponse.json(
        { success: true, persisted: Boolean(setting), footer },
        { headers: NO_STORE_HEADERS }
      );
    }
    const footer = await cmsService.getFooterSetting();
    return NextResponse.json(
      { success: true, footer },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Error loading footer setting:", error);
    const fallback = normalizeFooterConfig(DEFAULT_FOOTER_CONFIG);
    if (strict) {
      return NextResponse.json(
        {
          success: false,
          persisted: false,
          error: "Unable to load footer settings from database.",
          footer: fallback,
        },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      {
        success: true,
        footer: fallback,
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
