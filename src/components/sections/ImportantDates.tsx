"use client";

import React from "react";
import {
  ArrowUpRight,
  Clock,
  CalendarPlus,
  FileDown,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { GoogleCalendarIcon } from "@/components/common/ProviderIcons";
import { CONFERENCE_INFO } from "@/data/conference";
import {
  buildGoogleCalendarUrl,
  downloadIcsFile,
  type CalendarMilestoneEvent,
} from "@/lib/calendar-export";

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
    title: "Submission of Proposals for Special Sessions, Tutorials and Workshops",
    date: "February 15, 2027",
    category: "Proposals",
  },
  {
    id: "ss-notification",
    title: "Special Sessions, Tutorials and Workshops Acceptance Notification",
    date: "March 04, 2027",
    category: "Notification",
  },
  {
    id: "paper-submission",
    title: "Paper Submission for Workshops, Regular and Special Sessions",
    date: "April 08, 2027",
    category: "Paper Submission",
    highlight: true,
    status: "Key Deadline",
  },
  {
    id: "paper-acceptance",
    title: "Notification of Papers Acceptance for Workshops, Regular and Special Sessions",
    date: "May 30, 2027",
    category: "Notification",
    highlight: true,
  },
  {
    id: "early-bird",
    title: "Deadline for Early Bird Registrations",
    date: "July 05, 2027",
    category: "Registration",
  },
  {
    id: "camera-ready",
    title: "Final Paper Camera-Ready Submission of Regular, Special Sessions and Workshops",
    date: "July 15, 2027",
    category: "Final Submission",
    highlight: true,
  },
  {
    id: "late-reg-author",
    title: "Deadline for Late Author Registration",
    date: "August 05, 2027",
    category: "Registration",
  },
  {
    id: "late-reg-non-author",
    title: "Deadline for Late Non-Author Registration",
    date: "October 04, 2027",
    category: "Registration",
  },
  {
    id: "conference-dates",
    title: "IEEE SMC 2027 Conference Dates",
    date: "October 6–10, 2027",
    category: "Conference Event",
    highlight: true,
    status: "Conference",
  },
];

function toCalendarEvent(item: ImportantDateItem): CalendarMilestoneEvent {
  const effectiveDate = item.extendedDeadline || item.date || item.originalDeadline || "";
  return {
    title: `IEEE SMC 2027: ${item.title}`,
    dateText: effectiveDate,
    description: `${item.title} (${effectiveDate}, 23:59 AoE). IEEE SMC 2027 — Ho Chi Minh City, Vietnam.`,
    location: `${CONFERENCE_INFO.venue}, ${CONFERENCE_INFO.address}`,
    url: CONFERENCE_INFO.website,
  };
}

export function ImportantDates({
  title = "Important Dates",
  subtitle = "Official IEEE SMC 2027 submission, notification, and registration deadlines",
  viewDetailsUrl = "/submissions",
  colMilestoneLabel = "Milestone",
  colDeadlineLabel = "Date & Calendar",
  timezoneNotice = "All deadlines close at 23:59 Anywhere on Earth.",
  ctaLabel = "Submission Guidelines",
  dates = OFFICIAL_2027_DATES,
}: ImportantDatesProps) {
  const safeDates = Array.isArray(dates) ? dates : [];

  const handleDownloadAllIcs = () => {
    const allEvents = safeDates.map(toCalendarEvent);
    downloadIcsFile(allEvents, "ieee-smc-2027-important-dates.ics");
  };

  return (
    <SectionContainer id="dates" fullWidthBg="bg-white">
      <div className="py-7 sm:py-9">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pb-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] leading-tight text-[#004B87]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {/* Functional IEEE 2026 Toolbar: Download All .ics + Download CFP PDF */}
          <div className="flex flex-wrap items-center gap-2">
            {safeDates.length > 0 && (
              <button
                type="button"
                onClick={handleDownloadAllIcs}
                className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-md bg-[#00629B] hover:bg-[#004F7C] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                <span>Download All (.ics)</span>
              </button>
            )}
            <a
              href={CONFERENCE_INFO.cfpPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-md bg-[#F2F7FC] hover:bg-[#E2EFFA] border border-[#BFD5EA] text-[#004B87] text-xs font-semibold transition-colors"
            >
              <FileDown className="w-3.5 h-3.5 text-[#00629B]" />
              <span>CFP PDF</span>
            </a>
          </div>
        </div>

        <div className="w-full bg-white border border-[#D4E4F2] rounded-lg overflow-hidden">
          <div className="hidden sm:grid sm:grid-cols-12 gap-4 px-4 sm:px-5 py-2.5 bg-[#EBF4FB] border-b border-[#D4E4F2] text-[#004B87] text-[11px] font-bold uppercase tracking-wider">
            <div className="sm:col-span-7">{colMilestoneLabel}</div>
            <div className="sm:col-span-5 sm:text-right">{colDeadlineLabel}</div>
          </div>

          {safeDates.length === 0 ? (
            <div className="p-6 text-center text-sm text-[#52739C]">
              No milestones added yet.
            </div>
          ) : (
            <div className="divide-y divide-[#E6F0FA]">
              {safeDates.map((item, idx) => {
                const isKey = Boolean(item.highlight);
                const hasExtension = Boolean(
                  item.extendedDeadline ||
                    (item.originalDeadline &&
                      item.date &&
                      item.originalDeadline !== item.date)
                );
                const calEvent = toCalendarEvent(item);
                const gcalHref = buildGoogleCalendarUrl(calEvent);

                return (
                  <div
                    key={item.id || idx}
                    {...subItemAttr(["dates", idx])}
                    className={`px-4 sm:px-5 py-3 transition-colors hover:bg-[#F4F8FD] ${
                      isKey
                        ? "bg-[#F9FCFF] border-l-[3px] border-l-[#00629B]"
                        : "bg-white"
                    }`}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 items-start sm:items-center gap-2 sm:gap-4">
                      <div className="sm:col-span-7 flex flex-wrap items-center gap-2">
                        {item.category && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#EBF4FB] text-[#00629B] text-[10.5px] font-bold uppercase tracking-wide shrink-0">
                            {item.category}
                          </span>
                        )}
                        <a
                          href={viewDetailsUrl || "/submissions"}
                          className={`text-sm sm:text-[14.5px] leading-snug transition-colors hover:text-[#00629B] ${
                            isKey
                              ? "font-bold text-[#004B87]"
                              : "font-medium text-[#2A4D77]"
                          }`}
                        >
                          {item.title}
                        </a>
                      </div>

                      <div className="sm:col-span-5 flex flex-wrap items-center justify-between sm:justify-end gap-2">
                        <div className="flex items-center gap-2">
                          {hasExtension ? (
                            <div className="flex flex-wrap items-baseline gap-1.5 tabular-nums">
                              {item.originalDeadline && (
                                <span className="line-through text-xs text-[#7B99BD]">
                                  {item.originalDeadline}
                                </span>
                              )}
                              <span
                                className={`text-xs sm:text-sm font-bold ${
                                  isKey ? "text-[#00629B]" : "text-[#004B87]"
                                }`}
                              >
                                {item.extendedDeadline || item.date}
                              </span>
                            </div>
                          ) : (
                            <span
                              className={`tabular-nums text-xs sm:text-sm ${
                                isKey
                                  ? "font-bold text-[#00629B]"
                                  : "font-semibold text-[#004B87]"
                              }`}
                            >
                              {item.date || item.originalDeadline}
                            </span>
                          )}

                          {item.status && item.status !== "Upcoming" && (
                            <span className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-[#00629B] text-white">
                              {item.status}
                            </span>
                          )}
                        </div>

                        {/* Per-row Calendar Quick Actions */}
                        <div className="inline-flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              downloadIcsFile(
                                [calEvent],
                                `ieee-smc-2027-${item.id || idx}.ics`
                              )
                            }
                            title="Download .ics calendar event"
                            aria-label={`Download .ics for ${item.title}`}
                            className="inline-flex items-center gap-1 h-7 px-2 rounded border border-[#D4E4F2] bg-white hover:bg-[#EBF4FB] hover:border-[#00629B] text-[#00629B] text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            <CalendarPlus className="w-3 h-3" />
                            <span>.ics</span>
                          </button>
                          <a
                            href={gcalHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Add to Google Calendar"
                            aria-label={`Add ${item.title} to Google Calendar`}
                            className="inline-flex items-center justify-center w-7 h-7 rounded border border-[#D4E4F2] bg-white hover:bg-[#EBF4FB] hover:border-[#00629B] transition-colors"
                          >
                            <GoogleCalendarIcon className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="px-4 sm:px-5 py-3 bg-[#F4F8FD] border-t border-[#D4E4F2] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs text-[#3B5F8A] font-medium">
              <Clock className="w-3.5 h-3.5 text-[#00629B] shrink-0" />
              <span>{timezoneNotice}</span>
            </div>
            {ctaLabel && (
              <a
                href={viewDetailsUrl || "/submissions"}
                className="inline-flex items-center justify-center gap-1.5 h-8.5 px-4 bg-[#00629B] hover:bg-[#004F7C] text-white text-xs sm:text-sm font-semibold rounded-md transition-colors w-full sm:w-auto"
              >
                <span>{ctaLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}

export default ImportantDates;
