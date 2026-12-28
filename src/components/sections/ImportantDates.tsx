"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  CalendarPlus,
  FileDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { CONFERENCE_INFO } from "@/data/conference";
import {
  downloadIcsFile,
  parseDateRangeToYmd,
  type CalendarMilestoneEvent,
} from "@/lib/calendar-export";
import {
  ViewportReveal,
  SPRING_LIFT,
} from "@/components/motion/motion-primitives";

export interface ImportantDateItem {
  id: string;
  title: string;
  originalDeadline?: string;
  extendedDeadline?: string;
  date?: string;
  category?: string;
  status?: string;
  highlight?: boolean;
}

export interface ImportantDatesProps {
  title?: string;
  subtitle?: string;
  badge?: string;
  viewDetailsUrl?: string;
  colMilestoneLabel?: string;
  colDeadlineLabel?: string;
  timezoneNotice?: string;
  ctaLabel?: string;
  dates?: ImportantDateItem[];
  showCalendarExport?: boolean;
}

export const OFFICIAL_2027_DATES: ImportantDateItem[] = [
  {
    id: "proposals",
    title: "Special Session, Tutorial & Workshop Proposals",
    date: "February 15, 2027",
    category: "Proposals",
    highlight: true,
  },
  {
    id: "ss-notification",
    title: "Special Session & Workshop Acceptance Notice",
    date: "March 04, 2027",
    category: "Notification",
  },
  {
    id: "paper-submission",
    title: "Full Paper Submission — Regular, Special & Workshops",
    date: "April 08, 2027",
    category: "Paper Submission",
    highlight: true,
    status: "Primary Deadline",
  },
  {
    id: "paper-acceptance",
    title: "Paper Acceptance Notification",
    date: "May 30, 2027",
    category: "Notification",
  },
  {
    id: "early-bird",
    title: "Early Bird Registration Deadline",
    date: "July 05, 2027",
    category: "Registration",
  },
  {
    id: "camera-ready",
    title: "Final Camera-Ready Paper Submission",
    date: "July 15, 2027",
    category: "Camera-Ready",
    highlight: true,
  },
  {
    id: "late-reg-author",
    title: "Author Late Registration Deadline",
    date: "August 05, 2027",
    category: "Registration",
  },
  {
    id: "late-reg-non-author",
    title: "Non-Author Late Registration Deadline",
    date: "October 04, 2027",
    category: "Registration",
  },
  {
    id: "conference-dates",
    title: "IEEE SMC 2027 Conference in Ho Chi Minh City",
    date: "October 6–10, 2027",
    category: "Conference",
    highlight: true,
  },
];

function toCalendarEvent(item: ImportantDateItem): CalendarMilestoneEvent {
  const effectiveDate =
    item.extendedDeadline || item.date || item.originalDeadline || "";
  return {
    title: `IEEE SMC 2027: ${item.title}`,
    dateText: effectiveDate,
    description: `${item.title} — ${effectiveDate} 23:59 AoE. IEEE SMC 2027, Ho Chi Minh City, Vietnam.`,
    location: `${CONFERENCE_INFO.venue}, ${CONFERENCE_INFO.address}`,
    url: CONFERENCE_INFO.website,
  };
}

function computeDaysUntil(dateStr?: string, nowMs = Date.now()): number | null {
  if (!dateStr) return null;
  const parsed = parseDateRangeToYmd(dateStr);
  if (!parsed) return null;
  const y = Number(parsed.startYmd.slice(0, 4));
  const m = Number(parsed.startYmd.slice(4, 6));
  const d = Number(parsed.startYmd.slice(6, 8));
  // 23:59:59 AoE (UTC-12) corresponds to next calendar day 11:59:59 UTC
  const targetUtc = Date.UTC(y, m - 1, d + 1, 11, 59, 59);
  return Math.floor((targetUtc - nowMs) / 86_400_000);
}

export function ImportantDates({
  title = "Important Dates & CFP Deadlines",
  subtitle = "All submission deadlines close at 23:59 Anywhere on Earth.",
  timezoneNotice = "All deadlines close at 23:59 Anywhere on Earth.",
  ctaLabel,
  viewDetailsUrl,
  dates,
  showCalendarExport = false,
}: ImportantDatesProps) {
  const safeDates = Array.isArray(dates) ? dates : OFFICIAL_2027_DATES;
  const [daysMap, setDaysMap] = useState<Record<number, number | null>>({});

  useEffect(() => {
    const update = () => {
      const nowMs = Date.now();
      const next: Record<number, number | null> = {};
      safeDates.forEach((d, idx) => {
        next[idx] = computeDaysUntil(
          d.extendedDeadline || d.date || d.originalDeadline,
          nowMs
        );
      });
      setDaysMap(next);
    };
    update();
    const timerId = window.setInterval(update, 30_000);
    return () => window.clearInterval(timerId);
  }, [safeDates]);

  const nextDeadlineIdx = useMemo(() => {
    const keys = Object.keys(daysMap);
    if (keys.length === 0) return 0;
    for (let i = 0; i < safeDates.length; i++) {
      const d = daysMap[i];
      if (typeof d === "number" && d >= 0) {
        return i;
      }
    }
    return -1;
  }, [daysMap, safeDates.length]);

  const handleDownloadAllIcs = () => {
    downloadIcsFile(
      safeDates.map(toCalendarEvent),
      "ieee-smc-2027-important-dates.ics"
    );
  };

  return (
    <SectionContainer id="dates" fullWidthBg="bg-white">
      <ViewportReveal className="py-8 sm:py-11 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-2xl sm:text-[34px] font-extrabold tracking-tight text-[#023051]">
              {title}
            </h2>
            <p className="text-base sm:text-[17px] text-slate-600 leading-relaxed">
              {subtitle || timezoneNotice}
            </p>
            {subtitle &&
              timezoneNotice &&
              timezoneNotice.trim() !== subtitle.trim() && (
                <p className="text-sm text-[#023051] font-medium">
                  {timezoneNotice}
                </p>
              )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {showCalendarExport && (
              <button
                type="button"
                onClick={handleDownloadAllIcs}
                className="group inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white hover:bg-[#023051] border border-slate-200 hover:border-[#023051] text-[#023051] hover:text-white text-sm font-bold shadow-2xs transition-colors cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4 text-[#023051] group-hover:text-white transition-colors" />
                <span>Add All to Calendar</span>
              </button>
            )}

            <a
              href={CONFERENCE_INFO.cfpPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white hover:bg-[#F8FAFC] border border-slate-200 hover:border-[#023051]/40 text-[#023051] text-sm font-semibold shadow-2xs transition-colors"
            >
              <FileDown className="w-4 h-4 text-[#023051]" />
              <span>CFP PDF</span>
            </a>

            {ctaLabel && viewDetailsUrl && (
              <Link
                href={viewDetailsUrl}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white text-sm font-bold shadow-2xs transition-colors"
              >
                <span>{ctaLabel}</span>
              </Link>
            )}
          </div>
        </div>

        {/* Visual Milestone Grid with Status Badges, Countdown & 1-Click .ics Export */}
        <div className="relative rounded-2xl bg-[#F8FAFC] border border-slate-200/90 p-5 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {safeDates.map((item, idx) => {
              const displayDate =
                item.extendedDeadline || item.date || item.originalDeadline || "";
              const hasOriginalDiff = Boolean(
                item.originalDeadline &&
                  displayDate &&
                  item.originalDeadline !== displayDate
              );
              const cleanTitle = item.title;
              const daysLeft = daysMap[idx];
              const isPast = typeof daysLeft === "number" && daysLeft < 0;
              const isNextDeadline = idx === nextDeadlineIdx;
              const isPrimaryPaper = /April 08/i.test(displayDate);
              const isHighlightedActive =
                !isPast &&
                (Boolean(item.highlight) || isNextDeadline || isPrimaryPaper);
              const isReg = /Registration/i.test(cleanTitle);
              const targetHref = viewDetailsUrl || (isReg ? "/registration" : "/submissions");

              const statusLabel =
                item.status?.trim() ||
                (isPast
                  ? "Closed"
                  : isNextDeadline
                    ? "Next Deadline"
                    : isPrimaryPaper
                      ? "Primary Deadline"
                      : "Upcoming");

              return (
                <motion.div
                  key={item.id || idx}
                  {...subItemAttr(["dates", idx])}
                  whileHover={{ y: -2 }}
                  transition={SPRING_LIFT}
                  className={cn(
                    "group relative rounded-xl p-5 border bg-white transition-all flex flex-col justify-between gap-3.5",
                    isHighlightedActive
                      ? "border-[#023051] ring-2 ring-[#023051]/20 shadow-sm shadow-[#023051]/10"
                      : "border-slate-200/90 hover:border-[#023051]/45 shadow-2xs",
                    isPast && "opacity-60"
                  )}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs sm:text-[13px] font-bold tabular-nums text-[#023051]/60">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs sm:text-[13px] font-bold tracking-wide",
                            isHighlightedActive
                              ? "bg-[#023051] text-white"
                              : isPast
                                ? "bg-slate-100 text-slate-500"
                                : "bg-[#E8EFF5] text-[#023051] border border-[#023051]/20"
                          )}
                        >
                          {!isPast && (
                            <span
                              className={cn(
                                "w-1.5 h-1.5 rounded-full",
                                isHighlightedActive
                                  ? "bg-white animate-pulse"
                                  : "bg-[#023051]"
                              )}
                            />
                          )}
                          <span>{statusLabel}</span>
                        </span>
                        {item.category && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-xs font-semibold text-slate-600">
                            {item.category}
                          </span>
                        )}
                      </div>

                      {showCalendarExport && (
                        <button
                          type="button"
                          onClick={() =>
                            downloadIcsFile(
                              [toCalendarEvent(item)],
                              `ieee-smc-2027-${item.id || idx}.ics`
                            )
                          }
                          title={`Add ${cleanTitle} to calendar`}
                          aria-label={`Add ${cleanTitle} to calendar`}
                          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-white hover:bg-[#023051] border border-slate-200 hover:border-[#023051] text-[#023051] hover:text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                          <span>Calendar</span>
                        </button>
                      )}
                    </div>

                    <div className="text-lg sm:text-[21px] font-extrabold text-[#023051] tracking-tight leading-snug">
                      {hasOriginalDiff && (
                        <span className="line-through text-slate-400 text-sm mr-2 font-normal">
                          {item.originalDeadline}
                        </span>
                      )}
                      <span className={isHighlightedActive ? "text-[#023051]" : ""}>
                        {displayDate}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-2.5 pt-2.5 border-t border-slate-100">
                    <Link
                      href={targetHref}
                      className="text-[15px] sm:text-base font-semibold text-[#023051] group-hover:text-[#023051] leading-snug transition-colors"
                    >
                      {cleanTitle}
                    </Link>
                    {typeof daysLeft === "number" && daysLeft >= 0 && (
                      <span
                        className={cn(
                          "px-2.5 py-1 rounded-md text-xs sm:text-[13px] font-bold shrink-0 tabular-nums",
                          isHighlightedActive
                            ? "bg-[#E8EFF5] text-[#023051]"
                            : "bg-slate-100 text-slate-600"
                        )}
                      >
                        {daysLeft === 0 ? "Due today" : `${daysLeft}d left`}
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default ImportantDates;
