"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck, CalendarPlus, ArrowRight, CheckCircle2 } from "lucide-react";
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
  const [rateView, setRateView] = useState<"EARLY_BIRD" | "REGULAR">("EARLY_BIRD");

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

  const isRecommendedRow = (row: RegistrationRateRow) =>
    Boolean(row.popular) || /SMCS|IEEE Member Author/i.test(row.category);

  return (
    <SectionContainer id="registration-fees" fullWidthBg="bg-[#F5F9FF]">
      <ViewportReveal className="py-8 sm:py-10 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EBF3FF] text-[#0066FF] border border-[#0066FF]/25 text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0066FF]" />
              <span>{includedBadge}</span>
            </div>
            <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#0F172A]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm font-medium text-slate-600">{subtitle}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center rounded-xl bg-white border border-[#0066FF]/25 p-1 text-xs font-bold shadow-2xs">
              <button
                type="button"
                onClick={() => setRateView("EARLY_BIRD")}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  rateView === "EARLY_BIRD"
                    ? "bg-[#0066FF] text-white shadow-2xs"
                    : "text-slate-600 hover:text-[#0F172A]"
                }`}
              >
                Early Bird • Jul 05
              </button>
              <button
                type="button"
                onClick={() => setRateView("REGULAR")}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  rateView === "REGULAR"
                    ? "bg-[#0066FF] text-white shadow-2xs"
                    : "text-slate-600 hover:text-[#0F172A]"
                }`}
              >
                Regular • Aug 05
              </button>
            </div>

            <button
              type="button"
              onClick={handleSaveEarlyBirdIcs}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white hover:bg-[#EBF3FF] text-[#0066FF] border border-[#0066FF]/25 text-xs font-bold transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>Save Jul 05 .ics</span>
            </button>

            <Link
              href="#reg-header"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-2xs transition-colors"
            >
              <span>Register Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Desktop Clean Table */}
        <div className="hidden sm:block rounded-2xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F9FF] border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-600">
                <th className="py-3.5 px-5 text-[#0F172A]">{colCategory}</th>
                <th
                  className={`py-3.5 px-4 font-mono transition-colors ${
                    rateView === "EARLY_BIRD"
                      ? "text-[#0066FF] bg-[#EBF3FF]/80"
                      : "text-slate-600"
                  }`}
                >
                  {colEarlyBird}
                </th>
                <th
                  className={`py-3.5 px-4 font-mono transition-colors ${
                    rateView === "REGULAR"
                      ? "text-[#0066FF] bg-[#EBF3FF]/80"
                      : "text-slate-600"
                  }`}
                >
                  {colStandard}
                </th>
                <th className="py-3.5 px-4 font-mono text-slate-600">{colLate}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {rows.map((row, idx) => {
                const highlighted = isRecommendedRow(row);
                return (
                  <tr
                    key={idx}
                    {...subItemAttr(["rates", idx])}
                    className={`transition-colors ${
                      row.popular
                        ? "bg-[#EBF3FF]/35 hover:bg-[#EBF3FF]/55"
                        : "hover:bg-[#F5F9FF]"
                    }`}
                  >
                    <td
                      className={`py-3.5 px-5 ${
                        row.popular ? "border-l-4 border-l-[#0066FF]" : ""
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[#0F172A]">{row.category}</span>
                        {row.popular ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EBF3FF] text-[#0066FF] border border-[#0066FF]/25 text-[11px] font-bold tracking-tight">
                            <CheckCircle2 className="w-3 h-3" />
                            Recommended • $580 Early Bird
                          </span>
                        ) : highlighted ? (
                          <span className="px-2 py-0.5 rounded-full bg-[#EBF3FF] text-[#0066FF] border border-[#0066FF]/25 text-[10.5px] font-bold tracking-tight">
                            IEEE SMCS Member
                          </span>
                        ) : null}
                      </div>
                      {row.note && (
                        <div className="text-xs text-slate-600 mt-0.5">{row.note}</div>
                      )}
                    </td>
                    <td
                      className={`py-3.5 px-4 font-mono tabular-nums transition-colors ${
                        rateView === "EARLY_BIRD"
                          ? "font-extrabold text-base text-[#0066FF] bg-[#EBF3FF]/45"
                          : "font-semibold text-[#0F172A]"
                      }`}
                    >
                      {row.earlyBird.replace(/\s*USD$/i, "")}
                    </td>
                    <td
                      className={`py-3.5 px-4 font-mono tabular-nums transition-colors ${
                        rateView === "REGULAR"
                          ? "font-extrabold text-base text-[#0066FF] bg-[#EBF3FF]/45"
                          : "font-semibold text-[#0F172A]"
                      }`}
                    >
                      {row.standard.replace(/\s*USD$/i, "")}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-medium tabular-nums text-slate-500">
                      {row.late.replace(/\s*USD$/i, "")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="sm:hidden space-y-3">
          {rows.map((row, idx) => {
            const highlighted = isRecommendedRow(row);
            return (
              <div
                key={idx}
                {...subItemAttr(["rates", idx])}
                className={`rounded-2xl bg-white p-4 space-y-3 shadow-2xs ${
                  row.popular
                    ? "border-2 border-[#0066FF]"
                    : "border border-slate-200"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#0F172A]">
                      {row.category}
                    </span>
                    {highlighted && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EBF3FF] text-[#0066FF] border border-[#0066FF]/25 text-[10.5px] font-bold">
                        {row.popular ? "Author Rate" : "IEEE SMCS Member"}
                      </span>
                    )}
                  </div>
                  {row.note && (
                    <div className="text-xs text-slate-600 mt-0.5">{row.note}</div>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div
                    className={`rounded-xl p-2 border ${
                      rateView === "EARLY_BIRD"
                        ? "bg-[#EBF3FF] border-[#0066FF]/30"
                        : "bg-[#F5F9FF] border-slate-200/80"
                    }`}
                  >
                    <div className="text-[10px] font-bold text-[#0066FF]">Early Bird</div>
                    <div className="text-sm font-extrabold font-mono tabular-nums text-[#0066FF] mt-0.5">
                      {row.earlyBird.replace(/\s*USD$/i, "")}
                    </div>
                  </div>
                  <div
                    className={`rounded-xl p-2 border ${
                      rateView === "REGULAR"
                        ? "bg-[#EBF3FF] border-[#0066FF]/30"
                        : "bg-[#F5F9FF] border-slate-200/80"
                    }`}
                  >
                    <div className="text-[10px] font-semibold text-slate-600">Regular</div>
                    <div className="text-xs font-bold font-mono tabular-nums text-[#0F172A] mt-1">
                      {row.standard.replace(/\s*USD$/i, "")}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F5F9FF] border border-slate-200/80 p-2">
                    <div className="text-[10px] font-semibold text-slate-500">Late</div>
                    <div className="text-xs font-semibold font-mono tabular-nums text-slate-600 mt-1">
                      {row.late.replace(/\s*USD$/i, "")}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default RegistrationFeeTableBlock;
