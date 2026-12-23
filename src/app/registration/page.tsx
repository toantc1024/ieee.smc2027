import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock, ArrowRight, FileText } from "lucide-react";
import { cmsService } from "@/services";
import { withTimeout } from "@/lib";
import { getCurrentUser } from "@/lib/auth";
import { canViewPage } from "@/lib/page-access";
import { extractPageBlocks } from "@/lib/page-blocks";
import { getPublicPaymentStatus } from "@/lib/payment-status";
import { isBlockHidden } from "@/modules/website-builder/utils/block-presentation";
import { PublicPageRenderer } from "@/app/(public)/[slug]/public-page-renderer";
import { DraftPreviewBanner } from "@/components/shared/draft-preview-banner";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { RegistrationFallbackView } from "./registration-fallback";

export const dynamic = "force-dynamic";

const CHECKOUT_ONLY_BLOCK_TYPES = new Set([
  "RegistrationWizardBlock",
  "PaymentChannelsBlock",
  "VatInvoiceNoticeBlock",
  "PaymentMethods",
]);

export async function generateMetadata(): Promise<Metadata> {
  const page = await cmsService.getPageByIdOrSlug("registration").catch(() => null);
  if (page?.meta_title || page?.meta_description) {
    return {
      title: (page.meta_title || "Registration & Payments").replace(/\s*\|\s*IEEE SMC 2027$/i, ""),
      description:
        page.meta_description ||
        "Online delegate registration, fee schedule, and payment channels for IEEE SMC 2027 in Ho Chi Minh City.",
    };
  }
  return {
    title: "Registration & Payments",
    description:
      "Online delegate registration, fee schedule, and payment channels for IEEE SMC 2027 in Ho Chi Minh City, Vietnam.",
  };
}

export default async function RegistrationPage({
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
        ? cmsService.getCachedPage("registration")
        : null;
    page = await withTimeout(
      cmsService.getPageByIdOrSlug("registration"),
      15000,
      cached
    );
  } catch (err) {
    console.error("Failed to fetch registration page blocks, using fallback", err);
  }

  const paymentStatus = await getPublicPaymentStatus();

  if (page) {
    const user = !page.is_published && isPreview ? await getCurrentUser() : null;
    if (!canViewPage(page.is_published, preview, user?.role)) notFound();

    const rawBlocks = extractPageBlocks(page);
    const blocks = paymentStatus.paymentEnabled
      ? rawBlocks
      : rawBlocks.map((b) =>
          CHECKOUT_ONLY_BLOCK_TYPES.has(b.type) ? { ...b, hidden: true } : b
        );
    const visibleBlocks = blocks.filter((b) => !isBlockHidden(b));

    return (
      <div className="w-full flex flex-col">
        {!page.is_published && isPreview && (
          <DraftPreviewBanner version={page.version} />
        )}
        {visibleBlocks.length > 0 ? (
          <PublicPageRenderer blocks={blocks} />
        ) : (
          <SectionContainer id="registration-closed" fullWidthBg="bg-[#F5F9FF]">
            <div className="py-16 sm:py-20">
              <div className="max-w-xl mx-auto rounded-2xl bg-white border border-slate-200/90 p-6 sm:p-8 text-center space-y-4 shadow-2xs">
                <div className="size-12 rounded-2xl bg-[#EBF3FF] text-[#0066FF] border border-[#0066FF]/20 flex items-center justify-center mx-auto">
                  <CalendarClock className="size-6" />
                </div>
                <div className="space-y-1.5">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                    Online Registration &amp; Fee Payment Is Currently Closed
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Delegate registration and online fee settlement for IEEE SMC 2027 will open ahead of the Early Bird registration window. Please check Call for Papers &amp; Important Dates for upcoming milestones.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <Link
                    href="/submissions"
                    className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold transition-colors"
                  >
                    <FileText className="size-4" />
                    <span>Call for Papers &amp; Dates</span>
                  </Link>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <span>Back to Homepage</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            </div>
          </SectionContainer>
        )}
      </div>
    );
  }

  return <RegistrationFallbackView />;
}
