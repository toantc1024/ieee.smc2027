"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  Copy,
  Check,
  ArrowUpRight,
  FileDown,
  CalendarClock,
  CalendarPlus,
} from "lucide-react";
import { CONFERENCE_INFO } from "@/data/conference";
import { GoogleCalendarIcon } from "@/components/common/ProviderIcons";
import { SectionContainer } from "@/components/layout/SectionContainer";
import {
  buildGoogleCalendarUrl,
  downloadIcsFile,
  parseDateRangeToYmd,
} from "@/lib/calendar-export";
import { SPRING_LIFT } from "@/components/motion/motion-primitives";

export interface SubmissionCountdownProps {
  title?: string;
  deadlineText?: string;
  iconImage?: string;
  calendarEventTitle?: string;
  calendarDates?: string;
  calendarLocation?: string;
  primaryButtonLabel?: string;
  primaryButtonUrl?: string;
  secondaryButtonLabel?: string;
  cfpPdfUrl?: string;
  showCalendarActions?: boolean;
}

export function SubmissionCountdown({
  title = "Paper Submission Deadline",
  deadlineText = "April 08, 2027",
  calendarEventTitle = "IEEE SMC 2027 Paper Submission Deadline",
  calendarDates = "20270409T115959Z/20270409T115959Z",
  calendarLocation = "Sheraton Saigon Grand Opera Hotel, Ho Chi Minh City, Vietnam",
  primaryButtonLabel = "Submit Paper",
  primaryButtonUrl = "/submissions",
  secondaryButtonLabel = "CFP PDF",
  cfpPdfUrl = CONFERENCE_INFO.cfpPdfUrl,
  showCalendarActions = true,
}: SubmissionCountdownProps) {
  const pathname = usePathname();
  const [copiedDeadline, setCopiedDeadline] = useState(false);
  const [daysRemaining, setDaysRemaining] = useState<number | null>(null);

  useEffect(() => {
    const compute = () => {
      const parsed = parseDateRangeToYmd(deadlineText);
      if (!parsed) {
        setDaysRemaining(null);
        return;
      }
      const y = Number(parsed.startYmd.slice(0, 4));
      const m = Number(parsed.startYmd.slice(4, 6));
      const d = Number(parsed.startYmd.slice(6, 8));
      const targetUtc = Date.UTC(y, m - 1, d + 1, 11, 59, 59);
      const diffDays = Math.ceil((targetUtc - Date.now()) / (1000 * 60 * 60 * 24));
      setDaysRemaining(diffDays >= 0 ? diffDays : null);
    };
    compute();
    const intervalId = window.setInterval(compute, 60_000);
    return () => window.clearInterval(intervalId);
  }, [deadlineText]);

  const handleCopyDeadline = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard
        .writeText(`IEEE SMC 2027 — ${title}: ${deadlineText} 23:59 AoE`)
        .catch(() => {});
    }
    setCopiedDeadline(true);
    setTimeout(() => setCopiedDeadline(false), 2000);
  };

  const milestoneEvent = {
    title: calendarEventTitle,
    dateText: deadlineText,
    description: `Paper submission deadline for IEEE SMC 2027 in Ho Chi Minh City, Vietnam. Official website: ${CONFERENCE_INFO.website}`,
    location: calendarLocation,
    url: CONFERENCE_INFO.website,
  };

  const googleCalendarUrl = calendarDates
    ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
        calendarEventTitle
      )}&dates=${encodeURIComponent(
        calendarDates.includes("/")
          ? calendarDates
          : `${calendarDates}/${calendarDates}`
      )}&details=${encodeURIComponent(
        milestoneEvent.description
      )}&location=${encodeURIComponent(calendarLocation)}`
    : buildGoogleCalendarUrl(milestoneEvent);

  const handleDownloadIcs = () => {
    downloadIcsFile([milestoneEvent], "ieee-smc-2027-submission-deadline.ics");
  };

  const resolvedPdfUrl = (cfpPdfUrl ?? "").trim() || "/cfp-ieee-smc-2027.pdf";
  const onSubmissionsPage = pathname === "/submissions";
  const safePrimaryUrl =
    onSubmissionsPage
      ? "#tracks"
      : primaryButtonUrl === "#cfp" || primaryButtonUrl === "/#cfp"
        ? "/submissions"
        : primaryButtonUrl || "/submissions";
  const safePrimaryLabel =
    onSubmissionsPage &&
    (primaryButtonLabel === "Submit Paper" || primaryButtonLabel === "Author Guidelines")
      ? "Browse 69 CFP Topics"
      : primaryButtonLabel === "Author Guidelines"
        ? "Submit Paper"
        : primaryButtonLabel;

  return (
    <SectionContainer
      id="submission-countdown"
      fullWidthBg="bg-[#F8FAFC]"
      borderColor="border-slate-200/80"
    >
      <div className="py-3.5 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left: Milestone & Days Remaining */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#00629B]/10 text-[#00629B] flex items-center justify-center shrink-0">
            <CalendarClock className="w-4 h-4" />
          </div>
          <span className="text-xs sm:text-sm font-semibold text-slate-600">
            {title.replace(/:$/, "")}:
          </span>
          <strong className="text-sm sm:text-base font-extrabold text-slate-900 font-mono">
            {deadlineText}
          </strong>
          <span className="px-2 py-0.5 rounded-md bg-slate-200/70 text-slate-700 text-[11px] font-mono font-semibold">
            23:59 AoE
          </span>
          {daysRemaining !== null && (
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-mono font-bold">
              {daysRemaining} days left
            </span>
          )}
        </div>

        {/* Right: Quick Calendar & Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {showCalendarActions && (
            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
              <button
                type="button"
                onClick={handleDownloadIcs}
                className="inline-flex items-center gap-1 px-2.5 h-8 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                title="Save .ics to Calendar"
              >
                <CalendarPlus className="w-3.5 h-3.5 text-[#00629B]" />
                <span>.ics</span>
              </button>
              <a
                href={googleCalendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 h-8 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                title="Add to Google Calendar"
              >
                <GoogleCalendarIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Google</span>
              </a>
              <button
                type="button"
                onClick={handleCopyDeadline}
                className="inline-flex items-center gap-1 px-2.5 h-8 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                title="Copy deadline"
              >
                {copiedDeadline ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>
            </div>
          )}

          {resolvedPdfUrl && (
            <a
              href={resolvedPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold shadow-2xs transition-colors"
            >
              <FileDown className="w-3.5 h-3.5 text-[#00629B]" />
              <span>{secondaryButtonLabel}</span>
            </a>
          )}

          <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }} transition={SPRING_LIFT}>
            <Link
              href={safePrimaryUrl}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#00629B] hover:bg-[#004B87] text-white text-xs font-bold shadow-xs transition-colors"
            >
              <span>{safePrimaryLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>
        </div>
      </div>
    </SectionContainer>
  );
}

export default SubmissionCountdown;
