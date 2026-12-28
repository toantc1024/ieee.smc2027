"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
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
  const target = Date.UTC(y, m - 1, d + 1, 11, 59, 59);
  const now = Date.now();
  const diffMs = target - now;

  if (diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }

  const days = Math.max(0, Math.floor((target - now) / 86400000));
  const hours = Math.floor((diffMs % 86400000) / 3600000);
  const minutes = Math.floor((diffMs % 3600000) / 60000);
  const seconds = Math.floor((diffMs % 60000) / 1000);

  return { days, hours, minutes, seconds, expired: false };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function SubmissionCountdown({
  title = "Paper Submission Deadline",
  deadlineText = "April 08, 2027",
  iconImage,
  calendarEventTitle = "IEEE SMC 2027 Paper Submission Deadline",
  calendarDates = "20270408T000000Z/20270409T115959Z",
  calendarLocation = "Sheraton Saigon Grand Opera Hotel, Ho Chi Minh City, Vietnam",
  primaryButtonLabel = "Author Guidelines",
  primaryButtonUrl = "#cfp",
  secondaryButtonLabel = "CFP PDF",
  cfpPdfUrl = CONFERENCE_INFO.cfpPdfUrl,
  showCalendarActions = true,
}: SubmissionCountdownProps) {
  const [countdown, setCountdown] = useState<CountdownParts | null>(null);

  useEffect(() => {
    const update = () => setCountdown(computeCountdownParts(deadlineText));
    update();
    const intervalId = window.setInterval(update, 1000);
    return () => window.clearInterval(intervalId);
  }, [deadlineText]);

  const cleanTitle = title.replace(/:$/, "");

  const milestoneEvent = {
    title: calendarEventTitle,
    dateText: deadlineText,
    description: `Paper submission deadline for IEEE SMC 2027 in Ho Chi Minh City, Vietnam. Official website: ${CONFERENCE_INFO.website}`,
    location: calendarLocation,
    url: CONFERENCE_INFO.website,
  };

  const parsedDeadline = parseDateRangeToYmd(deadlineText);
  const computedAoeDates = parsedDeadline
    ? `${parsedDeadline.startYmd}T000000Z/${parsedDeadline.endExclusiveYmd}T115959Z`
    : "20270408T000000Z/20270409T115959Z";
  const isLegacyOrZeroSpanDates =
    !calendarDates ||
    calendarDates.includes("T165959Z") ||
    calendarDates === "20270409T115959Z/20270409T115959Z" ||
    !calendarDates.includes("/");
  const resolvedCalendarDates = isLegacyOrZeroSpanDates
    ? computedAoeDates
    : calendarDates;

  const googleCalendarUrl = resolvedCalendarDates
    ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
        calendarEventTitle
      )}&dates=${encodeURIComponent(resolvedCalendarDates)}&details=${encodeURIComponent(
        milestoneEvent.description
      )}&location=${encodeURIComponent(calendarLocation)}`
    : buildGoogleCalendarUrl(milestoneEvent);

  const handleDownloadIcs = () => {
    downloadIcsFile([milestoneEvent], "ieee-smc-2027-submission-deadline.ics");
  };

  const resolvedPdfUrl = (cfpPdfUrl ?? "").trim() || "/cfp-ieee-smc-2027.pdf";
  const resolvedPrimaryUrl = primaryButtonUrl || "#cfp";
  const cleanSecondaryLabel = secondaryButtonLabel ?? "CFP PDF";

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
      fullWidthBg="bg-white"
      borderColor="border-slate-200/80"
    >
      <div className="py-5 sm:py-6">
        <div className="relative overflow-hidden bg-gradient-to-br from-white via-[#F5F9FF] to-[#EBF3FF] border border-[#0066FF]/20 rounded-2xl shadow-sm px-5 py-5 sm:px-7 sm:py-6">
          <div className="corner-dot-br opacity-60" />

          <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
            {/* Left: Crisp Geometric Calendar Badge + Milestone Date & Calendar Export */}
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
              {iconImage && iconImage !== "/assets/3d/calendar-dates-3d.png" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={iconImage}
                  alt={cleanTitle}
                  className="size-12 rounded-xl object-contain bg-white border border-[#0066FF]/20 p-1.5 shrink-0"
                />
              ) : (
                <div className="size-12 rounded-xl bg-[#0066FF] text-white shadow-sm shadow-[#0066FF]/25 shrink-0 flex items-center justify-center">
                  <CalendarClock className="w-6 h-6" />
                </div>
              )}

              <div className="min-w-0 space-y-1.5">
                <div className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0066FF]">
                  {cleanTitle}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#004776] tracking-tight leading-none">
                    {deadlineText}
                  </h2>
                  <span className="px-2.5 py-1 rounded-full bg-[#0066FF]/10 border border-[#0066FF]/20 text-[#0066FF] text-xs sm:text-[13px] font-bold leading-none">
                    23:59 AoE
                  </span>
                </div>

                {showCalendarActions && (
                  <div className="flex flex-nowrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleDownloadIcs}
                      className="inline-flex items-center gap-1.5 px-3 h-8.5 rounded-lg bg-white hover:bg-[#EBF3FF] border border-[#0066FF]/20 text-[13px] sm:text-sm font-semibold text-[#0066FF] whitespace-nowrap transition-colors cursor-pointer"
                      title="Download .ics Calendar Event"
                    >
                      <CalendarPlus className="w-4 h-4 text-[#0066FF] shrink-0" />
                      <span>Save .ics</span>
                    </button>

                    <a
                      href={googleCalendarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 h-8.5 rounded-lg bg-white hover:bg-[#EBF3FF] border border-[#0066FF]/20 text-[13px] sm:text-sm font-semibold text-[#004776] hover:text-[#0066FF] whitespace-nowrap transition-colors"
                      title="Add to Google Calendar"
                    >
                      <GoogleCalendarIcon className="w-4 h-4 shrink-0" />
                      <span>Google Calendar</span>
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Center: Vibrant Active-Blue (#0066FF) Tabular Countdown Tiles */}
            <div aria-live="off" className="flex items-center gap-1.5 sm:gap-2">
              {countdown?.expired ? (
                <span className="px-4 py-2.5 rounded-xl bg-white border border-[#0066FF]/25 text-[#0066FF] text-sm font-bold shadow-2xs">
                  Submission Window Closed
                </span>
              ) : (
                units.map((unit, idx) => (
                  <React.Fragment key={unit.label}>
                    <div className="min-w-[66px] sm:min-w-[76px] rounded-xl bg-white border border-[#0066FF]/20 px-3 py-2.5 text-center shadow-2xs">
                      <div className="text-2xl sm:text-[28px] font-extrabold tabular-nums text-[#0066FF] leading-none">
                        {unit.value}
                      </div>
                      <div className="mt-1.5 text-xs font-bold tracking-wider text-slate-500 leading-none">
                        {unit.label}
                      </div>
                    </div>
                    {idx < units.length - 1 && (
                      <span className="text-[#0066FF]/45 font-bold text-base select-none">
                        :
                      </span>
                    )}
                  </React.Fragment>
                ))
              )}
            </div>

            {/* Right: Primary Active-Blue Author Guidelines CTA & CFP PDF */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {primaryButtonLabel && (
                <motion.div
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  transition={SPRING_LIFT}
                >
                  <Link
                    href={resolvedPrimaryUrl}
                    className="inline-flex items-center justify-center gap-1.5 h-11 px-5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm sm:text-[15px] font-bold shadow-sm shadow-[#0066FF]/25 transition-colors whitespace-nowrap"
                  >
                    <span>{primaryButtonLabel}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </motion.div>
              )}

              {cleanSecondaryLabel && resolvedPdfUrl && (
                <a
                  href={resolvedPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 h-11 px-4.5 rounded-xl bg-white hover:bg-[#0066FF] text-[#0066FF] hover:text-white border border-[#0066FF]/30 text-sm sm:text-[15px] font-bold shadow-2xs transition-colors whitespace-nowrap"
                >
                  <FileDown className="w-4 h-4" />
                  <span>{cleanSecondaryLabel}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}

export default SubmissionCountdown;
