import { NextRequest } from "next/server";
import {
  authService,
  registrationService,
  paymentService,
  checkInService,
  emailService,
} from "@/services";
import { requireAdminRequest, apiSuccess, apiError } from "@/lib";
import { getPublicPaymentStatus } from "@/lib/payment-status";
import type { ParticipantType, PaymentStatus, UnstructuredRegistrationFormData } from "@/types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return apiError("Invalid JSON body.", 400);
    }
    const {
      fullName,
      email,
      phone,
      affiliation,
      country,
      participantType,
      paperId,
      paperTitle,
      passportNumber,
      needsVisaSupport,
      dietaryRequirement,
      travelNotes,
      avatarUrl,
      paymentMethod = "PAYOO_VIETQR",
      currency = "VND",
      formData,
    } = body as Record<string, unknown>;

    const cleanFullName = typeof fullName === "string" ? fullName.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim() : "";
    const cleanAffiliation = typeof affiliation === "string" ? affiliation.trim() : "";
    const cleanCountry = typeof country === "string" ? country.trim() : "";
    const cleanParticipantType =
      typeof participantType === "string" ? participantType.trim() : "";

    if (
      !cleanFullName ||
      !cleanEmail ||
      !cleanAffiliation ||
      !cleanCountry ||
      !cleanParticipantType
    ) {
      return apiError(
        "Please provide Full Name, Email, Affiliation, Country, and Delegate Category.",
        400
      );
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      return apiError("Please provide a valid email address.", 400);
    }

    const session = await authService.getSession();
    if (session?.user?.role !== "ADMIN") {
      const paymentStatus = await getPublicPaymentStatus();
      if (!paymentStatus.paymentEnabled) {
        return apiError(
          "Online registration and fee payment is currently closed.",
          403
        );
      }
    }

    const registration = await registrationService.createRegistration({
      userId: session?.user?.id || null,
      fullName: cleanFullName,
      email: cleanEmail,
      phone: typeof phone === "string" ? phone.trim() : undefined,
      affiliation: cleanAffiliation,
      country: cleanCountry,
      participantType: cleanParticipantType as ParticipantType,
      paperId: typeof paperId === "string" ? paperId.trim() : undefined,
      paperTitle: typeof paperTitle === "string" ? paperTitle.trim() : undefined,
      passportNumber:
        typeof passportNumber === "string" ? passportNumber.trim() : undefined,
      needsVisaSupport: Boolean(needsVisaSupport),
      dietaryRequirement:
        typeof dietaryRequirement === "string" ? dietaryRequirement.trim() : undefined,
      travelNotes: typeof travelNotes === "string" ? travelNotes.trim() : undefined,
      avatarUrl: typeof avatarUrl === "string" ? avatarUrl.trim() : undefined,
      paymentMethod:
        paymentMethod === "PAYOO_CARD" ||
        paymentMethod === "VIETQR" ||
        paymentMethod === "CARD"
          ? paymentMethod
          : "PAYOO_VIETQR",
      currency: currency === "USD" ? "USD" : "VND",
      formData: (formData && typeof formData === "object" && !Array.isArray(formData)
        ? formData
        : {}) as UnstructuredRegistrationFormData,
    });

    const payment = paymentService.buildVietQrPaymentInfo(
      registration.registrationCode,
      registration.feeAmount,
      registration.currency
    );

    const badgeQrUrl = await checkInService.generateBadgeQr(registration);

    await emailService.sendRegistrationConfirmation({
      email: registration.email,
      fullName: registration.fullName,
      registrationCode: registration.registrationCode,
      participantType: registration.participantType,
      feeAmount: registration.feeAmount,
      currency: registration.currency,
    });

    return apiSuccess({
      registration,
      payment,
      badgeQrUrl,
    });
  } catch (error: unknown) {
    console.error("Registration error:", error);
    return apiError(error, 400, "Failed to create conference registration.");
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get("code");
    const email = searchParams.get("email");
    const mine = searchParams.get("mine");

    if (mine === "1" || mine === "true") {
      const session = await authService.getSession();
      if (!session?.user) {
        return apiError("Not authenticated.", 401);
      }

      const registrations = await registrationService.getByUser(
        session.user.id,
        session.user.email
      );

      if (registrations.length === 0) {
        return apiSuccess({
          user: session.user,
          registration: null,
          registrations: [],
        });
      }

      const latest = registrations[0];
      const payment = paymentService.buildVietQrPaymentInfo(
        latest.registrationCode,
        latest.feeAmount,
        latest.currency
      );
      const badgeQrUrl = await checkInService.generateBadgeQr(latest);

      return apiSuccess({
        user: session.user,
        registration: latest,
        registrations,
        payment,
        badgeQrUrl,
      });
    }

    if (code) {
      const reg = await registrationService.getByCode(code);
      if (!reg) {
        return apiError("No registration record found with this code.", 404);
      }

      const payment = paymentService.buildVietQrPaymentInfo(
        reg.registrationCode,
        reg.feeAmount,
        reg.currency
      );
      const badgeQrUrl = await checkInService.generateBadgeQr(reg);

      return apiSuccess({
        registration: reg,
        payment,
        badgeQrUrl,
      });
    }

    if (email) {
      const registrations = await registrationService.getByEmail(email);
      return apiSuccess({ registrations });
    }

    const { errorResponse } = await requireAdminRequest("Administrator privileges required.");
    if (errorResponse) return errorResponse;

    const search = searchParams.get("q") || "";
    const status = (searchParams.get("status") || "ALL") as PaymentStatus | "ALL";
    const type = (searchParams.get("type") || "ALL") as ParticipantType | "ALL";

    const registrations = await registrationService.listRegistrations({
      search,
      paymentStatus: status,
      participantType: type,
    });

    return apiSuccess({ registrations });
  } catch (error: unknown) {
    console.error("Error retrieving registrations:", error);
    return apiError(error, 500, "Internal server error.");
  }
}
