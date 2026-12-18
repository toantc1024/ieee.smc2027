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
  Layers,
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

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function computeCountdownParts(deadlineText: string): CountdownParts | null {
  const parsed = parseDateRangeToYmd(deadlineText);
  if (!parsed) return null;
  const y = Number(parsed.startYmd.slice(0, 4));
  const m = Number(parsed.startYmd.slice(4, 6));
  const d = Number(parsed.startYmd.slice(6, 8));
  // 23:59:59 AoE (UTC-12) corresponds to next calendar day 11:59:59 UTC
  const targetUtc = Date.UTC(y, m - 1, d + 1, 11, 59, 59);
  const diffMs = targetUtc - Date.now();

  if (diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, expired: false };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function SubmissionCountdown({
  title = "Paper Deadline",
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
  const [countdown, setCountdown] = useState<CountdownParts | null>(null);

  useEffect(() => {
    const update = () => setCountdown(computeCountdownParts(deadlineText));
    update();
    const intervalId = window.setInterval(update, 1000);
    return () => window.clearInterval(intervalId);
  }, [deadlineText]);

  const cleanTitle = title.replace(/:$/, "");
  const compactLabel =
    cleanTitle === "Paper Submission Deadline" ? "Paper Deadline" : cleanTitle;

  const handleCopyDeadline = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard
        .writeText(`IEEE SMC 2027 — ${cleanTitle}: ${deadlineText} 23:59 AoE`)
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
  const safePrimaryUrl = onSubmissionsPage
    ? "#tracks"
    : primaryButtonUrl === "#cfp" || primaryButtonUrl === "/#cfp"
      ? "/submissions"
      : primaryButtonUrl || "/submissions";
  const safePrimaryLabel =
    onSubmissionsPage &&
    (primaryButtonLabel === "Submit Paper" ||
      primaryButtonLabel === "Author Guidelines")
      ? "69 CFP Topics"
      : primaryButtonLabel === "Author Guidelines"
        ? "Submit Paper"
        : primaryButtonLabel;

  const units = countdown
    ? [
        { value: String(countdown.days), label: "DAYS" },
        { value: pad2(countdown.hours), label: "HRS" },
        { value: pad2(countdown.minutes), label: "MIN" },
        { value: pad2(countdown.seconds), label: "SEC" },
      ]
    : [
        { value: "--", label: "DAYS" },
        { value: "--", label: "HRS" },
        { value: "--", label: "MIN" },
        { value: "--", label: "SEC" },
      ];

  return (
    <SectionContainer
      id="submission-countdown"
      fullWidthBg="bg-[#07192F]"
      borderColor="border-slate-800/90"
    >
      <div className="py-2.5 flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 text-white">
        {/* Left: Compact Milestone & Live AoE Timestamp */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#115EFF]/25 border border-[#115EFF]/45 text-[#60A5FA] shrink-0">
            <CalendarClock className="w-3.5 h-3.5" />
          </span>
          <span className="text-xs font-semibold text-slate-300">
            {compactLabel}:
          </span>
          <strong className="text-xs sm:text-sm font-extrabold text-white font-mono tracking-tight">
            {deadlineText}
          </strong>
          <span className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-sky-200 text-[10.5px] font-mono font-semibold leading-none">
            23:59 AoE
          </span>
        </div>

        {/* Center: Live Ticking DAYS : HRS : MIN : SEC Command Chips */}
        <div
          aria-live="off"
          className="flex items-center gap-1 sm:gap-1.5"
        >
          {countdown?.expired ? (
            <span className="px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs font-mono font-bold">
              Deadline Passed
            </span>
          ) : (
            units.map((unit, idx) => (
              <React.Fragment key={unit.label}>
                <div className="inline-flex items-baseline gap-1 px-2 py-1 rounded-md bg-white/[0.07] border border-white/12">
                  <span className="text-xs sm:text-[13px] font-extrabold font-mono tabular-nums text-white leading-none">
                    {unit.value}
                  </span>
                  <span className="text-[9.5px] font-bold font-mono tracking-wider text-[#60A5FA] leading-none">
                    {unit.label}
                  </span>
                </div>
                {idx < units.length - 1 && (
                  <span className="text-white/35 font-mono font-bold text-xs select-none">
                    :
                  </span>
                )}
              </React.Fragment>
            ))
          )}
        </div>

        {/* Right: 1-Click Calendar Tools & Non-Duplicating Jump Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {showCalendarActions && (
            <div className="inline-flex items-center rounded-lg border border-white/15 bg-white/[0.06] p-0.5">
              <button
                type="button"
                onClick={handleDownloadIcs}
                className="inline-flex items-center gap-1 px-2 h-7 rounded-md text-[11.5px] font-semibold text-slate-200 hover:bg-white/12 hover:text-white transition-colors cursor-pointer"
                title="Download .ics Calendar Event"
              >
                <CalendarPlus className="w-3.5 h-3.5 text-[#60A5FA]" />
                <span>.ics</span>
              </button>
              <a
                href={googleCalendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2 h-7 rounded-md text-[11.5px] font-semibold text-slate-200 hover:bg-white/12 hover:text-white transition-colors"
                title="Add to Google Calendar"
              >
                <GoogleCalendarIcon className="w-3.5 h-3.5" />
                <span>Google</span>
              </a>
              <button
                type="button"
                onClick={handleCopyDeadline}
                className="inline-flex items-center gap-1 px-2 h-7 rounded-md text-[11.5px] font-semibold text-slate-200 hover:bg-white/12 hover:text-white transition-colors cursor-pointer"
                title="Copy AoE deadline"
              >
                {copiedDeadline ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>
            </div>
          )}

          {/* Avoid duplicating CFP PDF button right above CallForPapers on /submissions */}
          {onSubmissionsPage ? (
            <Link
              href="#templates"
              className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-white/[0.08] hover:bg-white/15 border border-white/15 text-slate-100 text-xs font-semibold transition-colors"
            >
              <span>Templates</span>
            </Link>
          ) : (
            resolvedPdfUrl && (
              <a
                href={resolvedPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-white/[0.08] hover:bg-white/15 border border-white/15 text-slate-100 text-xs font-semibold transition-colors"
              >
                <FileDown className="w-3.5 h-3.5 text-[#60A5FA]" />
                <span>{secondaryButtonLabel}</span>
              </a>
            )
          )}

          <motion.div
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            transition={SPRING_LIFT}
          >
            <Link
              href={safePrimaryUrl}
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#115EFF] hover:bg-[#0B4BE0] text-white text-xs font-bold shadow-xs shadow-[#115EFF]/30 transition-colors"
            >
              {onSubmissionsPage && <Layers className="w-3.5 h-3.5" />}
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
