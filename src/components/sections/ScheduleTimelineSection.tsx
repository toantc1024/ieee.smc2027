"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";
import { MapPin, User, CalendarPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionContainer } from "@/components/layout/SectionContainer";
import {
  subItemAttr,
  useActiveBuilderSubIndex,
} from "@/modules/website-builder/utils/sub-item-path";
import { downloadIcsFile } from "@/lib/calendar-export";
import { CONFERENCE_INFO } from "@/data/conference";
import { SPRING_PILL, ViewportReveal } from "@/components/motion/motion-primitives";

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
    shortDate: "Oct 6",
    theme: "Workshops, Tutorials & Welcome Reception",
    events: [
      {
        time: "08:30 – 12:00",
        title: "Morning Hands-On Tutorials & Technical Workshops",
        room: "Grand Ballroom A/B",
        track: "Workshops",
      },
      {
        time: "12:00 – 13:30",
        title: "Networking Buffet Lunch",
        room: "Saigon Foyer",
        track: "Break",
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
    shortDate: "Oct 7",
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
        speakers: "Distinguished IEEE SMC Fellow",
        track: "Keynote",
      },
      {
        time: "13:30 – 17:30",
        title: "Parallel Oral Technical Sessions • SSE, CYB & HMS",
        room: "Session Rooms 1–6",
        track: "Technical",
      },
    ],
  },
  {
    dayNumber: 3,
    dateStr: "Friday, Oct 8, 2027",
    shortDate: "Oct 8",
    theme: "Flagship Keynotes, Industry Forum & Gala Banquet",
    events: [
      {
        time: "09:00 – 10:15",
        title: "Plenary Keynote II: Cybernetic Brain-Computer Interfaces",
        room: "Grand Opera Hall",
        track: "Keynote",
      },
      {
        time: "10:45 – 12:30",
        title: "Industry Forum: Autonomous & Sustainable Smart Manufacturing",
        room: "Ballroom B",
        track: "Industry",
      },
      {
        time: "14:00 – 17:30",
        title: "Parallel Oral & Interactive Poster Sessions",
        room: "Session Rooms 1–6",
        track: "Technical",
      },
      {
        time: "19:00 – 22:00",
        title: "Gala Banquet & IEEE SMC Best Paper Awards Ceremony",
        room: "Grand Opera Ballroom",
        track: "Social",
      },
    ],
  },
  {
    dayNumber: 4,
    dateStr: "Saturday, Oct 9, 2027",
    shortDate: "Oct 9",
    theme: "Plenary III, Special Sessions & Young Professionals",
    events: [
      {
        time: "09:00 – 10:15",
        title: "Plenary Keynote III: Trustworthy Embodied Intelligence",
        room: "Grand Opera Hall",
        track: "Keynote",
      },
      {
        time: "10:45 – 12:30",
        title: "Women in Engineering & Young Professionals Panel",
        room: "Ballroom A",
        track: "Panel",
      },
      {
        time: "13:30 – 17:30",
        title: "Special Invited Sessions & Closing Technical Tracks",
        room: "Session Rooms 1–6",
        track: "Technical",
      },
    ],
  },
  {
    dayNumber: 5,
    dateStr: "Sunday, Oct 10, 2027",
    shortDate: "Oct 10",
    theme: "Board Meetings & Cultural Technical Tours",
    events: [
      {
        time: "09:00 – 12:00",
        title: "IEEE SMC Society Governance & Technical Committee Meetings",
        room: "Executive Boardrooms",
        track: "Society",
      },
      {
        time: "13:00 – 17:30",
        title: "Ho Chi Minh City Heritage & Academic Campus Excursion",
        room: "Sheraton Lobby Departure",
        track: "Social",
      },
    ],
  },
];

export interface ScheduleTimelineProps {
  title?: string;
  subtitle?: string;
  venueBadge?: string;
  days?: TimelineDay[];
}

function getTrackStyle(track?: string) {
  const t = (track || "").toLowerCase();
  if (t.includes("keynote") || t.includes("plenary")) {
    return {
      card: "bg-[#115EFF]/[0.05] border-[#115EFF]/35 border-l-4 border-l-[#115EFF]",
      badge: "bg-[#115EFF] text-white",
    };
  }
  if (t.includes("social") || t.includes("banquet")) {
    return {
      card: "bg-amber-50/50 border-amber-200/90 border-l-4 border-l-amber-500",
      badge: "bg-amber-100 text-amber-900 border border-amber-200",
    };
  }
  if (t.includes("break") || t.includes("lunch")) {
    return {
      card: "bg-slate-50 border-slate-200/80",
      badge: "bg-slate-200/80 text-slate-600",
    };
  }
  return {
    card: "bg-white border-slate-200/90",
    badge: "bg-slate-100 text-slate-700 border border-slate-200",
  };
}

export function ScheduleTimelineSection({
  title = "5-Day Program Schedule",
  subtitle = "October 6–10, 2027 · Sheraton Saigon Grand Opera Hotel",
  days = DEFAULT_DAYS,
}: ScheduleTimelineProps) {
  const safeDays = Array.isArray(days) && days.length > 0 ? days : DEFAULT_DAYS;
  const [requestedDay, setRequestedDay] = useState(0);
  const builderIdx = useActiveBuilderSubIndex("days", safeDays.length);
  const activeDayIdx =
    builderIdx !== null
      ? builderIdx
      : Math.max(0, Math.min(requestedDay, safeDays.length - 1));
  const currentDay = safeDays[activeDayIdx] || safeDays[0];

  const handleExportScheduleIcs = () => {
    downloadIcsFile(
      [
        {
          title: "IEEE SMC 2027 Conference Program",
          dateText: "October 6–10, 2027",
          description: "IEEE SMC 2027 in Ho Chi Minh City, Vietnam.",
          location: `${CONFERENCE_INFO.venue}, ${CONFERENCE_INFO.address}`,
          url: CONFERENCE_INFO.website,
        },
      ],
      "ieee-smc-2027-program.ics"
    );
  };

  return (
    <SectionContainer id="schedule" fullWidthBg="bg-[#F8FAFC]">
      <ViewportReveal className="py-7 sm:py-9 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3.5">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto shrink-0">
            <button
              type="button"
              onClick={handleExportScheduleIcs}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white hover:bg-[#115EFF]/[0.05] border border-slate-200 hover:border-[#115EFF]/40 text-slate-800 hover:text-[#115EFF] text-xs font-bold shadow-2xs transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5 text-[#115EFF]" />
              <span>Add to Calendar</span>
            </button>

            <a
              href="/program/sessions"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#115EFF] hover:bg-[#0B4BE0] text-white text-xs font-bold shadow-xs transition-colors"
            >
              <span>Technical Sessions</span>
            </a>
          </div>
        </div>

        {/* Day Switcher with layoutId Spring Pill */}
        <LayoutGroup id="schedule-day-tabs">
          <div
            role="tablist"
            className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 p-1.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs"
          >
            {safeDays.map((day, idx) => {
              const isActive = idx === activeDayIdx;
              const shortLabel =
                day.shortDate ||
                day.dateStr.replace(/^[A-Za-z]+,\s*/, "").replace(/,\s*2027$/, "");
              return (
                <button
                  key={day.dayNumber || idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  {...subItemAttr(["days", idx])}
                  onClick={() => setRequestedDay(idx)}
                  className={cn(
                    "relative z-10 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer select-none",
                    isActive
                      ? "text-white"
                      : "text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="schedule-active-day-pill"
                      transition={SPRING_PILL}
                      className="absolute inset-0 -z-10 rounded-xl bg-[#115EFF] shadow-sm shadow-[#115EFF]/25"
                    />
                  )}
                  <div
                    className={cn(
                      "text-[11px] font-mono font-bold uppercase",
                      isActive ? "text-blue-100" : "text-[#115EFF]"
                    )}
                  >
                    Day {day.dayNumber}
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold leading-tight mt-0.5">
                    {shortLabel}
                  </div>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        {/* Compact Day Timetable */}
        <AnimatePresence mode="wait">
          {currentDay && (
            <motion.div
              key={activeDayIdx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-2"
            >
              <div className="px-4 py-2.5 rounded-xl bg-[#07192F] text-white flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs sm:text-sm font-bold">{currentDay.theme}</div>
                <span className="text-xs font-mono text-[#93C5FD]">
                  {currentDay.dateStr}
                </span>
              </div>

              <div className="space-y-2">
                {(currentDay.events || []).map((ev, eIdx) => {
                  const st = getTrackStyle(ev.track);
                  return (
                    <div
                      key={eIdx}
                      {...subItemAttr(["days", activeDayIdx, "events", eIdx])}
                      className={cn(
                        "rounded-xl border px-3.5 py-2.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-shadow hover:shadow-xs",
                        st.card
                      )}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 min-w-0">
                        <span className="text-xs sm:text-[13px] font-mono font-bold tabular-nums text-slate-900 shrink-0 sm:w-29">
                          {ev.time}
                        </span>
                        <div className="space-y-0.5 min-w-0">
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                            {ev.title}
                          </h4>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                            {ev.room && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-[#115EFF]" />
                                <span>{ev.room}</span>
                              </span>
                            )}
                            {ev.speakers && (
                              <span className="inline-flex items-center gap-1">
                                <User className="w-3.5 h-3.5 text-slate-400" />
                                <span>{ev.speakers}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {ev.track && (
                        <span
                          className={cn(
                            "self-start sm:self-center px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0",
                            st.badge
                          )}
                        >
                          {ev.track}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default ScheduleTimelineSection;
