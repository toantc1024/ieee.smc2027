"use client";

import React from "react";
import { ShieldCheck, CalendarPlus } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { REGISTRATION_RATES } from "@/components/sections/PaymentMethods";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { downloadIcsFile } from "@/lib/calendar-export";
import { CONFERENCE_INFO } from "@/data/conference";

export interface RegistrationRateRow {
  category: string;
  earlyBird: string;
  standard: string;
  late: string;
  note: string;
  popular?: boolean;
}

export interface RegistrationFeeTableBlockProps {
  title?: string;
  subtitle?: string;
  scheduleHeading?: string;
  earlyBirdNote?: string;
  includedBadge?: string;
  colCategory?: string;
  colEarlyBird?: string;
  colStandard?: string;
  colLate?: string;
  colEntitlements?: string;
  rates?: RegistrationRateRow[];
}

export function RegistrationFeeTableBlock({
  title = "Registration & Fee Schedule",
  subtitle = "Official registration fee schedule and entitlements for IEEE SMC 2027 participants and authors",
  scheduleHeading = "Registration Fee Schedule",
  earlyBirdNote = "All fees in USD. Early bird registration deadline: July 05, 2027",
  includedBadge = "IEEE Xplore & Scopus Proceedings Included",
  colCategory = "Registration Category",
  colEarlyBird = "Early Bird",
  colStandard = "Standard",
  colLate = "Late / On-Site",
  colEntitlements = "Entitlements",
  rates = REGISTRATION_RATES,
}: RegistrationFeeTableBlockProps) {
  const rows = Array.isArray(rates) ? rates : [];

  const handleSaveEarlyBirdIcs = () => {
    downloadIcsFile(
      [
        {
          title: "IEEE SMC 2027 Early Bird Registration Deadline",
          dateText: "July 05, 2027",
          description: earlyBirdNote,
          location: `${CONFERENCE_INFO.venue}, ${CONFERENCE_INFO.address}`,
          url: CONFERENCE_INFO.website,
        },
      ],
      "ieee-smc-2027-early-bird-registration.ics"
    );
  };

  return (
    <SectionContainer id="registration-fees" fullWidthBg="bg-white">
      <div className="py-7 sm:py-9">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-5">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] leading-tight text-[#004B87]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSaveEarlyBirdIcs}
            className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-md bg-[#00629B] hover:bg-[#004F7C] text-white text-xs font-semibold transition-colors cursor-pointer self-start md:self-auto shrink-0"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            <span>Early Bird .ics</span>
          </button>
        </div>

        <div className="bg-white border border-[#D4E4F2] rounded-lg overflow-hidden">
          <div className="p-4 sm:px-5 border-b border-[#D4E4F2] bg-[#EBF4FB] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#004B87]">
                {scheduleHeading}
              </h3>
              {earlyBirdNote && (
                <p className="text-xs text-[#2A4D77] mt-0.5 tabular-nums">
                  {earlyBirdNote}
                </p>
              )}
            </div>
            {includedBadge && (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00629B] bg-white border border-[#BFD5EA] px-2.5 py-1 rounded">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#00629B]" />
                <span>{includedBadge}</span>
              </div>
            )}
          </div>

          {rows.length === 0 ? (
            <div className="p-6 text-center text-sm text-[#52739C]">
              No registration fee categories added yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm text-[#2A4D77]">
                <thead className="bg-[#F4F8FD] border-b border-[#D4E4F2] text-[#004B87] text-[11px] font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-2.5 px-4 sm:px-5">{colCategory}</th>
                    <th className="py-2.5 px-3">{colEarlyBird}</th>
                    <th className="py-2.5 px-3">{colStandard}</th>
                    <th className="py-2.5 px-3">{colLate}</th>
                    <th className="py-2.5 px-4 sm:px-5">{colEntitlements}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6F0FA]">
                  {rows.map((rate, idx) => (
                    <tr
                      key={idx}
                      {...subItemAttr(["rates", idx])}
                      className={`hover:bg-[#F4F8FD] transition-colors ${
                        rate.popular
                          ? "bg-[#F9FCFF] border-l-[3px] border-l-[#00629B]"
                          : "bg-white"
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
                      <td className="py-3 px-3 tabular-nums font-bold text-[#00629B]">
                        {rate.earlyBird}
                      </td>
                      <td className="py-3 px-3 tabular-nums font-semibold text-[#004B87]">
                        {rate.standard}
                      </td>
                      <td className="py-3 px-3 tabular-nums text-[#52739C]">
                        {rate.late}
                      </td>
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
      </div>
    </SectionContainer>
  );
}
