import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { cmsService } from "@/services";
import { extractPageBlocks } from "@/lib/page-blocks";
import { revalidatePagePaths } from "@/lib/page-cache";
import { isBlockHidden } from "@/modules/website-builder/utils/block-presentation";
import type { PageBlock } from "@/modules/website-builder/types";

export const PAYMENT_SETTINGS_KEY = "payment_settings";

const CHECKOUT_BLOCK_TYPES = new Set([
  "RegistrationWizardBlock",
  "PaymentMethods",
]);

const TOGGLEABLE_PAYMENT_BLOCK_TYPES = new Set([
  "RegistrationWizardBlock",
  "PaymentChannelsBlock",
  "VatInvoiceNoticeBlock",
]);

export interface PaymentStatusInfo {
  paymentEnabled: boolean;
  registrationPagePublished: boolean;
  hasVisibleCheckoutBlock: boolean;
}

export function hasVisibleCheckoutInBlocks(blocks: PageBlock[]): boolean {
  return blocks.some(
    (b) => CHECKOUT_BLOCK_TYPES.has(b.type) && !isBlockHidden(b)
  );
}

/**
 * Resolve whether public online fee payment / checkout is currently enabled.
 * Respects both explicit `payment_settings` and block visibility / publish state
 * of the `registration` CMS page.
 */
export async function getPublicPaymentStatus(): Promise<PaymentStatusInfo> {
  try {
    const [setting, regPage] = await Promise.all([
      prisma.setting.findUnique({ where: { key: PAYMENT_SETTINGS_KEY } }),
      prisma.page.findFirst({ where: { slug: "registration" } }),
    ]);

    const settingData =
      setting?.data && typeof setting.data === "object"
        ? (setting.data as { paymentEnabled?: boolean })
        : null;
    const explicitEnabled =
      typeof settingData?.paymentEnabled === "boolean"
        ? settingData.paymentEnabled
        : null;

    if (!regPage) {
      const enabled = explicitEnabled !== false;
      return {
        paymentEnabled: enabled,
        registrationPagePublished: true,
        hasVisibleCheckoutBlock: enabled,
      };
    }

    const blocks = extractPageBlocks(regPage);
    const hasCheckoutType = blocks.some((b) => CHECKOUT_BLOCK_TYPES.has(b.type));
    const hasVisibleCheckoutBlock = hasCheckoutType
      ? hasVisibleCheckoutInBlocks(blocks)
      : false;

    const pageAllows = Boolean(regPage.isPublished && hasVisibleCheckoutBlock);
    const paymentEnabled =
      explicitEnabled === false ? false : pageAllows;

    return {
      paymentEnabled,
      registrationPagePublished: regPage.isPublished,
      hasVisibleCheckoutBlock,
    };
  } catch {
    return {
      paymentEnabled: true,
      registrationPagePublished: true,
      hasVisibleCheckoutBlock: true,
    };
  }
}

/**
 * Synchronize `payment_settings` when the `registration` page is saved or published/unpublished in CMS.
 */
export async function syncPaymentSettingFromRegistrationPage(
  isPublished: boolean,
  blocks: unknown
): Promise<void> {
  const pageBlocks = Array.isArray(blocks) ? (blocks as PageBlock[]) : [];
  const hasCheckoutType = pageBlocks.some((b) =>
    CHECKOUT_BLOCK_TYPES.has(b.type)
  );
  const visibleCheckout = hasCheckoutType
    ? hasVisibleCheckoutInBlocks(pageBlocks)
    : false;
  const paymentEnabled = Boolean(isPublished && visibleCheckout);

  await prisma.setting.upsert({
    where: { key: PAYMENT_SETTINGS_KEY },
    update: {
      data: {
        paymentEnabled,
        updatedAt: new Date().toISOString(),
      } as Prisma.InputJsonValue,
    },
    create: {
      key: PAYMENT_SETTINGS_KEY,
      data: {
        paymentEnabled,
        updatedAt: new Date().toISOString(),
      } as Prisma.InputJsonValue,
    },
  });
}

/**
 * Toggle online payment ON or OFF from Admin Registrations and sync `registration` page blocks.
 */
export async function setPublicPaymentEnabled(
  enabled: boolean
): Promise<PaymentStatusInfo> {
  await prisma.setting.upsert({
    where: { key: PAYMENT_SETTINGS_KEY },
    update: {
      data: {
        paymentEnabled: enabled,
        updatedAt: new Date().toISOString(),
      } as Prisma.InputJsonValue,
    },
    create: {
      key: PAYMENT_SETTINGS_KEY,
      data: {
        paymentEnabled: enabled,
        updatedAt: new Date().toISOString(),
      } as Prisma.InputJsonValue,
    },
  });

  const regPage = await prisma.page.findFirst({
    where: { slug: "registration" },
  });

  if (regPage) {
    const blocks = extractPageBlocks(regPage);
    const updatedBlocks = blocks.map((b) => {
      if (
        TOGGLEABLE_PAYMENT_BLOCK_TYPES.has(b.type) ||
        CHECKOUT_BLOCK_TYPES.has(b.type)
      ) {
        const nextProps = { ...(b.props || {}) };
        delete nextProps.hidden;
        return { ...b, hidden: !enabled, props: nextProps };
      }
      return b;
    });

    const existingContent =
      regPage.content && typeof regPage.content === "object"
        ? (regPage.content as Record<string, unknown>)
        : {};
    const existingRoot =
      existingContent.root && typeof existingContent.root === "object"
        ? (existingContent.root as Record<string, unknown>)
        : {};

    const nextContent = {
      ...existingContent,
      root: {
        ...existingRoot,
        title: existingRoot.title || regPage.title,
        slug: regPage.slug,
      },
      content: updatedBlocks,
    };

    const nextPublished = enabled ? true : regPage.isPublished;
    const updatedPage = await prisma.page.update({
      where: { id: regPage.id },
      data: {
        isPublished: nextPublished,
        blocks: updatedBlocks as unknown as Prisma.InputJsonValue,
        content: nextContent as unknown as Prisma.InputJsonValue,
        version: { increment: 1 },
      },
    });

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

    revalidatePagePaths("registration");
  }

  revalidatePagePaths("portal");
  return getPublicPaymentStatus();
}
