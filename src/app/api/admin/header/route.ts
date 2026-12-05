import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";
import { cmsService } from "@/services";
import {
  DEFAULT_HEADER_DATA,
  normalizeHeaderConfig,
  type HeaderConfig,
} from "@/lib/header-config";
import {
  prisma,
  requireAdminRequest,
  apiError,
  revalidatePagePaths,
} from "@/lib";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const strict = url.searchParams.get("strict") === "1";

  try {
    const setting = await prisma.setting.findUnique({
      where: { key: "header" },
    });
    const raw =
      setting?.data && typeof setting.data === "object"
        ? (setting.data as Partial<HeaderConfig>)
        : DEFAULT_HEADER_DATA;
    const header = normalizeHeaderConfig(raw);

    return NextResponse.json(
      {
        success: true,
        persisted: Boolean(setting),
        header,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    console.error("Error fetching header settings:", error);
    const fallback = normalizeHeaderConfig(DEFAULT_HEADER_DATA);
    if (strict) {
      return NextResponse.json(
        {
          success: false,
          persisted: false,
          error: "Unable to load header settings from database.",
          header: fallback,
        },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      {
        success: false,
        persisted: false,
        header: fallback,
      },
      { headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminRequest();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return apiError("Invalid header configuration payload.", 400);
    }

    const rawConfig =
      "header" in body && body.header && typeof body.header === "object"
        ? (body.header as Partial<HeaderConfig>)
        : (body as Partial<HeaderConfig>);

    const normalized = normalizeHeaderConfig(rawConfig);
    await cmsService.saveHeaderSetting(
      normalized as unknown as Prisma.InputJsonValue
    );

    try {
      revalidatePath("/", "layout");
      revalidatePagePaths("home");
    } catch (revalidateErr) {
      console.warn("[header] revalidatePath warning:", revalidateErr);
    }

    return NextResponse.json(
      {
        success: true,
        persisted: true,
        header: normalized,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    console.error("Error saving header settings:", error);
    return apiError(error, 500);
  }
}

export const PUT = POST;
