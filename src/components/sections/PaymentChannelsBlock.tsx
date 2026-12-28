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
        value: "Before August 05, 2027 • Official USD Schedule",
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

export interface PaymentChannelsBlockProps {
  title?: string;
  subtitle?: string;
  channels?: PaymentChannelItem[];
}

export function PaymentChannelsBlock({
  title = "Official Payment Channels",
  subtitle = "Instant Payoo card checkout, USD SWIFT bank wire, and domestic VietQR 24/7.",
  channels,
}: PaymentChannelsBlockProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const list = Array.isArray(channels) ? channels : DEFAULT_PAYMENT_CHANNELS;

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
        <div className="space-y-1.5 max-w-3xl">
          <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold tracking-tight text-[#023051] whitespace-pre-line">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm sm:text-base text-slate-600 whitespace-pre-line leading-relaxed">{subtitle}</p>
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
                className="rounded-2xl bg-slate-50/90 border border-slate-200/90 hover:border-[#023051]/35 p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 rounded-xl bg-[#023051] text-white shadow-2xs flex items-center justify-center">
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    {ch.badge && (
                      <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-bold text-[#023051]">
                        {ch.badge}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-extrabold text-[#023051] whitespace-pre-line">
                      {ch.title}
                    </h3>
                    {ch.description && (
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed min-h-[42px] whitespace-pre-line">
                        {ch.description}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 pt-1">
                    {(ch.details || []).map((det, dIdx) => {
                      const k = `${idx}-${dIdx}`;
                      const isCopied = copiedKey === k;
                      return (
                        <div
                          key={dIdx}
                          {...subItemAttr(["channels", idx, "details", dIdx])}
                          className="rounded-xl bg-white border border-slate-200/80 px-3 py-2 min-h-[52px] flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 whitespace-pre-line">
                              {det.label}
                            </div>
                            <div
                              className={
                                det.copyValue
                                  ? "text-sm font-bold text-[#023051] tabular-nums whitespace-pre-line break-words"
                                  : "text-sm font-semibold text-[#023051] whitespace-pre-line"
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
                                  : "inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#023051]/10 hover:bg-[#023051] text-[#023051] hover:text-white text-[11px] font-bold shrink-0 cursor-pointer transition-colors"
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
                            {...subItemAttr(["channels", idx, "tags", tIdx])}
                            className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-bold text-[#023051]"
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
                          <span className="font-bold text-[#023051]">
                            {ch.footerRight}
                          </span>
                        )}
                      </div>
                    )}

                    {ch.ctaUrl && (
                      <a
                        href={ch.ctaUrl}
                        className="inline-flex items-center justify-center gap-1.5 w-full h-9 px-3.5 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white text-xs font-bold transition-colors"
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
