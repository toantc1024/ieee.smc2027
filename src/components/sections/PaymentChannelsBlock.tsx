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
      <div className="py-7 sm:py-9">
        {title && (
          <div className="mb-5 space-y-1">
            <div className="w-6 h-[2px] bg-[#00629B]" />
            <h3 className="text-lg sm:text-xl font-bold text-[#004B87] tracking-tight">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#3B5F8A]">{subtitle}</p>
            )}
          </div>
        )}

        {list.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#BFD5EA] bg-[#F4F8FD] p-6 text-center text-sm text-[#52739C]">
            No payment channels configured.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                  className="p-4 sm:p-5 bg-white border border-[#D4E4F2] hover:border-[#00629B] rounded-lg transition-colors flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-9 h-9 rounded-md bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA] flex items-center justify-center group-hover:bg-[#00629B] group-hover:text-white transition-colors">
                        <Icon className="w-4 h-4" />
                      </div>
                      {channel.badge && (
                        <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#52739C]">
                          {channel.badge}
                        </span>
                      )}
                    </div>

                    <h4 className="text-base font-bold text-[#004B87] mb-1.5 leading-snug">
                      {channel.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#2A4D77] leading-relaxed mb-3">
                      {channel.description}
                    </p>

                    {Array.isArray(channel.details) &&
                      channel.details.length > 0 && (
                        <div className="space-y-2 text-xs bg-[#F4F8FD] border border-[#D4E4F2] rounded-md p-3">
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
                                    ? "pt-1.5 border-t border-[#D4E4F2]"
                                    : ""
                                }
                              >
                                <span className="text-[11px] text-[#52739C] block">
                                  {detail.label}
                                </span>
                                <div className="flex items-center justify-between gap-2 mt-0.5">
                                  <span className="font-mono tabular-nums text-xs font-semibold text-[#004B87] break-words">
                                    {channel.iconType === "card" &&
                                      dIdx === 0 && (
                                        <FileCheck2 className="w-3.5 h-3.5 text-[#00629B] inline mr-1.5" />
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
                                      className="text-[#52739C] hover:text-[#00629B] cursor-pointer p-1 shrink-0"
                                      aria-label={`Copy ${detail.label}`}
                                      title={`Copy ${detail.label}`}
                                    >
                                      {copiedKey === copyId ? (
                                        <Check className="w-3.5 h-3.5 text-[#00629B]" />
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
                              <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
                                {channel.tags.map((tag, tIdx) => (
                                  <span
                                    key={tIdx}
                                    className="px-2 py-0.5 bg-white border border-[#BFD5EA] rounded text-[10.5px] font-bold text-[#004B87]"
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
                    <div className="space-y-2.5">
                      {channel.ctaLabel && (
                        <div className="mt-4 pt-3 border-t border-[#E6F0FA]">
                          <a
                            href={channel.ctaUrl || "/registration"}
                            className="w-full h-9 px-3.5 bg-[#00629B] hover:bg-[#004F7C] text-white font-semibold text-xs sm:text-sm rounded-md transition-colors flex items-center justify-center gap-1.5"
                          >
                            <span>{channel.ctaLabel}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      )}
                      {(channel.footerLeft || channel.footerRight) && (
                        <div className="mt-3 pt-2.5 border-t border-[#E6F0FA] flex items-center justify-between text-xs text-[#52739C]">
                          <span>{channel.footerLeft}</span>
                          <span className="text-[#00629B] font-semibold">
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
