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
  subtitle = "USD rates • Early Bird closes July 05, 2027 • Author cutoff August 05, 2027",
  includedBadge = "IEEE Xplore®, Kit, Lunches & Banquet Included",
  colCategory = "Category",
  colEarlyBird = "Early Bird • Jul 05",
  colStandard = "Regular • Aug 05",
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
              <p className="text-xs sm:text-sm font-medium text-slate-600">{subtitle}</p>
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
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#115EFF] hover:bg-[#0B4BE0] text-white text-xs font-bold shadow-2xs transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>Save Jul 05 .ics</span>
            </button>
          </div>
        </div>

        {/* Desktop Clean Table */}
        <div className="hidden sm:block rounded-2xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-600">
                <th className="py-3.5 px-5">{colCategory}</th>
                <th className="py-3.5 px-4 font-mono text-[#115EFF] bg-[#115EFF]/[0.05]">
                  {colEarlyBird}
                </th>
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
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{row.category}</span>
                      {row.popular && (
                        <span className="px-2 py-0.5 rounded-md bg-[#115EFF]/10 text-[#115EFF] text-[10.5px] font-bold tracking-tight">
                          $580 Early Bird
                        </span>
                      )}
                    </div>
                    {row.note && (
                      <div className="text-xs text-slate-500 mt-0.5">{row.note}</div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-extrabold text-base tabular-nums text-[#115EFF] bg-[#115EFF]/[0.03]">
                    {row.earlyBird.replace(/\s*USD$/i, "")}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-semibold tabular-nums text-slate-800">
                    {row.standard.replace(/\s*USD$/i, "")}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-medium tabular-nums text-slate-500">
                    {row.late.replace(/\s*USD$/i, "")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="sm:hidden space-y-2.5">
          {rows.map((row, idx) => (
            <div
              key={idx}
              {...subItemAttr(["rates", idx])}
              className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5 shadow-2xs"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-slate-900">
                    {row.category}
                  </span>
                  {row.popular && (
                    <span className="px-2 py-0.5 rounded-md bg-[#115EFF]/10 text-[#115EFF] text-[10px] font-bold">
                      Author Rate
                    </span>
                  )}
                </div>
                {row.note && (
                  <div className="text-xs text-slate-500 mt-0.5">{row.note}</div>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-[#115EFF]/[0.06] border border-[#115EFF]/25 p-2">
                  <div className="text-[10px] font-bold text-[#115EFF]">Early Bird</div>
                  <div className="text-sm font-extrabold font-mono tabular-nums text-[#115EFF] mt-0.5">
                    {row.earlyBird.replace(/\s*USD$/i, "")}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2">
                  <div className="text-[10px] font-semibold text-slate-500">Regular</div>
                  <div className="text-xs font-bold font-mono tabular-nums text-slate-900 mt-1">
                    {row.standard.replace(/\s*USD$/i, "")}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2">
                  <div className="text-[10px] font-semibold text-slate-500">Late</div>
                  <div className="text-xs font-semibold font-mono tabular-nums text-slate-600 mt-1">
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
