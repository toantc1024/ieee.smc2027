"use client";

import React, { useState } from "react";
import { MapPin, User, CalendarPlus } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import {
  subItemAttr,
  useActiveBuilderSubIndex,
} from "@/modules/website-builder/utils/sub-item-path";
import { downloadIcsFile } from "@/lib/calendar-export";
import { CONFERENCE_INFO } from "@/data/conference";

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

  const handleDownloadScheduleIcs = () => {
    const calEvents = safeDays.map((d, idx) => ({
      title: `IEEE SMC 2027 Day ${d.dayNumber ?? idx + 1}: ${d.theme}`,
      dateText: d.dateStr,
      description: (d.events || [])
        .map((e) => `${e.time} — ${e.title} (${e.room})`)
        .join("\n"),
      location: venueBadge || CONFERENCE_INFO.venue,
      url: CONFERENCE_INFO.website,
    }));
    downloadIcsFile(calEvents, "ieee-smc-2027-program-schedule.ics");
  };

  return (
    <SectionContainer id="schedule" fullWidthBg="bg-[#F4F8FD]">
      <div className="py-7 sm:py-9 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-5">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] text-[#004B87] leading-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {safeDays.length > 0 && (
            <button
              type="button"
              onClick={handleDownloadScheduleIcs}
              className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-md bg-[#00629B] hover:bg-[#004F7C] text-white text-xs font-semibold transition-colors cursor-pointer self-start md:self-auto shrink-0"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>Download Schedule (.ics)</span>
            </button>
          )}
        </div>

        {/* Day Selector Tabs */}
        <div className="flex flex-wrap gap-1.5 pb-4">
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
                className={`h-8.5 px-3 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer border ${
                  isSelected
                    ? "bg-[#00629B] text-white border-[#00629B]"
                    : "bg-white text-[#004B87] border-[#D4E4F2] hover:border-[#00629B] hover:text-[#00629B]"
                }`}
              >
                <span>Day {day.dayNumber ?? index + 1}</span>
                {parsedDate && (
                  <span
                    className={`tabular-nums text-[11px] ${
                      isSelected ? "text-sky-100" : "text-[#52739C]"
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
          <div className="border border-[#D4E4F2] rounded-lg overflow-hidden bg-white">
            {/* Active Day Header */}
            <div className="px-4 sm:px-5 py-3 bg-[#EBF4FB] border-b border-[#D4E4F2] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-[#00629B] tabular-nums">
                  {activeDay.dateStr}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-[#004B87]">
                  {activeDay.theme}
                </h3>
              </div>
              {venueBadge && (
                <span className="text-xs font-semibold text-[#004B87] bg-white border border-[#BFD5EA] px-2.5 py-1 rounded">
                  {venueBadge}
                </span>
              )}
            </div>

            {/* Events Timetable */}
            <div className="divide-y divide-[#E6F0FA]">
              {(activeDay.events || []).length === 0 ? (
                <p className="p-5 text-sm text-[#52739C]">
                  No events scheduled for this day.
                </p>
              ) : (
                (activeDay.events || []).map((evt, idx) => (
                  <div
                    key={idx}
                    {...subItemAttr(["days", activeDayIndex, "events", idx])}
                    className="px-4 sm:px-5 py-3 hover:bg-[#F4F8FD] transition-colors grid grid-cols-1 md:grid-cols-12 items-start md:items-center gap-2"
                  >
                    <div className="md:col-span-3 tabular-nums text-xs font-bold text-[#00629B]">
                      {evt.time}
                    </div>
                    <div className="md:col-span-6 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-xs sm:text-sm font-bold text-[#004B87]">
                          {evt.title}
                        </h4>
                        {evt.track && (
                          <span className="text-[10.5px] font-semibold text-[#00629B] bg-[#EBF4FB] border border-[#BFD5EA] px-1.5 py-0.5 rounded">
                            {evt.track}
                          </span>
                        )}
                      </div>
                      {evt.speakers && (
                        <div className="flex items-center gap-1.5 text-xs text-[#3B5F8A]">
                          <User className="w-3 h-3" />
                          <span>{evt.speakers}</span>
                        </div>
                      )}
                    </div>
                    <div className="md:col-span-3 flex items-center md:justify-end gap-1.5 text-xs text-[#3B5F8A]">
                      <MapPin className="w-3.5 h-3.5 text-[#00629B] shrink-0" />
                      <span>{evt.room}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <p className="py-6 text-sm text-[#52739C]">
            No schedule days added yet.
          </p>
        )}
      </div>
    </SectionContainer>
  );
}
