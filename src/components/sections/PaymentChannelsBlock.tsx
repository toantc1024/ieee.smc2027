"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  Building2,
  Check,
  Copy,
  CreditCard,
  Globe2,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_BANK_INFO } from "@/lib/conference-registration";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { ViewportReveal } from "@/components/motion/motion-primitives";

export interface PaymentChannelDetailItem {
  label: string;
  value: string;
  copyValue?: string;
}

export interface PaymentChannelTag {
  label: string;
}

export interface PaymentChannelItem {
  iconType: "bank" | "globe" | "card";
  badge: string;
  title: string;
  description: string;
  details: PaymentChannelDetailItem[];
  tags?: PaymentChannelTag[];
  footerLeft?: string;
  footerRight?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

const OFFICIAL_TREASURY_FOOTER = "HCM-UTE Official Treasury • Vietcombank";

export const DEFAULT_PAYMENT_CHANNELS: PaymentChannelItem[] = [
  {
    iconType: "bank",
    badge: "Domestic Vietnam",
    title: "VietQR & NAPAS 24/7",
    description:
      "Instant VND interbank transfer with automated SMC27 code matching.",
    details: [
      {
        label: "Beneficiary",
        value: CONFERENCE_BANK_INFO.accountName,
        copyValue: CONFERENCE_BANK_INFO.accountName,
      },
      {
        label: "Account No.",
        value: CONFERENCE_BANK_INFO.accountNo,
        copyValue: CONFERENCE_BANK_INFO.accountNo,
      },
      { label: "Bank", value: "Vietcombank • Thu Duc Branch" },
    ],
    footerLeft: OFFICIAL_TREASURY_FOOTER,
    footerRight: "Currency: VND",
  },
  {
    iconType: "globe",
    badge: "International Wire",
    title: "USD SWIFT Bank Transfer",
    description:
      "Direct institutional wire for overseas universities and research labs.",
    details: [
      {
        label: "Beneficiary",
        value: CONFERENCE_BANK_INFO.accountName,
        copyValue: CONFERENCE_BANK_INFO.accountName,
      },
      {
        label: "Account No.",
        value: CONFERENCE_BANK_INFO.accountNo,
        copyValue: CONFERENCE_BANK_INFO.accountNo,
      },
      {
        label: "SWIFT / BIC",
        value: CONFERENCE_BANK_INFO.swiftBic,
        copyValue: CONFERENCE_BANK_INFO.swiftBic,
      },
    ],
    footerLeft: OFFICIAL_TREASURY_FOOTER,
    footerRight: "Currency: USD",
  },
  {
    iconType: "card",
    badge: "Instant Card",
    title: "Payoo Credit Card Gateway",
    description:
      "Immediate Step 3 checkout confirmation for international credit cards.",
    details: [
      {
        label: "Settlement",
        value: "Instant digital receipt & Early Bird lock",
      },
      {
        label: "Early Bird Cutoff",
        value: "July 05, 2027 • From $580 Author",
      },
      {
        label: "Accepted Cards",
        value: "Visa, MasterCard & JCB International",
      },
    ],
    footerLeft: "PCI-DSS 3D-Secure Gateway",
    footerRight: "Currency: USD / VND",
  },
];

const LEGACY_WIRE_FOOTERS = new Set([
  "VAT e-Invoice Supported",
  "VAT e-Invoice Available",
  "Vietcombank Ho Chi Minh City",
  "Currency: USD",
]);

function normalizeChannelItem(ch: PaymentChannelItem): PaymentChannelItem {
  const titleTrimmed = (ch.title || "").trim();

  // Normalize legacy stored Payoo card channel so all 3 cards have 3 matching detail rows & identical height
  if (
    ch.iconType === "card" &&
    /^Payoo\s+(Credit Card Gateway|&\s*International Cards)$/i.test(titleTrimmed)
  ) {
    const rawDetails = Array.isArray(ch.details) ? ch.details : [];
    let nextDetails = rawDetails;
    if (rawDetails.length === 0) {
      nextDetails = DEFAULT_PAYMENT_CHANNELS[2].details;
    } else if (
      rawDetails.length === 2 &&
      !rawDetails.some((d) => /Accepted Cards/i.test(d.label))
    ) {
      nextDetails = [
        ...rawDetails,
        {
          label: "Accepted Cards",
          value: "Visa, MasterCard & JCB International",
        },
      ];
    }

    return {
      ...ch,
      details: nextDetails,
      tags: [],
      ctaUrl: ch.ctaUrl === "/registration" ? undefined : ch.ctaUrl,
      footerLeft: ch.footerLeft || "PCI-DSS 3D-Secure Gateway",
      footerRight: ch.footerRight || "Currency: USD / VND",
    };
  }

  // Normalize legacy stored domestic/international wire channels to clarify HCM-UTE Official Treasury • Vietcombank without () clutter
  if (
    (ch.iconType === "bank" || ch.iconType === "globe") &&
    /^(VietQR & NAPAS 24\/7|Domestic Bank Transfer|USD SWIFT Bank Transfer|International Wire Transfer)$/i.test(
      titleTrimmed
    )
  ) {
    const fallbackChannel =
      ch.iconType === "bank"
        ? DEFAULT_PAYMENT_CHANNELS[0]
        : DEFAULT_PAYMENT_CHANNELS[1];
    const rawDetails = Array.isArray(ch.details) ? ch.details : [];
    const cleanedDetails = (
      rawDetails.length === 3 ? rawDetails : fallbackChannel.details
    ).map((d) => ({
      ...d,
      value: d.value.replace(/\s*\([^)]*\)/g, "").trim(),
    }));

    const useTreasuryFooter =
      !ch.footerLeft ||
      LEGACY_WIRE_FOOTERS.has(ch.footerLeft.trim()) ||
      /\(/.test(ch.footerLeft);

    return {
      ...ch,
      details: cleanedDetails,
      footerLeft: useTreasuryFooter ? OFFICIAL_TREASURY_FOOTER : ch.footerLeft,
      footerRight:
        ch.iconType === "bank"
          ? ch.footerRight === "Automated Reconciliation" || !ch.footerRight
            ? "Currency: VND"
            : ch.footerRight
          : ch.footerRight === "SWIFT Verified" || !ch.footerRight
            ? "Currency: USD"
            : ch.footerRight,
    };
  }

  return ch;
}

export interface PaymentChannelsBlockProps {
  title?: string;
  subtitle?: string;
  channels?: PaymentChannelItem[];
}

export function PaymentChannelsBlock({
  title = "Official Payment Channels",
  subtitle = "Instant Payoo card checkout, USD SWIFT bank wire, and domestic VietQR 24/7.",
  channels = DEFAULT_PAYMENT_CHANNELS,
}: PaymentChannelsBlockProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const rawList =
    Array.isArray(channels) && channels.length > 0
      ? channels
      : DEFAULT_PAYMENT_CHANNELS;
  const list = rawList.map(normalizeChannelItem);

  const handleCopy = (key: string, value: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <SectionContainer id="payment-channels" fullWidthBg="bg-white">
      <ViewportReveal className="py-8 sm:py-10 space-y-5">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {list.map((ch, idx) => {
            const Icon =
              ch.iconType === "globe"
                ? Globe2
                : ch.iconType === "card"
                  ? CreditCard
                  : Building2;

            return (
              <div
                key={idx}
                {...subItemAttr(["channels", idx])}
                className="rounded-2xl bg-slate-50/90 border border-slate-200/90 hover:border-[#0066FF]/35 p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 rounded-xl bg-[#0066FF]/10 text-[#0066FF] flex items-center justify-center">
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-bold text-slate-700">
                      {ch.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {ch.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed min-h-[38px]">
                      {ch.description}
                    </p>
                  </div>

                  <div className="space-y-2 pt-1">
                    {(ch.details || []).map((det, dIdx) => {
                      const k = `${idx}-${dIdx}`;
                      const isCopied = copiedKey === k;
                      return (
                        <div
                          key={dIdx}
                          className="rounded-xl bg-white border border-slate-200/80 px-3 py-2 min-h-[52px] flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              {det.label}
                            </div>
                            <div
                              className={
                                det.copyValue
                                  ? "text-xs font-mono font-bold text-slate-900 truncate"
                                  : "text-xs font-semibold text-slate-800"
                              }
                            >
                              {det.value}
                            </div>
                          </div>

                          {det.copyValue && (
                            <button
                              type="button"
                              onClick={() => handleCopy(k, det.copyValue!)}
                              className={
                                isCopied
                                  ? "inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold shrink-0 cursor-pointer transition-colors"
                                  : "inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0066FF]/10 hover:bg-[#0066FF] text-[#0066FF] hover:text-white text-[11px] font-bold shrink-0 cursor-pointer transition-colors"
                              }
                              title={`Copy ${det.label}`}
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {(ch.tags?.length || ch.footerLeft || ch.footerRight || ch.ctaUrl) && (
                  <div className="pt-2.5 border-t border-slate-200/70 space-y-2">
                    {ch.tags && ch.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {ch.tags.map((t, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-mono font-bold text-slate-700"
                          >
                            {t.label}
                          </span>
                        ))}
                      </div>
                    )}

                    {(ch.footerLeft || ch.footerRight) && (
                      <div className="flex items-center justify-between gap-2 text-[11.5px] font-semibold text-slate-500">
                        <span>{ch.footerLeft}</span>
                        {ch.footerRight && (
                          <span className="font-mono font-bold text-[#0066FF]">
                            {ch.footerRight}
                          </span>
                        )}
                      </div>
                    )}

                    {ch.ctaUrl && (
                      <a
                        href={ch.ctaUrl}
                        className="inline-flex items-center justify-center gap-1.5 w-full h-9 px-3.5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold transition-colors"
                      >
                        <span>{ch.ctaLabel || "Proceed"}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default PaymentChannelsBlock;
