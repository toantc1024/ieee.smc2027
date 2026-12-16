"use client";

import React, { useState } from "react";
import { MapPin, User } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import {
  subItemAttr,
  useActiveBuilderSubIndex,
} from "@/modules/website-builder/utils/sub-item-path";

export interface TimelineEvent {
  time: string;
  title: string;
  room: string;
  speakers?: string;
  track?: string;
}

export interface TimelineDay {
  dayNumber: number;
  dateStr: string;
  shortDate?: string;
  theme: string;
  events: TimelineEvent[];
}

export const DEFAULT_DAYS: TimelineDay[] = [
  {
    dayNumber: 1,
    dateStr: "Wednesday, Oct 6, 2027",
    theme: "Workshops, Tutorials & Welcome Reception",
    events: [
      {
        time: "08:30 – 12:00",
        title: "Morning Hands-On Tutorials & Workshops",
        room: "Grand Ballroom A/B",
        track: "Workshops",
      },
      {
        time: "12:00 – 13:30",
        title: "Buffet Lunch & Networking",
        room: "Saigon Foyer",
      },
      {
        time: "13:30 – 17:00",
        title: "Afternoon Specialized Technical Workshops",
        room: "Grand Ballroom C",
        track: "Workshops",
      },
      {
        time: "18:00 – 20:30",
        title: "Welcome Reception & Cultural Showcase",
        room: "Poolside Terrace",
        track: "Social",
      },
    ],
  },
  {
    dayNumber: 2,
    dateStr: "Thursday, Oct 7, 2027",
    theme: "Opening Ceremony & Plenary Keynotes",
    events: [
      {
        time: "09:00 – 10:15",
        title: "Official Opening Ceremony & Presidential Address",
        room: "Grand Opera Hall",
        track: "Plenary",
      },
      {
        time: "10:45 – 12:00",
        title: "Plenary Keynote I: Autonomous Human-AI Systems",
        room: "Grand Opera Hall",
        speakers: "Distinguished SMC Fellow",
        track: "Keynote",
      },
      {
        time: "13:30 – 17:30",
        title: "Parallel Oral Technical Sessions · Tracks A–F",
        room: "Session Rooms 1–6",
        track: "Technical",
      },
    ],
  },
  {
    dayNumber: 3,
    dateStr: "Friday, Oct 8, 2027",
    theme: "Flagship Keynotes & Industrial Symposia",
    events: [
      {
        time: "09:00 – 10:15",
        title: "Plenary Keynote II: Cybernetic Brain-Computer Interfaces",
        room: "Grand Opera Hall",
        track: "Keynote",
      },
      {
        time: "10:45 – 12:30",
        title: "Industry Forum: Sustainable Smart Manufacturing",
        room: "Ballroom B",
        track: "Industry",
      },
      {
        time: "14:00 – 17:30",
        title: "Parallel Technical Sessions & Interactive Poster Demos",
        room: "Session Rooms 1–6",
        track: "Technical",
      },
      {
        time: "19:00 – 22:00",
        title: "Gala Banquet & Best Paper Awards Ceremony",
        room: "Grand Opera Ballroom",
        track: "Social",
      },
    ],
  },
  {
    dayNumber: 4,
    dateStr: "Saturday, Oct 9, 2027",
    theme: "Advanced Tracks & Women in Engineering",
    events: [
      {
        time: "09:00 – 10:15",
        title: "Plenary Keynote III: Ethical Autonomous Cyber-Physical Systems",
        room: "Grand Opera Hall",
        track: "Keynote",
      },
      {
        time: "10:45 – 12:30",
        title: "IEEE Women in Engineering & Young Professionals Panel",
        room: "Ballroom A",
        track: "WiE / YP",
      },
      {
        time: "13:30 – 17:30",
        title: "Special Sessions on Human-Machine Symbiosis",
        room: "Session Rooms 1–6",
        track: "Technical",
      },
    ],
  },
  {
    dayNumber: 5,
    dateStr: "Sunday, Oct 10, 2027",
    theme: "Closing Plenary & Saigon Technical Excursion",
    events: [
      {
        time: "09:30 – 11:30",
        title: "Closing Ceremony & SMC 2028 Flag Passing",
        room: "Grand Opera Hall",
        track: "Closing",
      },
      {
        time: "13:00 – 18:00",
        title: "Ho Chi Minh City High-Tech Park & Cultural Tour",
        room: "Departure: Hotel Lobby",
        track: "Excursion",
      },
    ],
  },
];

export interface ScheduleTimelineProps {
  days?: TimelineDay[];
  title?: string;
  subtitle?: string;
  venueBadge?: string;
}

export function ScheduleTimelineSection({
  days = DEFAULT_DAYS,
  title = "Conference Schedule & Daily Timeline",
  subtitle = "October 6–10, 2027 • Five days of research presentations, plenary keynotes, workshops, and networking",
  venueBadge = "Sheraton Saigon Grand Opera Hotel",
}: ScheduleTimelineProps) {
  const safeDays = Array.isArray(days) ? days : DEFAULT_DAYS;
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const builderDayIdx = useActiveBuilderSubIndex("days", safeDays.length);
  const [lastBuilderIdx, setLastBuilderIdx] = useState<number | null>(null);

  if (builderDayIdx !== lastBuilderIdx) {
    setLastBuilderIdx(builderDayIdx);
    if (builderDayIdx !== null) {
      setSelectedDayIdx(builderDayIdx);
    }
  }

  const activeDayIndex =
    safeDays.length > 0
      ? Math.max(0, Math.min(selectedDayIdx, safeDays.length - 1))
      : 0;
  const activeDay = safeDays[activeDayIndex];

  return (
    <SectionContainer id="schedule" fullWidthBg="bg-[#F8FAFC]">
      <div className="px-4 sm:px-6 py-12 sm:py-16 w-full">
        <div className="space-y-2.5 max-w-2xl pb-8">
          <div className="w-8 h-[2px] bg-[#115eff]" />
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#115eff]">
            Program Overview
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.025em] text-[#003359] leading-[1.15]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {/* Swiss Day Selector Tabs */}
        <div className="flex flex-wrap gap-2 pb-6">
          {safeDays.map((day, index) => {
            const isSelected = activeDayIndex === index;
            const parsedDate =
              day.shortDate ||
              (day.dateStr
                ? day.dateStr.includes(",")
                  ? day.dateStr.split(",").slice(1, 2).join("").trim()
                  : day.dateStr
                : "");
            return (
              <button
                key={`${day.dayNumber}-${index}`}
                type="button"
                onClick={() => setSelectedDayIdx(index)}
                {...subItemAttr(["days", index])}
                className={`px-4 py-2 rounded-[4px] text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer border ${
                  isSelected
                    ? "bg-[#115eff] text-white border-[#115eff]"
                    : "bg-white text-[#003359] border-slate-200/90 hover:bg-[#115eff] hover:text-white hover:border-[#115eff]"
                }`}
              >
                <span>Day {day.dayNumber ?? index + 1}</span>
                {parsedDate && (
                  <span
                    className={`font-mono tabular-nums text-xs ${
                      isSelected ? "text-sky-100" : "text-slate-400"
                    }`}
                  >
                    · {parsedDate}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {activeDay ? (
          <div className="border border-slate-200/90 rounded-[4px] overflow-hidden bg-white">
            {/* Active Day Header Ledger */}
            <div className="px-5 sm:px-6 py-4 bg-slate-50/90 border-b border-slate-200/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div>
                <span className="font-mono text-xs font-semibold text-[#115eff] tabular-nums">
                  {activeDay.dateStr}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#003359]">
                  {activeDay.theme}
                </h3>
              </div>
              {venueBadge && (
                <span className="font-mono text-xs text-slate-600 bg-white border border-slate-200/90 px-3 py-1 rounded-[3px]">
                  {venueBadge}
                </span>
              )}
            </div>

            {/* Events Timetable */}
            <div className="divide-y divide-slate-200/85">
              {(activeDay.events || []).length === 0 ? (
                <p className="p-6 text-sm text-slate-500">
                  No events scheduled for this day.
                </p>
              ) : (
                (activeDay.events || []).map((evt, idx) => (
                  <div
                    key={idx}
                    {...subItemAttr(["days", activeDayIndex, "events", idx])}
                    className="px-5 sm:px-6 py-4.5 hover:bg-[#F8FAFC] transition-colors grid grid-cols-1 md:grid-cols-12 items-start md:items-center gap-3"
                  >
                    <div className="md:col-span-3 font-mono tabular-nums text-xs sm:text-[13px] font-semibold text-[#115eff]">
                      {evt.time}
                    </div>
                    <div className="md:col-span-6 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm sm:text-base font-bold text-[#003359]">
                          {evt.title}
                        </h4>
                        {evt.track && (
                          <span className="font-mono text-[11px] font-medium text-slate-600 bg-slate-100 border border-slate-200/80 px-2 py-0.5 rounded-[3px]">
                            {evt.track}
                          </span>
                        )}
                      </div>
                      {evt.speakers && (
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <User className="w-3.5 h-3.5" />
                          <span>{evt.speakers}</span>
                        </div>
                      )}
                    </div>
                    <div className="md:col-span-3 flex items-center md:justify-end gap-1.5 font-mono text-xs text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{evt.room}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <p className="py-8 text-sm text-slate-500">
            No schedule days added yet.
          </p>
        )}
      </div>
    </SectionContainer>
  );
}
