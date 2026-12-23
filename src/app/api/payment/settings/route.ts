import { NextRequest } from "next/server";
import { requireAdminRequest, apiSuccess, apiError } from "@/lib";
import {
  getPublicPaymentStatus,
  setPublicPaymentEnabled,
} from "@/lib/payment-status";

export const dynamic = "force-dynamic";

export async function GET() {
  const status = await getPublicPaymentStatus();
  return apiSuccess({ ...status });
}

export async function PUT(req: NextRequest) {
  const { errorResponse } = await requireAdminRequest(
    "Administrator privileges required."
  );
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body.paymentEnabled !== "boolean") {
      return apiError("paymentEnabled boolean is required.", 400);
    }

    const status = await setPublicPaymentEnabled(body.paymentEnabled);
    return apiSuccess({ ...status });
  } catch (error: unknown) {
    return apiError(error, 500, "Failed to update payment status.");
  }
}

export const POST = PUT;
