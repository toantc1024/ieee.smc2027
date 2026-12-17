"use client";

import React from "react";
import { ArrowUpRight, Clock } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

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

export function ImportantDates({
  title = "Important Dates",
  subtitle = "Key conference deadlines and milestone schedule for IEEE SMC 2027",
  viewDetailsUrl = "/submissions",
  colMilestoneLabel = "Milestone",
  colDeadlineLabel = "Date / Deadline",
  timezoneNotice = "All submission deadlines close at 23:59 Anywhere on Earth.",
  ctaLabel = "Submission Guidelines",
  dates = OFFICIAL_2027_DATES,
}: ImportantDatesProps) {
  const safeDates = Array.isArray(dates) ? dates : [];

  return (
    <SectionContainer id="dates" fullWidthBg="bg-white">
      <div className="px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.025em] leading-[1.15] text-slate-900">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          <div className="inline-flex items-center gap-2 text-xs sm:text-[13px] font-medium text-slate-600">
            <Clock className="w-4 h-4 text-[#115eff] shrink-0" />
            <span>{timezoneNotice}</span>
          </div>
        </div>

        <div className="w-full bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="hidden sm:grid sm:grid-cols-12 gap-4 px-5 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-[0.05em]">
            <div className="sm:col-span-8">{colMilestoneLabel}</div>
            <div className="sm:col-span-4">{colDeadlineLabel}</div>
          </div>

          {safeDates.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No milestones added yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-200/80">
              {safeDates.map((item, idx) => {
                const isKey = Boolean(item.highlight);
                const hasExtension = Boolean(
                  item.extendedDeadline ||
                    (item.originalDeadline &&
                      item.date &&
                      item.originalDeadline !== item.date)
                );

                return (
                  <div
                    key={item.id || idx}
                    {...subItemAttr(["dates", idx])}
                    className={`px-4 sm:px-6 py-4 transition-colors bg-white hover:bg-slate-50/80 ${
                      isKey ? "border-l-[3px] border-l-[#115eff]" : ""
                    }`}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 items-start sm:items-center gap-1.5 sm:gap-4">
                      <div className="sm:col-span-8 space-y-0.5">
                        {item.category && (
                          <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-500">
                            {item.category}
                          </div>
                        )}
                        <a
                          href={viewDetailsUrl || "/submissions"}
                          className={`block text-[15px] sm:text-base leading-snug transition-colors hover:text-[#115eff] ${
                            isKey
                              ? "font-bold text-slate-900"
                              : "font-medium text-slate-800"
                          }`}
                        >
                          {item.title}
                        </a>
                      </div>

                      <div className="sm:col-span-4 flex flex-wrap items-center justify-between sm:justify-start gap-2.5">
                        {hasExtension ? (
                          <div className="flex flex-wrap items-baseline gap-2 tabular-nums">
                            {item.originalDeadline && (
                              <span className="line-through text-xs text-slate-400">
                                {item.originalDeadline}
                              </span>
                            )}
                            <span
                              className={`text-sm sm:text-[15px] font-bold ${
                                isKey ? "text-[#115eff]" : "text-slate-900"
                              }`}
                            >
                              {item.extendedDeadline || item.date}
                            </span>
                          </div>
                        ) : (
                          <span
                            className={`tabular-nums text-sm sm:text-[15px] ${
                              isKey
                                ? "font-bold text-[#115eff]"
                                : "font-semibold text-slate-900"
                            }`}
                          >
                            {item.date || item.originalDeadline}
                          </span>
                        )}

                        {item.status && item.status !== "Upcoming" && (
                          <span
                            className={`text-[11px] font-bold uppercase tracking-[0.03em] px-2 py-0.5 rounded-md ${
                              isKey
                                ? "bg-blue-50 text-[#115eff] border border-blue-200"
                                : "bg-slate-100 text-slate-700 border border-slate-200"
                            }`}
                          >
                            {item.status}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {ctaLabel && (
            <div className="px-4 sm:px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <span className="text-xs sm:text-[13px] text-slate-600 font-medium">
                {timezoneNotice}
              </span>
              <a
                href={viewDetailsUrl || "/submissions"}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 bg-[#115eff] hover:bg-[#0b4be0] text-white text-sm font-semibold rounded-lg transition-colors w-full sm:w-auto"
              >
                <span>{ctaLabel}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    </SectionContainer>
  );
}

export default ImportantDates;
