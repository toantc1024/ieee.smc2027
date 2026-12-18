"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  CalendarPlus,
  FileDown,
  Clock,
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
  BorderBeam,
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

function shortenVerboseDateTitle(raw: string): string {
  const s = (raw || "").trim();
  if (/Submission of Proposals for Special Sessions/i.test(s))
    return "Special Session, Tutorial & Workshop Proposals";
  if (/Special Sessions.*Acceptance Notification/i.test(s))
    return "Special Session & Workshop Acceptance Notice";
  if (/Paper Submission for Workshops, Regular/i.test(s))
    return "Full Paper Submission — Regular, Special & Workshops";
  if (/Notification of Papers Acceptance/i.test(s))
    return "Paper Acceptance Notification";
  if (/Early Bird/i.test(s)) return "Early Bird Registration Deadline";
  if (/Camera-Ready/i.test(s)) return "Final Camera-Ready Paper Submission";
  if (/Late.*Author/i.test(s) && !/Non-Author/i.test(s))
    return "Author Late Registration Deadline";
  if (/Non-Author/i.test(s)) return "Non-Author Late Registration Deadline";
  return s;
}

function toCalendarEvent(item: ImportantDateItem): CalendarMilestoneEvent {
  const effectiveDate =
    item.extendedDeadline || item.date || item.originalDeadline || "";
  return {
    title: `IEEE SMC 2027: ${shortenVerboseDateTitle(item.title)}`,
    dateText: effectiveDate,
    description: `${shortenVerboseDateTitle(item.title)} — ${effectiveDate} 23:59 AoE. IEEE SMC 2027, Ho Chi Minh City, Vietnam.`,
    location: `${CONFERENCE_INFO.venue}, ${CONFERENCE_INFO.address}`,
    url: CONFERENCE_INFO.website,
  };
}

function computeDaysUntil(dateStr?: string): number | null {
  if (!dateStr) return null;
  const parsed = parseDateRangeToYmd(dateStr);
  if (!parsed) return null;
  const y = Number(parsed.startYmd.slice(0, 4));
  const m = Number(parsed.startYmd.slice(4, 6));
  const d = Number(parsed.startYmd.slice(6, 8));
  const targetUtc = Date.UTC(y, m - 1, d + 1, 11, 59, 59);
  const diff = Math.ceil((targetUtc - Date.now()) / (1000 * 60 * 60 * 24));
  return diff;
}

export function ImportantDates({
  title = "Important Dates & CFP Deadlines",
  subtitle = "All submission deadlines close at 23:59 Anywhere on Earth.",
  timezoneNotice = "All deadlines close at 23:59 Anywhere on Earth.",
  dates = OFFICIAL_2027_DATES,
}: ImportantDatesProps) {
  const safeDates =
    Array.isArray(dates) && dates.length > 0 ? dates : OFFICIAL_2027_DATES;
  const [daysMap, setDaysMap] = useState<Record<number, number | null>>({});

  useEffect(() => {
    const next: Record<number, number | null> = {};
    safeDates.forEach((d, idx) => {
      next[idx] = computeDaysUntil(
        d.extendedDeadline || d.date || d.originalDeadline
      );
    });
    setDaysMap(next);
  }, [safeDates]);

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
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {subtitle || timezoneNotice}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadAllIcs}
              className="inline-flex items-center gap-1.5 h-9.5 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5 text-[#00629B]" />
              <span>Add All to Calendar</span>
            </button>

            <a
              href={CONFERENCE_INFO.cfpPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-9.5 px-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold shadow-2xs transition-colors"
            >
              <FileDown className="w-3.5 h-3.5 text-[#00629B]" />
              <span>CFP PDF</span>
            </a>
          </div>
        </div>

        {/* 1-Second Dual Deadline Spotlight (Proposals Feb 15 + Full Papers Apr 08) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card 1: Proposals Deadline */}
          <div className="rounded-2xl bg-amber-50/70 border border-amber-200/90 p-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                <Clock className="w-3.5 h-3.5" />
                <span>Next Proposal Deadline</span>
              </span>
              <div className="text-xl sm:text-2xl font-extrabold font-mono text-slate-900">
                February 15, 2027
              </div>
              <div className="text-xs font-medium text-slate-700">
                Special Sessions, Tutorials &amp; Workshops
              </div>
            </div>
            <Link
              href="/program#workshops"
              className="inline-flex items-center gap-1 h-9 px-3.5 rounded-xl bg-white hover:bg-amber-100/60 border border-amber-300 text-amber-900 text-xs font-bold shrink-0 transition-colors"
            >
              <span>Details</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 2: Main Paper Submission Deadline */}
          <div className="relative rounded-2xl bg-[#115eff] text-white p-5 flex items-center justify-between gap-4 overflow-hidden shadow-lg shadow-[#115eff]/20">
            <BorderBeam size={80} duration={8} colorFrom="#93c5fd" colorTo="#ffffff" />
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-100">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                <span>Primary CFP Paper Deadline</span>
              </span>
              <div className="text-xl sm:text-2xl font-extrabold font-mono text-white">
                April 08, 2027
              </div>
              <div className="text-xs font-medium text-blue-100">
                Full Papers • Regular, Special &amp; Workshops
              </div>
            </div>
            <Link
              href="/submissions"
              className="inline-flex items-center gap-1 h-9.5 px-4 rounded-xl bg-white hover:bg-blue-50 text-[#115eff] text-xs font-bold shrink-0 shadow-xs transition-colors"
            >
              <span>CFP Apply</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#115eff]" />
            </Link>
          </div>
        </div>

        {/* CFP PDF Page 2 Visual Milestone Grid (Date-First Typography, Zero Clutter) */}
        <div className="relative rounded-2xl bg-slate-50/80 border border-slate-200/90 p-5 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {safeDates.map((item, idx) => {
              const displayDate =
                item.extendedDeadline || item.date || item.originalDeadline || "";
              const hasExtension = Boolean(
                item.extendedDeadline &&
                  item.originalDeadline &&
                  item.extendedDeadline !== item.originalDeadline
              );
              const cleanTitle = shortenVerboseDateTitle(item.title);
              const daysLeft = daysMap[idx];
              const isPast = typeof daysLeft === "number" && daysLeft < 0;
              const isPrimaryPaper = /April 08/i.test(displayDate);
              const isReg = /Registration/i.test(cleanTitle);
              const targetHref = isReg ? "/registration" : "/submissions";

              return (
                <motion.div
                  key={item.id || idx}
                  {...subItemAttr(["dates", idx])}
                  whileHover={{ y: -2 }}
                  transition={SPRING_LIFT}
                  className={cn(
                    "group relative rounded-xl p-4 border bg-white transition-all flex flex-col justify-between gap-2.5",
                    isPrimaryPaper
                      ? "border-[#115eff] bg-blue-50/40 ring-2 ring-[#115eff]/15 shadow-xs"
                      : "border-slate-200/90 hover:border-[#115eff]/40 shadow-2xs",
                    isPast && "opacity-60"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10.5px] font-mono font-bold text-slate-400">
                        0{idx + 1}
                      </span>
                      <div className="text-sm sm:text-base font-extrabold font-mono text-slate-900 tracking-tight">
                        {hasExtension && (
                          <span className="line-through text-slate-400 text-xs mr-1.5 font-normal">
                            {item.originalDeadline}
                          </span>
                        )}
                        <span className={isPrimaryPaper ? "text-[#115eff]" : ""}>
                          {displayDate}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        downloadIcsFile(
                          [toCalendarEvent(item)],
                          `ieee-smc-2027-${item.id || idx}.ics`
                        )
                      }
                      title={`Save ${cleanTitle} to calendar`}
                      aria-label={`Save ${cleanTitle} to calendar`}
                      className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-[#115eff] text-slate-500 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-end justify-between gap-2">
                    <Link
                      href={targetHref}
                      className="text-xs sm:text-[13px] font-semibold text-slate-700 group-hover:text-[#115eff] leading-snug transition-colors"
                    >
                      {cleanTitle}
                    </Link>
                    {typeof daysLeft === "number" && daysLeft >= 0 && (
                      <span className="text-[10.5px] font-mono font-semibold text-slate-400 shrink-0">
                        {daysLeft}d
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
