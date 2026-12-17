"use client";

import React, { useState } from "react";
import {
  CreditCard,
  Building2,
  Globe2,
  Copy,
  Check,
  Receipt,
  FileCheck2,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";
import {
  DEFAULT_PAYMENT_CHANNELS,
  type PaymentChannelItem,
} from "@/components/sections/PaymentChannelsBlock";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

export interface PaymentMethodsProps {
  rates?: typeof REGISTRATION_RATES;
  title?: string;
  subtitle?: string;
  scheduleHeading?: string;
  earlyBirdNote?: string;
  includedBadge?: string;
  showFeeTable?: boolean;
  showPaymentChannels?: boolean;
  channelsHeading?: string;
  paymentChannels?: PaymentChannelItem[];
  showVatInvoice?: boolean;
  vatInvoice?: {
    title?: string;
    description?: string;
    email?: string;
    buttonLabel?: string;
    emailSubject?: string;
  };
}

export const REGISTRATION_RATES = [
  {
    category: "IEEE Member Author",
    earlyBird: "$650 USD",
    standard: "$750 USD",
    late: "$850 USD",
    note: "Includes 1 paper upload up to 6 pages, conference kit, banquet & all sessions",
    popular: true,
  },
  {
    category: "Non-IEEE Member Author",
    earlyBird: "$780 USD",
    standard: "$890 USD",
    late: "$990 USD",
    note: "Includes 1 paper upload up to 6 pages, conference kit, banquet & all sessions",
    popular: false,
  },
  {
    category: "IEEE Student Member",
    earlyBird: "$350 USD",
    standard: "$420 USD",
    late: "$490 USD",
    note: "Requires valid student ID verification; covers 1 student paper or attendee pass",
    popular: false,
  },
  {
    category: "Non-Member Student",
    earlyBird: "$420 USD",
    standard: "$490 USD",
    late: "$560 USD",
    note: "Valid student proof required; covers technical access & kit",
    popular: false,
  },
  {
    category: "Attendee / Industry Participant",
    earlyBird: "$450 USD",
    standard: "$520 USD",
    late: "$600 USD",
    note: "Access to all technical keynotes, workshops, and exhibition zones",
    popular: false,
  },
];

export function PaymentMethods({
  rates = REGISTRATION_RATES,
  title = "Registration & Payment Methods",
  subtitle = "Official registration fees and payment instructions for IEEE SMC 2027 participants and authors",
  scheduleHeading = "Registration Fee Schedule",
  earlyBirdNote = "All prices in USD. Early bird registration deadline: July 05, 2027",
  includedBadge = "IEEE Scopus & Xplore Proceedings Included",
  showFeeTable = true,
  showPaymentChannels = true,
  channelsHeading = "Official Payment Channels",
  paymentChannels = DEFAULT_PAYMENT_CHANNELS,
  showVatInvoice = true,
  vatInvoice,
}: PaymentMethodsProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const safeRates = Array.isArray(rates) ? rates : [];
  const safeChannels = Array.isArray(paymentChannels) ? paymentChannels : [];

  const handleCopy = (key: string, value: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(value);
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const vatTitle = vatInvoice?.title || "Official VAT e-Invoice Request";
  const vatDesc =
    vatInvoice?.description ||
    "Delegates and institutions requiring an official financial e-invoice, please submit your organization tax ID, legal address, and payment confirmation to the Finance Secretariat:";
  const vatEmail = vatInvoice?.email || CONFERENCE_INFO.contactEmail;
  const vatBtnLabel = vatInvoice?.buttonLabel || "Request VAT Invoice";
  const vatSubject = vatInvoice?.emailSubject || "IEEE SMC 2027 VAT Invoice Request";

  return (
    <SectionContainer id="registration" fullWidthBg="bg-[#F4F8FD]">
      <div className="py-7 sm:py-9 space-y-6">
        <div className="space-y-1 max-w-3xl">
          <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] leading-tight text-[#004B87]">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
            {subtitle}
          </p>
        </div>

        {showFeeTable && (
          <div className="bg-white border border-[#D4E4F2] rounded-lg overflow-hidden">
            <div className="p-4 sm:px-5 border-b border-[#D4E4F2] bg-[#EBF4FB] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#004B87]">
                  {scheduleHeading}
                </h3>
                {earlyBirdNote && (
                  <p className="text-xs text-[#2A4D77] mt-0.5">
                    {earlyBirdNote}
                  </p>
                )}
              </div>
              {includedBadge && (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#00629B] bg-white px-2.5 py-1 rounded border border-[#BFD5EA]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00629B]" />
                  <span>{includedBadge}</span>
                </div>
              )}
            </div>

            {safeRates.length === 0 ? (
              <div className="p-6 text-center text-sm text-[#52739C]">
                No registration fee categories added yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm text-[#2A4D77]">
                  <thead className="bg-[#F4F8FD] text-[11px] uppercase tracking-wider font-bold text-[#004B87] border-b border-[#D4E4F2]">
                    <tr>
                      <th className="py-2.5 px-4 sm:px-5">Registration Category</th>
                      <th className="py-2.5 px-3">Early Bird</th>
                      <th className="py-2.5 px-3">Standard</th>
                      <th className="py-2.5 px-3">Late / On-Site</th>
                      <th className="py-2.5 px-4 sm:px-5">Entitlements</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6F0FA]">
                    {safeRates.map((rate, idx) => (
                      <tr
                        key={idx}
                        {...subItemAttr(["rates", idx])}
                        className={`hover:bg-[#F4F8FD] transition-colors ${
                          rate.popular ? "bg-[#F9FCFF] border-l-[3px] border-l-[#00629B]" : ""
                        }`}
                      >
                        <td className="py-3 px-4 sm:px-5 font-bold text-[#004B87] flex items-center gap-2">
                          <span>{rate.category}</span>
                          {rate.popular && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-[#00629B] text-white">
                              Author
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 font-bold text-[#00629B] tabular-nums">
                          {rate.earlyBird}
                        </td>
                        <td className="py-3 px-3 font-semibold text-[#004B87] tabular-nums">
                          {rate.standard}
                        </td>
                        <td className="py-3 px-3 text-[#52739C] tabular-nums">{rate.late}</td>
                        <td className="py-3 px-4 sm:px-5 text-xs text-[#2A4D77] max-w-xs leading-relaxed">
                          {rate.note}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {showPaymentChannels && safeChannels.length > 0 && (
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#004B87] mb-3.5">
              {channelsHeading}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {safeChannels.map((channel, idx) => {
                const Icon =
                  channel.iconType === "globe"
                    ? Globe2
                    : channel.iconType === "card"
                      ? CreditCard
                      : Building2;

                return (
                  <div
                    key={idx}
                    {...subItemAttr(["paymentChannels", idx])}
                    className="p-4 sm:p-5 bg-white border border-[#D4E4F2] hover:border-[#00629B] rounded-lg transition-colors flex flex-col justify-between group"
                  >
                    <div>
                      <div className="w-9 h-9 rounded-md bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA] flex items-center justify-center mb-3 group-hover:bg-[#00629B] group-hover:text-white transition-colors">
                        <Icon className="w-4 h-4" />
                      </div>

                      {channel.badge && (
                        <div className="text-[10.5px] uppercase tracking-wider font-bold text-[#52739C] mb-1">
                          {channel.badge}
                        </div>
                      )}
                      <h4 className="text-base font-bold text-[#004B87] mb-1.5 leading-snug">
                        {channel.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-[#2A4D77] leading-relaxed mb-3">
                        {channel.description}
                      </p>

                      {Array.isArray(channel.details) && channel.details.length > 0 && (
                        <div className="space-y-2 text-xs bg-[#F4F8FD] border border-[#D4E4F2] rounded-md p-3">
                          {channel.details.map((detail, dIdx) => {
                            const copyId = `pm-${idx}-${dIdx}`;
                            return (
                              <div
                                key={dIdx}
                                {...subItemAttr(["paymentChannels", idx, "details", dIdx])}
                                className={dIdx > 0 ? "pt-1.5 border-t border-[#D4E4F2]" : ""}
                              >
                                <span className="text-[#52739C] block text-[11px]">
                                  {detail.label}
                                </span>
                                <div className="flex items-center justify-between gap-2 mt-0.5">
                                  <span className="font-semibold font-mono text-[#004B87] break-words">
                                    {channel.iconType === "card" && dIdx === 0 && (
                                      <FileCheck2 className="w-3.5 h-3.5 text-[#00629B] inline mr-1.5" />
                                    )}
                                    {detail.value}
                                  </span>
                                  {detail.copyValue && (
                                    <button
                                      type="button"
                                      onClick={() => handleCopy(copyId, detail.copyValue || detail.value)}
                                      className="text-[#52739C] hover:text-[#00629B] cursor-pointer p-1 shrink-0"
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

                          {Array.isArray(channel.tags) && channel.tags.length > 0 && (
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

                    {(channel.ctaLabel || channel.footerLeft || channel.footerRight) && (
                      <div className="space-y-2.5">
                        {channel.ctaLabel && (
                          <div className="mt-4 pt-3 border-t border-[#E6F0FA]">
                            <a
                              href={channel.ctaUrl || "/registration"}
                              className="w-full h-9 px-4 bg-[#00629B] hover:bg-[#004F7C] text-white font-semibold text-xs sm:text-sm rounded-md transition-colors flex items-center justify-center gap-1.5"
                            >
                              <span>{channel.ctaLabel}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        )}
                        {(channel.footerLeft || channel.footerRight) && (
                          <div className="mt-3 pt-2.5 border-t border-[#E6F0FA] flex items-center justify-between text-xs text-[#52739C]">
                            <span>{channel.footerLeft}</span>
                            <span className="text-[#00629B] font-semibold">{channel.footerRight}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {showVatInvoice && (
          <div className="p-4 sm:p-5 bg-white border border-[#D4E4F2] rounded-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-md bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA] flex items-center justify-center shrink-0">
                <Receipt className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-bold text-[#004B87]">
                  {vatTitle}
                </h4>
                <p className="text-xs sm:text-sm text-[#2A4D77] mt-0.5 max-w-2xl leading-relaxed">
                  {vatDesc}{" "}
                  <strong className="text-[#00629B] font-semibold">{vatEmail}</strong>.
                </p>
              </div>
            </div>

            {vatBtnLabel && (
              <a
                href={`mailto:${vatEmail}?subject=${encodeURIComponent(vatSubject)}`}
                className="shrink-0 h-9 px-4 bg-[#F2F7FC] hover:bg-[#E2EFFA] text-[#004B87] font-semibold text-xs sm:text-sm rounded-md border border-[#BFD5EA] hover:border-[#00629B] transition-colors whitespace-nowrap flex items-center justify-center"
              >
                {vatBtnLabel}
              </a>
            )}
          </div>
        )}
      </div>
    </SectionContainer>
  );
}

export default PaymentMethods;
