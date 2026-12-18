"use client";

import React, { useState } from "react";
import {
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

export const DEFAULT_PAYMENT_CHANNELS: PaymentChannelItem[] = [
  {
    iconType: "bank",
    badge: "Domestic Vietnam",
    title: "VietQR & NAPAS 24/7 Transfer",
    description:
      "Instant interbank transfer in Vietnam with automated registration code matching.",
    details: [
      { label: "Beneficiary", value: CONFERENCE_BANK_INFO.accountName },
      {
        label: "Account No.",
        value: CONFERENCE_BANK_INFO.accountNo,
        copyValue: CONFERENCE_BANK_INFO.accountNo,
      },
      { label: "Bank", value: "Vietcombank — Thu Duc Branch" },
    ],
    footerLeft: "VAT e-Invoice Supported",
  },
  {
    iconType: "globe",
    badge: "International",
    title: "USD International Wire",
    description:
      "SWIFT wire transfer for overseas institutions and laboratories.",
    details: [
      { label: "Beneficiary", value: CONFERENCE_BANK_INFO.accountName },
      { label: "Bank", value: "Vietcombank, Ho Chi Minh City" },
      {
        label: "SWIFT / BIC",
        value: CONFERENCE_BANK_INFO.swiftBic,
        copyValue: CONFERENCE_BANK_INFO.swiftBic,
      },
    ],
    footerLeft: "Currency: USD",
  },
  {
    iconType: "card",
    badge: "Instant Card",
    title: "Online Credit Card Gateway",
    description:
      "Immediate payment confirmation for international Visa, MasterCard, and JCB cards inside Step 3 Checkout above.",
    details: [
      {
        label: "Confirmation",
        value: "Instant digital receipt & Early Bird lock",
      },
    ],
    tags: [{ label: "VISA" }, { label: "MasterCard" }, { label: "JCB" }],
  },
];

export interface PaymentChannelsBlockProps {
  title?: string;
  subtitle?: string;
  channels?: PaymentChannelItem[];
}

export function PaymentChannelsBlock({
  title = "Official Payment Channels",
  subtitle = "Supported domestic, international wire, and credit card settlement options.",
  channels = DEFAULT_PAYMENT_CHANNELS,
}: PaymentChannelsBlockProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const list =
    Array.isArray(channels) && channels.length > 0
      ? channels
      : DEFAULT_PAYMENT_CHANNELS;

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
                className="rounded-2xl bg-slate-50/90 border border-slate-200/90 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 rounded-xl bg-[#00629B]/10 text-[#00629B] flex items-center justify-center">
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
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {ch.description}
                    </p>
                  </div>

                  <div className="space-y-2 pt-1">
                    {(ch.details || []).map((det, dIdx) => {
                      const k = `${idx}-${dIdx}`;
                      return (
                        <div
                          key={dIdx}
                          className="rounded-xl bg-white border border-slate-200/80 px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-[10.5px] font-semibold uppercase text-slate-400">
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
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 shrink-0 cursor-pointer transition-colors"
                              title={`Copy ${det.label}`}
                            >
                              {copiedKey === k ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {ch.tags && ch.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200/70">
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
              </div>
            );
          })}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default PaymentChannelsBlock;
