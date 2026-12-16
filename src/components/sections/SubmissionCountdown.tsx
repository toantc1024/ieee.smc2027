"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Copy,
  Check,
  ArrowUpRight,
  FileDown,
  CalendarClock,
} from "lucide-react";
import { CONFERENCE_INFO } from "@/data/conference";
import { GoogleCalendarIcon } from "@/components/common/ProviderIcons";
import { SectionContainer } from "@/components/layout/SectionContainer";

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
  primaryButtonLabel = "Author Guidelines",
  primaryButtonUrl = "#cfp",
  secondaryButtonLabel = "CFP Brochure",
  cfpPdfUrl = CONFERENCE_INFO.cfpPdfUrl,
  showCalendarActions = true,
}: SubmissionCountdownProps) {
  const [copiedDeadline, setCopiedDeadline] = useState(false);

  const handleCopyDeadline = () => {
    navigator.clipboard.writeText(
      `IEEE SMC 2027 ${title} ${deadlineText} — ${calendarLocation}`
    );
    setCopiedDeadline(true);
    setTimeout(() => setCopiedDeadline(false), 2500);
  };

  const resolvedDates = calendarDates.includes("/")
    ? calendarDates
    : `${calendarDates}/${calendarDates}`;

  const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    calendarEventTitle
  )}&dates=${encodeURIComponent(resolvedDates)}&details=${encodeURIComponent(
    `Paper submission deadline for IEEE SMC 2027 in Ho Chi Minh City, Vietnam. Official website: ${CONFERENCE_INFO.website}`
  )}&location=${encodeURIComponent(calendarLocation)}`;

  const resolvedIcon = iconImage?.trim() || "";
  const hasCustomIcon = Boolean(
    resolvedIcon && resolvedIcon !== DEFAULT_CALENDAR_3D
  );
  const resolvedPdfUrl = (cfpPdfUrl ?? "").trim();

  return (
    <SectionContainer
      id="submission-countdown"
      fullWidthBg="bg-[#003359] text-white"
      borderColor="border-white/15"
    >
      <div className="px-4 sm:px-6 py-6 sm:py-7">
        <div className="w-full flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
            <div className="w-11 h-11 shrink-0 rounded-[4px] bg-[#115eff] text-white flex items-center justify-center">
              {hasCustomIcon ? (
                <Image
                  src={resolvedIcon}
                  alt="Deadline Calendar"
                  width={32}
                  height={32}
                  unoptimized={
                    resolvedIcon.startsWith("/api/") ||
                    resolvedIcon.startsWith("http")
                  }
                  className="w-7 h-7 object-contain"
                />
              ) : (
                <CalendarClock className="w-5 h-5" />
              )}
            </div>

            <div className="space-y-1 text-left min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="text-sm sm:text-[15px] font-medium text-slate-200">
                  {title}
                </h2>
                <span className="tabular-nums text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {deadlineText}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-[3px] bg-white/15 text-[11px] font-bold text-white">
                  23:59 AoE
                </span>
              </div>

              {showCalendarActions && (
                <div className="flex flex-wrap items-center justify-start gap-3 text-xs text-slate-300">
                  <a
                    href={googleCalendarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-sky-200 transition-colors"
                  >
                    <GoogleCalendarIcon className="w-3.5 h-3.5" />
                    <span>Add to Google Calendar</span>
                  </a>
                  <span className="h-3 w-px bg-white/25" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={handleCopyDeadline}
                    className="inline-flex items-center gap-1.5 font-medium text-slate-200 hover:text-white transition-colors cursor-pointer"
                  >
                    {copiedDeadline ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                        <span className="text-emerald-300 font-semibold">
                          Copied
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy deadline</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full sm:w-auto justify-start lg:justify-end">
            {primaryButtonLabel && (
              <a
                href={primaryButtonUrl || "#cfp"}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2.5 bg-[#115eff] hover:bg-[#0b4be0] text-white font-semibold text-sm rounded-[4px] transition-colors group whitespace-nowrap"
              >
                <span>{primaryButtonLabel}</span>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            )}

            {secondaryButtonLabel && resolvedPdfUrl && (
              <a
                href={resolvedPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 bg-white hover:bg-slate-100 text-[#003359] font-semibold text-sm rounded-[4px] transition-colors whitespace-nowrap"
              >
                <FileDown className="w-4 h-4" />
                <span>{secondaryButtonLabel}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}
