"use client";

import React, { useState } from "react";
import {
  Building2,
  Check,
  Copy,
  CreditCard,
  ExternalLink,
  FileCheck2,
  Globe2,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_BANK_INFO } from "@/lib/conference-registration";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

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
    title: "Domestic Bank Transfer",
    description:
      "For authors and delegates in Vietnam paying registration fees via VietQR or Napas 24/7 interbank transfer.",
    details: [
      {
        label: "Beneficiary Organization",
        value: CONFERENCE_BANK_INFO.accountName,
      },
      {
        label: "Account Number",
        value: CONFERENCE_BANK_INFO.accountNo,
        copyValue: CONFERENCE_BANK_INFO.accountNo,
      },
      { label: "Bank Name", value: CONFERENCE_BANK_INFO.bankName },
      {
        label: "Payment Reference",
        value: "SMC2027 PaperID Author Name",
        copyValue: "SMC2027 [PaperID] [Author Name]",
      },
    ],
    footerLeft: "VAT e-Invoice Available",
    footerRight: "Automated Reconciliation",
  },
  {
    iconType: "globe",
    badge: "International Authors",
    title: "International Wire Transfer",
    description:
      "Recommended for international overseas wire payments in USD. All bank remittance charges must be borne by the sender.",
    details: [
      { label: "Beneficiary Name", value: CONFERENCE_BANK_INFO.accountName },
      {
        label: "Beneficiary Bank",
        value: "Joint Stock Commercial Bank for Foreign Trade of Vietnam",
      },
      {
        label: "SWIFT Code",
        value: CONFERENCE_BANK_INFO.swiftBic,
        copyValue: CONFERENCE_BANK_INFO.swiftBic,
      },
      { label: "Payment Reference", value: "IEEE SMC 2027 - Paper ID" },
    ],
    footerLeft: "Currency: USD",
    footerRight: "SWIFT Verified",
  },
  {
    iconType: "card",
    badge: "Online Portal",
    title: "Online Card Payment Portal",
    description:
      "Instant confirmation using international credit cards via the official payment gateway.",
    details: [
      {
        label: "Instant Receipt & Confirmation",
        value:
          "Upon completion, registration is confirmed and early-bird status is locked.",
      },
    ],
    tags: [{ label: "VISA" }, { label: "MasterCard" }, { label: "JCB" }],
    ctaLabel: "Access Payment Portal",
    ctaUrl: "/registration",
  },
];

export interface PaymentChannelsBlockProps {
  title?: string;
  subtitle?: string;
  channels?: PaymentChannelItem[];
}

export function PaymentChannelsBlock({
  title = "Official Payment Channels",
  subtitle = "",
  channels = DEFAULT_PAYMENT_CHANNELS,
}: PaymentChannelsBlockProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const list = Array.isArray(channels) ? channels : [];

  const handleCopy = (key: string, value: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(value);
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <SectionContainer id="payment-channels" fullWidthBg="bg-white">
      <div className="px-4 sm:px-6 py-10 sm:py-14">
        {title && (
          <div className="mb-8 space-y-2">
            <div className="w-8 h-[2px] bg-[#115eff]" />
            <h3 className="text-xl sm:text-2xl font-bold text-[#003359] tracking-tight">
              {title}
            </h3>
            {subtitle && (
              <p className="text-sm text-slate-600">{subtitle}</p>
            )}
          </div>
        )}

        {list.length === 0 ? (
          <div className="rounded-[4px] border border-dashed border-slate-300 bg-slate-50/50 p-8 text-center text-sm text-slate-500">
            No payment channels configured.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {list.map((channel, idx) => {
              const Icon =
                channel.iconType === "globe"
                  ? Globe2
                  : channel.iconType === "card"
                    ? CreditCard
                    : Building2;

              return (
                <div
                  key={idx}
                  {...subItemAttr(["channels", idx])}
                  className="p-6 sm:p-7 bg-white border border-slate-200/90 hover:border-[#115eff] rounded-[4px] transition-colors flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-[4px] bg-[#F4F7FB] text-[#115eff] border border-slate-200/90 flex items-center justify-center group-hover:bg-[#115eff] group-hover:text-white group-hover:border-[#115eff] transition-colors">
                        <Icon className="w-5 h-5" />
                      </div>
                      {channel.badge && (
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-400">
                          {channel.badge}
                        </span>
                      )}
                    </div>

                    <h4 className="text-lg font-bold text-[#003359] mb-2 leading-snug">
                      {channel.title}
                    </h4>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">
                      {channel.description}
                    </p>

                    {Array.isArray(channel.details) &&
                      channel.details.length > 0 && (
                        <div className="space-y-2.5 text-sm bg-[#F8FAFC] border border-slate-200/90 rounded-[4px] p-3.5">
                          {channel.details.map((detail, dIdx) => {
                            const copyId = `${idx}-${dIdx}`;
                            return (
                              <div
                                key={dIdx}
                                {...subItemAttr([
                                  "channels",
                                  idx,
                                  "details",
                                  dIdx,
                                ])}
                                className={
                                  dIdx > 0
                                    ? "pt-2 border-t border-slate-200/80"
                                    : ""
                                }
                              >
                                <span className="font-mono text-[11px] text-slate-500 block">
                                  {detail.label}
                                </span>
                                <div className="flex items-center justify-between gap-2 mt-0.5">
                                  <span className="font-mono tabular-nums text-xs sm:text-[13px] font-semibold text-[#003359] break-words">
                                    {channel.iconType === "card" &&
                                      dIdx === 0 && (
                                        <FileCheck2 className="w-4 h-4 text-[#115eff] inline mr-1.5" />
                                      )}
                                    {detail.value}
                                  </span>
                                  {detail.copyValue && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleCopy(
                                          copyId,
                                          detail.copyValue || detail.value
                                        )
                                      }
                                      className="text-slate-400 hover:text-[#115eff] cursor-pointer p-1 shrink-0"
                                      aria-label={`Copy ${detail.label}`}
                                      title={`Copy ${detail.label}`}
                                    >
                                      {copiedKey === copyId ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}

                          {Array.isArray(channel.tags) &&
                            channel.tags.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 pt-2">
                                {channel.tags.map((tag, tIdx) => (
                                  <span
                                    key={tIdx}
                                    className="px-2 py-0.5 bg-white border border-slate-200/90 rounded-[3px] font-mono text-[11px] font-semibold text-[#003359]"
                                  >
                                    {tag.label}
                                  </span>
                                ))}
                              </div>
                            )}
                        </div>
                      )}
                  </div>

                  {(channel.ctaLabel ||
                    channel.footerLeft ||
                    channel.footerRight) && (
                    <div className="space-y-3">
                      {channel.ctaLabel && (
                        <div className="mt-5 pt-4 border-t border-slate-200/85">
                          <a
                            href={channel.ctaUrl || "/registration"}
                            className="w-full min-h-[40px] py-2 px-4 bg-[#115eff] hover:bg-[#0b4be0] text-white font-semibold text-sm rounded-[4px] transition-colors flex items-center justify-center gap-2"
                          >
                            <span>{channel.ctaLabel}</span>
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                      )}
                      {(channel.footerLeft || channel.footerRight) && (
                        <div className="mt-4 pt-3 border-t border-slate-200/85 flex items-center justify-between font-mono text-xs text-slate-500">
                          <span>{channel.footerLeft}</span>
                          <span className="text-[#115eff] font-semibold">
                            {channel.footerRight}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
