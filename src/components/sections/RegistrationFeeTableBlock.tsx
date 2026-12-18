"use client";

import React from "react";
import { ShieldCheck, CalendarPlus } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { REGISTRATION_RATES } from "@/components/sections/PaymentMethods";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { downloadIcsFile } from "@/lib/calendar-export";
import { CONFERENCE_INFO } from "@/data/conference";
import { ViewportReveal } from "@/components/motion/motion-primitives";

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
  title = "Official Registration Fee Schedule",
  subtitle = "All fees in USD. Early Bird closes July 05, 2027 • Author Deadline August 05, 2027.",
  includedBadge = "IEEE Xplore® Proceedings, Kit & Banquet Included",
  colCategory = "Category",
  colEarlyBird = "Early Bird • Until Jul 5",
  colStandard = "Regular • Until Aug 5",
  colLate = "Late / On-Site",
  rates = REGISTRATION_RATES,
}: RegistrationFeeTableBlockProps) {
  const rows = Array.isArray(rates) && rates.length > 0 ? rates : REGISTRATION_RATES;

  const handleSaveEarlyBirdIcs = () => {
    downloadIcsFile(
      [
        {
          title: "IEEE SMC 2027 Early Bird Registration Deadline",
          dateText: "July 05, 2027",
          description: "Early bird registration deadline for IEEE SMC 2027.",
          location: `${CONFERENCE_INFO.venue}, ${CONFERENCE_INFO.address}`,
          url: CONFERENCE_INFO.website,
        },
      ],
      "ieee-smc-2027-early-bird.ics"
    );
  };

  return (
    <SectionContainer id="registration-fees" fullWidthBg="bg-[#F8FAFC]">
      <ViewportReveal className="py-8 sm:py-10 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{includedBadge}</span>
            </span>

            <button
              type="button"
              onClick={handleSaveEarlyBirdIcs}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5 text-[#00629B]" />
              <span>Jul 5 .ics</span>
            </button>
          </div>
        </div>

        {/* Desktop Clean Table */}
        <div className="hidden sm:block rounded-2xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-600">
                <th className="py-3.5 px-5">{colCategory}</th>
                <th className="py-3.5 px-4 font-mono text-[#00629B]">{colEarlyBird}</th>
                <th className="py-3.5 px-4 font-mono">{colStandard}</th>
                <th className="py-3.5 px-4 font-mono">{colLate}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {rows.map((row, idx) => (
                <tr
                  key={idx}
                  {...subItemAttr(["rates", idx])}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3.5 px-5">
                    <div className="font-bold text-slate-900">{row.category}</div>
                    {row.note && (
                      <div className="text-xs text-slate-500 mt-0.5">{row.note}</div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-extrabold text-[#00629B]">
                    {row.earlyBird.replace(/\s*USD$/i, "")}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-semibold text-slate-800">
                    {row.standard.replace(/\s*USD$/i, "")}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-medium text-slate-600">
                    {row.late.replace(/\s*USD$/i, "")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards (Zero Horizontal Scroll) */}
        <div className="sm:hidden space-y-3">
          {rows.map((row, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-2xs"
            >
              <div>
                <div className="text-sm font-extrabold text-slate-900">
                  {row.category}
                </div>
                {row.note && (
                  <div className="text-xs text-slate-500 mt-0.5">{row.note}</div>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-sky-50 border border-sky-200/80 p-2">
                  <div className="text-[10px] font-semibold text-slate-500">Early Bird</div>
                  <div className="text-xs font-extrabold font-mono text-[#00629B] mt-0.5">
                    {row.earlyBird.replace(/\s*USD$/i, "")}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-2">
                  <div className="text-[10px] font-semibold text-slate-500">Regular</div>
                  <div className="text-xs font-bold font-mono text-slate-900 mt-0.5">
                    {row.standard.replace(/\s*USD$/i, "")}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-2">
                  <div className="text-[10px] font-semibold text-slate-500">Late</div>
                  <div className="text-xs font-semibold font-mono text-slate-600 mt-0.5">
                    {row.late.replace(/\s*USD$/i, "")}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default RegistrationFeeTableBlock;
