"use client";

import React, { useContext, useEffect, useState } from "react";
import {
  ShieldCheck,
  CalendarPlus,
  ArrowDown,
  CheckCircle2,
  FileText,
  Utensils,
  Award,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { REGISTRATION_RATES } from "@/components/sections/PaymentMethods";
import {
  BuilderBlockContext,
  subItemAttr,
} from "@/modules/website-builder/utils/sub-item-path";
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

export interface RegistrationSurchargeItem {
  iconType?: "file" | "utensils" | "award";
  label: string;
  value: string;
}

export const DEFAULT_FEE_SURCHARGES: RegistrationSurchargeItem[] = [
  {
    iconType: "file",
    label: "Overlength Pages",
    value: "$150/page, max +2 pages beyond 6 pages",
  },
  {
    iconType: "utensils",
    label: "Extra Gala Banquet Ticket",
    value: "$90/guest",
  },
  {
    iconType: "award",
    label: "Author Policy",
    value: "1 full author registration covers 1 accepted paper",
  },
];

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
  showSurcharges?: boolean;
  surcharges?: RegistrationSurchargeItem[];
  icsButtonLabel?: string;
  registerButtonLabel?: string;
  registerButtonUrl?: string;
}

const DEFAULT_INCLUDED_BADGE =
  "IEEE Xplore® Proceedings • Early Bird Until Jul 05, 2027";

export function RegistrationFeeTableBlock({
  title = "Official Registration Fee Schedule",
  subtitle = "USD rates • Early Bird closes July 05, 2027 • Author cutoff August 05, 2027",
  scheduleHeading,
  earlyBirdNote,
  includedBadge = DEFAULT_INCLUDED_BADGE,
  colCategory = "Category",
  colEarlyBird = "Early Bird • Jul 05",
  colStandard = "Regular • Aug 05",
  colLate = "Late / On-Site",
  colEntitlements,
  rates,
  showSurcharges = true,
  surcharges,
  icsButtonLabel = "",
  registerButtonLabel = "Start Online Registration",
  registerButtonUrl = "#registration-wizard",
}: RegistrationFeeTableBlockProps) {
  const builderCtx = useContext(BuilderBlockContext);
  const inBuilderEdit = Boolean(builderCtx && !builderCtx.isPreview);
  const [hasCheckoutOnPage, setHasCheckoutOnPage] = useState(true);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const check = () => {
      const el =
        document.getElementById("registration-wizard") ||
        document.getElementById("reg-header");
      setHasCheckoutOnPage(Boolean(el));
    };
    const timer = window.setTimeout(check, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const rows = Array.isArray(rates) ? rates : REGISTRATION_RATES;
  const surchargeList = Array.isArray(surcharges)
    ? surcharges
    : DEFAULT_FEE_SURCHARGES;

  const showStandardCol =
    Boolean(colStandard?.trim()) ||
    rows.some((r) => Boolean(r.standard?.trim()));
  const showLateCol =
    Boolean(colLate?.trim()) || rows.some((r) => Boolean(r.late?.trim()));

  const showDistinctScheduleHeading = Boolean(
    scheduleHeading?.trim() &&
      scheduleHeading.trim() !== title?.trim() &&
      scheduleHeading.trim() !== "Registration Fee Schedule"
  );
  const showDistinctEarlyBirdNote = Boolean(
    earlyBirdNote?.trim() &&
      earlyBirdNote.trim() !== subtitle?.trim() &&
      earlyBirdNote.trim() !==
        "All prices in USD. Early bird registration deadline: July 05, 2027"
  );
  const showDistinctEntitlementsHeader = Boolean(
    colEntitlements?.trim() && colEntitlements.trim() !== "Entitlements"
  );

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

  const handleScrollToWizard = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      typeof document === "undefined" ||
      (registerButtonUrl && !registerButtonUrl.startsWith("#"))
    ) {
      return;
    }
    const anchorId = (registerButtonUrl || "#registration-wizard").replace(
      /^#/,
      ""
    );
    const target =
      document.getElementById(anchorId) ||
      document.getElementById("registration-wizard") ||
      document.getElementById("reg-header");
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      if (typeof window !== "undefined" && window.history?.replaceState) {
        window.history.replaceState(null, "", `#${anchorId}`);
      }
    }
  };

  const isRecommendedRow = (row: RegistrationRateRow) =>
    Boolean(row.popular) || /SMCS|IEEE Member Author/i.test(row.category || "");

  const mobilePriceColCount =
    1 + (showStandardCol ? 1 : 0) + (showLateCol ? 1 : 0);

  return (
    <SectionContainer id="registration-fees" fullWidthBg="bg-[#F8FAFC]">
      <ViewportReveal className="py-8 sm:py-11 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            {includedBadge && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8EFF5] text-[#023051] border border-[#023051]/25 text-xs sm:text-[13px] font-bold whitespace-pre-line">
                <ShieldCheck className="w-4 h-4 text-[#023051] shrink-0" />
                <span>{includedBadge}</span>
              </div>
            )}
            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight text-[#023051] whitespace-pre-line">
              {title}
            </h2>
            {showDistinctScheduleHeading && (
              <p className="text-base sm:text-lg font-bold text-[#023051] whitespace-pre-line">
                {scheduleHeading}
              </p>
            )}
            {subtitle && (
              <p className="text-base sm:text-[17px] font-medium text-slate-600 whitespace-pre-line leading-relaxed">
                {subtitle}
              </p>
            )}
            {showDistinctEarlyBirdNote && (
              <p className="text-sm font-medium text-[#023051] whitespace-pre-line">
                {earlyBirdNote}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {icsButtonLabel &&
              !/\.ics\b/i.test(icsButtonLabel) && (
              <button
                type="button"
                onClick={handleSaveEarlyBirdIcs}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white hover:bg-[#F8FAFC] text-[#023051] border border-[#023051]/25 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4 shrink-0" />
                <span>{icsButtonLabel}</span>
              </button>
            )}

            {registerButtonLabel && (hasCheckoutOnPage || inBuilderEdit) && (
              <a
                href={registerButtonUrl || "#registration-wizard"}
                onClick={handleScrollToWizard}
                className="inline-flex items-center gap-1.5 h-10 px-4.5 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white text-xs sm:text-sm font-bold shadow-2xs transition-colors"
              >
                <span>{registerButtonLabel}</span>
                <ArrowDown className="w-4 h-4 shrink-0" />
              </a>
            )}
          </div>
        </div>

        {/* Desktop Side-by-Side Table */}
        <div className="hidden sm:block rounded-2xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200 text-sm sm:text-[15px] font-extrabold uppercase tracking-wide text-[#023051]">
                <th className="py-4 px-6 text-[#023051] whitespace-pre-line leading-snug align-middle">
                  <span>{colCategory}</span>
                  {showDistinctEntitlementsHeader && (
                    <span className="ml-2 text-xs font-semibold normal-case text-slate-500">
                      • {colEntitlements}
                    </span>
                  )}
                </th>
                <th className="py-4 px-5 text-[#023051] bg-[#E8EFF5]/80 whitespace-pre-line leading-snug align-middle">
                  {colEarlyBird}
                </th>
                {showStandardCol && (
                  <th className="py-4 px-5 text-[#023051] whitespace-pre-line leading-snug align-middle">
                    {colStandard}
                  </th>
                )}
                {showLateCol && (
                  <th className="py-4 px-5 text-[#023051] whitespace-pre-line leading-snug align-middle">
                    {colLate}
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-base">
              {rows.map((row, idx) => {
                const highlighted = isRecommendedRow(row);
                const cleanEarlyBird = (row.earlyBird || "").replace(
                  /\s*USD$/i,
                  ""
                );
                return (
                  <tr
                    key={idx}
                    {...subItemAttr(["rates", idx])}
                    className={`transition-colors ${
                      row.popular
                        ? "bg-[#E8EFF5]/35 hover:bg-[#E8EFF5]/55"
                        : "hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <td
                      className={`py-4 px-6 ${
                        row.popular ? "border-l-4 border-l-[#023051]" : ""
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base sm:text-[18px] font-bold text-[#023051] whitespace-pre-line leading-snug">
                          {row.category}
                        </span>
                        {row.popular ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E8EFF5] text-[#023051] border border-[#023051]/25 text-xs font-bold tracking-tight">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            Recommended
                            {cleanEarlyBird
                              ? ` • ${cleanEarlyBird} Early Bird`
                              : ""}
                          </span>
                        ) : highlighted ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#E8EFF5] text-[#023051] border border-[#023051]/25 text-xs font-bold tracking-tight">
                            IEEE SMCS Member
                          </span>
                        ) : null}
                      </div>
                      {row.note && (
                        <div className="text-sm sm:text-[15px] text-slate-600 mt-1 whitespace-pre-line leading-relaxed">
                          {row.note}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-5 font-extrabold text-xl sm:text-[22px] tabular-nums text-[#023051] bg-[#E8EFF5]/45 whitespace-pre-line">
                      {cleanEarlyBird}
                    </td>
                    {showStandardCol && (
                      <td className="py-4 px-5 font-bold text-lg sm:text-xl tabular-nums text-[#023051] whitespace-pre-line">
                        {(row.standard || "").replace(/\s*USD$/i, "")}
                      </td>
                    )}
                    {showLateCol && (
                      <td className="py-4 px-5 font-semibold text-lg sm:text-xl tabular-nums text-[#023051]/85 whitespace-pre-line">
                        {(row.late || "").replace(/\s*USD$/i, "")}
                      </td>
                    )}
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
                    ? "border-2 border-[#023051]"
                    : "border border-slate-200"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-base font-extrabold text-[#023051] whitespace-pre-line">
                      {row.category}
                    </span>
                    {highlighted && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E8EFF5] text-[#023051] border border-[#023051]/25 text-xs font-bold">
                        {row.popular ? "Author Rate" : "IEEE SMCS Member"}
                      </span>
                    )}
                  </div>
                  {row.note && (
                    <div className="text-sm text-slate-600 mt-1 whitespace-pre-line leading-relaxed">
                      {row.note}
                    </div>
                  )}
                </div>
                <div
                  className={`grid gap-2 text-center ${
                    mobilePriceColCount === 1
                      ? "grid-cols-1"
                      : mobilePriceColCount === 2
                        ? "grid-cols-2"
                        : "grid-cols-3"
                  }`}
                >
                  <div className="rounded-xl p-2.5 border bg-[#E8EFF5] border-[#023051]/30">
                    <div className="text-[11px] font-bold text-[#023051] whitespace-pre-line leading-tight">
                      {colEarlyBird || "Early Bird"}
                    </div>
                    <div className="text-base font-extrabold tabular-nums text-[#023051] mt-1">
                      {(row.earlyBird || "").replace(/\s*USD$/i, "")}
                    </div>
                  </div>
                  {showStandardCol && (
                    <div className="rounded-xl p-2.5 border bg-[#F8FAFC] border-slate-200/80">
                      <div className="text-[11px] font-semibold text-[#023051] whitespace-pre-line leading-tight">
                        {colStandard || "Regular"}
                      </div>
                      <div className="text-sm font-bold tabular-nums text-[#023051] mt-1">
                        {(row.standard || "").replace(/\s*USD$/i, "")}
                      </div>
                    </div>
                  )}
                  {showLateCol && (
                    <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-2.5">
                      <div className="text-[11px] font-semibold text-slate-600 whitespace-pre-line leading-tight">
                        {colLate || "Late"}
                      </div>
                      <div className="text-sm font-semibold tabular-nums text-[#023051]/80 mt-1">
                        {(row.late || "").replace(/\s*USD$/i, "")}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Editable Surcharges & Author Policy Summary Strip */}
        {showSurcharges && surchargeList.length > 0 && (
          <div
            className={`rounded-2xl bg-white border border-slate-200/90 shadow-2xs grid grid-cols-1 ${
              surchargeList.length === 1
                ? "md:grid-cols-1"
                : surchargeList.length === 2
                  ? "md:grid-cols-2"
                  : "md:grid-cols-3"
            } divide-y md:divide-y-0 md:divide-x divide-slate-200/80`}
          >
            {surchargeList.map((item, idx) => {
              const Icon =
                item.iconType === "utensils"
                  ? Utensils
                  : item.iconType === "award"
                    ? Award
                    : FileText;
              return (
                <div
                  key={idx}
                  {...subItemAttr(["surcharges", idx])}
                  className="px-5 py-4 flex items-start gap-3.5"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#023051] text-white shadow-2xs flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-base sm:text-[17px] font-extrabold text-[#023051] whitespace-pre-line leading-snug">
                      {item.label}
                    </div>
                    <div className="text-sm sm:text-[15px] font-medium text-slate-600 mt-1 whitespace-pre-line leading-relaxed">
                      {item.value}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ViewportReveal>
    </SectionContainer>
  );
}

export default RegistrationFeeTableBlock;
