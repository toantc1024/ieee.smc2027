import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cmsService } from "@/services";
import { withTimeout } from "@/lib";
import { getCurrentUser } from "@/lib/auth";
import { canViewPage } from "@/lib/page-access";
import { extractPageBlocks } from "@/lib/page-blocks";
import { hydrateBlockPropsServer } from "@/lib/cms-block-defaults";
import { isBlockHidden } from "@/modules/website-builder/utils/block-presentation";
import type { PageBlock } from "@/modules/website-builder/types";
import { PublicPageRenderer } from "@/app/(public)/[slug]/public-page-renderer";
import { DraftPreviewBanner } from "@/components/shared/draft-preview-banner";
import { RegistrationFallbackView } from "./registration-fallback";

export const dynamic = "force-dynamic";

const CORE_REGISTRATION_TYPES = new Set([
  "RegistrationFeeTableBlock",
  "RegistrationWizardBlock",
  "PaymentChannelsBlock",
  "PaymentMethods",
  "RegistrationFeesSection",
]);

const CANONICAL_REGISTRATION_BLOCKS: Array<{ id: string; type: string }> = [
  { id: "fee-table-1", type: "RegistrationFeeTableBlock" },
  { id: "wizard-1", type: "RegistrationWizardBlock" },
  { id: "payment-channels-1", type: "PaymentChannelsBlock" },
  { id: "vat-invoice-1", type: "VatInvoiceNoticeBlock" },
];

export function ensureRegistrationBlocks(blocks: PageBlock[]): PageBlock[] {
  const hasVisibleCore = blocks.some(
    (b) => CORE_REGISTRATION_TYPES.has(b.type) && !isBlockHidden(b)
  );
  if (hasVisibleCore) return blocks;

  const unhidden = blocks.map((b) => {
    if (
      CANONICAL_REGISTRATION_BLOCKS.some((spec) => spec.type === b.type) &&
      isBlockHidden(b)
    ) {
      const nextProps = { ...(b.props || {}) };
      delete nextProps.hidden;
      return { ...b, hidden: false, props: nextProps };
    }
    return b;
  });

  const existingTypes = new Set(unhidden.map((b) => b.type));
  const prepended: PageBlock[] = CANONICAL_REGISTRATION_BLOCKS.filter(
    (spec) => !existingTypes.has(spec.type)
  ).map((spec) => ({
    id: spec.id,
    type: spec.type,
    props: hydrateBlockPropsServer(spec.type, {}),
    hidden: false,
  }));

  return [...prepended, ...unhidden];
}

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

  if (page) {
    const user = !page.is_published && isPreview ? await getCurrentUser() : null;
    if (!canViewPage(page.is_published, preview, user?.role)) notFound();

    const blocks = ensureRegistrationBlocks(extractPageBlocks(page));
    return (
      <div className="w-full flex flex-col">
        {!page.is_published && isPreview && (
          <DraftPreviewBanner version={page.version} />
        )}
        <PublicPageRenderer blocks={blocks} />
      </div>
    );
  }

  return <RegistrationFallbackView />;
}
