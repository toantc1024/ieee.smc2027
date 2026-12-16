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
  const hasCustomIcon = Boolean(resolvedIcon && resolvedIcon !== DEFAULT_CALENDAR_3D);
  const resolvedPdfUrl = (cfpPdfUrl ?? "").trim();

  return (
    <SectionContainer id="submission-countdown" fullWidthBg="bg-[#F8FAFC]">
      <div className="px-4 sm:px-6 py-6 sm:py-7">
        <div className="w-full flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          {/* Left: Swiss Typographic Deadline Lockup */}
          <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0 flex-1">
            <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-[4px] border border-slate-200/90 bg-white flex items-center justify-center text-[#115eff]">
              {hasCustomIcon ? (
                <Image
                  src={resolvedIcon}
                  alt="Deadline Calendar"
                  width={36}
                  height={36}
                  unoptimized={resolvedIcon.startsWith("/api/") || resolvedIcon.startsWith("http")}
                  className="w-8 h-8 object-contain"
                />
              ) : (
                <CalendarClock className="w-5 h-5" />
              )}
            </div>

            <div className="space-y-1.5 text-left min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="text-sm sm:text-[15px] font-semibold text-slate-600 tracking-tight">
                  {title}
                </h2>
                <span className="font-mono tabular-nums text-xl sm:text-2xl lg:text-[26px] font-bold text-[#003359] tracking-[-0.02em]">
                  {deadlineText}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[3px] bg-blue-50 border border-blue-200/80 font-mono text-[11px] font-semibold text-[#115eff]">
                  23:59 AoE
                </span>
              </div>

              {showCalendarActions && (
                <div className="flex flex-wrap items-center justify-start gap-3 text-xs sm:text-[13px] text-slate-600">
                  <a
                    href={googleCalendarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#003359] hover:text-[#115eff] transition-colors"
                  >
                    <GoogleCalendarIcon className="w-3.5 h-3.5" />
                    <span>Add to Google Calendar</span>
                  </a>
                  <span className="h-3 w-px bg-slate-300" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={handleCopyDeadline}
                    className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-[#115eff] transition-colors cursor-pointer"
                  >
                    {copiedDeadline ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700 font-semibold">Copied</span>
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

          {/* Right: Crisp Swiss Action Pair */}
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
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 bg-white hover:bg-[#115eff] text-[#003359] hover:text-white border border-slate-300 hover:border-[#115eff] font-semibold text-sm rounded-[4px] transition-colors whitespace-nowrap"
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
