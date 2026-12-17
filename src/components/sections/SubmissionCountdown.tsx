"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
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

const DEFAULT_CALENDAR_3D = "/assets/3d/calendar-dates-3d.png";

export function SubmissionCountdown({
  title = "Paper Submission Deadline:",
  deadlineText = "April 08, 2027",
  iconImage = DEFAULT_CALENDAR_3D,
  calendarEventTitle = "IEEE SMC 2027 Paper Submission Deadline",
  calendarDates = "20270408T165959Z/20270408T165959Z",
  calendarLocation = "Sheraton Saigon Grand Opera Hotel, Ho Chi Minh City, Vietnam",
  primaryButtonLabel = "Submit Paper",
  primaryButtonUrl = "/submissions",
  secondaryButtonLabel = "Download CFP PDF",
  cfpPdfUrl = CONFERENCE_INFO.cfpPdfUrl,
  showCalendarActions = true,
}: SubmissionCountdownProps) {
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
    const timerId = window.setTimeout(compute, 0);
    const intervalId = window.setInterval(compute, 60_000);
    return () => {
      window.clearTimeout(timerId);
      window.clearInterval(intervalId);
    };
  }, [deadlineText]);

  const handleCopyDeadline = () => {
    navigator.clipboard.writeText(
      `IEEE SMC 2027 ${title} ${deadlineText} 23:59 AoE — ${calendarLocation}`
    );
    setCopiedDeadline(true);
    setTimeout(() => setCopiedDeadline(false), 2200);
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

  const resolvedIcon = iconImage?.trim() || "";
  const hasCustomIcon = Boolean(
    resolvedIcon && resolvedIcon !== DEFAULT_CALENDAR_3D
  );
  const resolvedPdfUrl = (cfpPdfUrl ?? "").trim();

  return (
    <SectionContainer
      id="submission-countdown"
      fullWidthBg="bg-[#F2F7FC]"
      borderColor="border-[#D4E4F2]"
    >
      <div className="py-4 sm:py-4.5">
        <div className="w-full flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
            <div className="w-10 h-10 shrink-0 rounded-md bg-[#00629B] text-white flex items-center justify-center">
              {hasCustomIcon ? (
                <Image
                  src={resolvedIcon}
                  alt="Deadline Calendar"
                  width={28}
                  height={28}
                  unoptimized={
                    resolvedIcon.startsWith("/api/") ||
                    resolvedIcon.startsWith("http")
                  }
                  className="w-6 h-6 object-contain"
                />
              ) : (
                <CalendarClock className="w-5 h-5" />
              )}
            </div>

            <div className="space-y-1 text-left min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <h2 className="text-xs sm:text-sm font-semibold text-[#2A4D77]">
                  {title}
                </h2>
                <span className="tabular-nums text-lg sm:text-xl font-bold text-[#004B87] tracking-tight">
                  {deadlineText}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#E2EFFA] text-[11px] font-bold text-[#00629B] border border-[#BFD5EA]">
                  23:59 AoE
                </span>
                {daysRemaining !== null && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#00629B] text-[11px] font-bold text-white tabular-nums">
                    {daysRemaining} days left
                  </span>
                )}
              </div>

              {showCalendarActions && (
                <div className="flex flex-wrap items-center justify-start gap-2.5 text-xs text-[#3B5F8A]">
                  <button
                    type="button"
                    onClick={handleDownloadIcs}
                    className="inline-flex items-center gap-1 font-semibold text-[#00629B] hover:text-[#004B87] transition-colors cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>Download .ics</span>
                  </button>
                  <span className="h-3 w-px bg-[#BFD5EA]" aria-hidden="true" />
                  <a
                    href={googleCalendarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#2A4D77] hover:text-[#00629B] transition-colors"
                  >
                    <GoogleCalendarIcon className="w-3.5 h-3.5" />
                    <span>Google Calendar</span>
                  </a>
                  <span className="h-3 w-px bg-[#BFD5EA]" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={handleCopyDeadline}
                    className="inline-flex items-center gap-1 font-medium text-[#3B5F8A] hover:text-[#00629B] transition-colors cursor-pointer"
                  >
                    {copiedDeadline ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#00629B]" />
                        <span className="text-[#00629B] font-semibold">
                          Copied
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto justify-start lg:justify-end">
            {primaryButtonLabel && (
              <a
                href={primaryButtonUrl || "/submissions"}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-4 bg-[#00629B] hover:bg-[#004F7C] text-white font-semibold text-xs sm:text-sm rounded-md transition-colors group whitespace-nowrap"
              >
                <span>{primaryButtonLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            )}

            {secondaryButtonLabel && resolvedPdfUrl && (
              <a
                href={resolvedPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 bg-white hover:bg-[#EBF4FB] text-[#004B87] border border-[#BFD5EA] hover:border-[#00629B] font-semibold text-xs sm:text-sm rounded-md transition-colors whitespace-nowrap"
              >
                <FileDown className="w-3.5 h-3.5 text-[#00629B]" />
                <span>{secondaryButtonLabel}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}
