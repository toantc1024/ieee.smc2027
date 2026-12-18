"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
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
  title = "Paper Submission Deadline",
  deadlineText = "April 08, 2027",
  iconImage = "/assets/3d/calendar-dates-3d.png",
  calendarEventTitle = "IEEE SMC 2027 Paper Submission Deadline",
  calendarDates = "20270409T115959Z/20270409T115959Z",
  calendarLocation = "Sheraton Saigon Grand Opera Hotel, Ho Chi Minh City, Vietnam",
  primaryButtonLabel = "Author Guidelines",
  primaryButtonUrl = "#cfp",
  secondaryButtonLabel = "CFP PDF",
  cfpPdfUrl = CONFERENCE_INFO.cfpPdfUrl,
  showCalendarActions = true,
}: SubmissionCountdownProps) {
  const pathname = usePathname();
  const [copiedDeadline, setCopiedDeadline] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);
  const [countdown, setCountdown] = useState<CountdownParts | null>(null);

  useEffect(() => {
    const update = () => setCountdown(computeCountdownParts(deadlineText));
    update();
    const intervalId = window.setInterval(update, 1000);
    return () => window.clearInterval(intervalId);
  }, [deadlineText]);

  const cleanTitle = title.replace(/:$/, "");
  const resolvedIcon = iconImage?.trim() || "/assets/3d/calendar-dates-3d.png";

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

  const resolvedPdfUrl = (cfpPdfUrl ?? "").trim() || "/CFP - IEEE SMC 2027.pdf";
  const onSubmissionsPage = pathname === "/submissions";

  const resolvedPrimaryUrl =
    onSubmissionsPage &&
    (primaryButtonUrl === "/submissions" || !primaryButtonUrl)
      ? "#cfp"
      : primaryButtonUrl === "/#cfp"
        ? "#cfp"
        : primaryButtonUrl || "#cfp";

  const cleanSecondaryLabel = (secondaryButtonLabel || "CFP PDF").replace(
    /\s*\(PDF\)/i,
    " PDF"
  );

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
            {/* Left: 3D Calendar Visual Accent + Milestone Date & Calendar Export */}
            <div className="flex items-center gap-4 sm:gap-5 min-w-0">
              {resolvedIcon && !iconFailed ? (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/90 border border-[#0066FF]/15 shadow-2xs p-1.5 shrink-0 flex items-center justify-center">
                  <Image
                    src={resolvedIcon}
                    alt="Submission Deadline Calendar"
                    width={80}
                    height={80}
                    unoptimized={
                      resolvedIcon.startsWith("/api/") ||
                      resolvedIcon.startsWith("http")
                    }
                    onError={() => setIconFailed(true)}
                    className="w-full h-full object-contain drop-shadow-xs"
                  />
                </div>
              ) : (
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#0066FF] text-white shadow-sm shrink-0 flex items-center justify-center">
                  <CalendarClock className="w-7 h-7" />
                </div>
              )}

              <div className="min-w-0 space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#0066FF]">
                  {cleanTitle}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-none">
                    {deadlineText}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-[#0066FF]/10 border border-[#0066FF]/20 text-[#0066FF] text-[11px] font-mono font-bold leading-none">
                    23:59 AoE
                  </span>
                </div>

                {showCalendarActions && (
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={handleDownloadIcs}
                      className="inline-flex items-center gap-1 px-2.5 h-7 rounded-lg bg-white hover:bg-[#EBF3FF] border border-[#0066FF]/20 text-xs font-semibold text-[#0066FF] transition-colors cursor-pointer"
                      title="Download .ics Calendar Event"
                    >
                      <CalendarPlus className="w-3.5 h-3.5 text-[#0066FF]" />
                      <span>Save .ics</span>
                    </button>

                    <a
                      href={googleCalendarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 h-7 rounded-lg bg-white hover:bg-[#EBF3FF] border border-[#0066FF]/20 text-xs font-semibold text-slate-700 hover:text-[#0066FF] transition-colors"
                      title="Add to Google Calendar"
                    >
                      <GoogleCalendarIcon className="w-3.5 h-3.5" />
                      <span>Google Calendar</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyDeadline}
                      className="inline-flex items-center gap-1 px-2.5 h-7 rounded-lg bg-white hover:bg-[#EBF3FF] border border-[#0066FF]/20 text-xs font-semibold text-slate-600 hover:text-[#0066FF] transition-colors cursor-pointer"
                      title="Copy deadline"
                    >
                      {copiedDeadline ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700 font-bold">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#0066FF]" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Center: Vibrant Active-Blue (#0066FF) Tabular Countdown Tiles */}
            <div aria-live="off" className="flex items-center gap-1.5 sm:gap-2">
              {countdown?.expired ? (
                <span className="px-3.5 py-2 rounded-xl bg-white border border-[#0066FF]/25 text-[#0066FF] text-xs font-mono font-bold shadow-2xs">
                  Submission Window Closed
                </span>
              ) : (
                units.map((unit, idx) => (
                  <React.Fragment key={unit.label}>
                    <div className="min-w-[58px] sm:min-w-[66px] rounded-xl bg-white border border-[#0066FF]/20 px-2.5 py-2 text-center shadow-2xs">
                      <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-[#0066FF] leading-none">
                        {unit.value}
                      </div>
                      <div className="mt-1 text-[10px] font-bold font-mono tracking-wider text-slate-500 leading-none">
                        {unit.label}
                      </div>
                    </div>
                    {idx < units.length - 1 && (
                      <span className="text-[#0066FF]/45 font-mono font-bold text-sm select-none">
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
                    className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold shadow-sm shadow-[#0066FF]/25 transition-colors whitespace-nowrap"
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
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-white hover:bg-[#0066FF] text-[#0066FF] hover:text-white border border-[#0066FF]/30 text-xs sm:text-sm font-bold shadow-2xs transition-colors whitespace-nowrap"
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
