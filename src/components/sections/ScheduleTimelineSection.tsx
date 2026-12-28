"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";
import {
  MapPin,
  User,
  CalendarPlus,
  ChevronDown,
  Clock,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionContainer } from "@/components/layout/SectionContainer";
import {
  subItemAttr,
  useActiveBuilderSubIndex,
} from "@/modules/website-builder/utils/sub-item-path";
import { downloadIcsFile } from "@/lib/calendar-export";
import { CONFERENCE_INFO } from "@/data/conference";
import {
  ACCORDION_TRANSITION,
  SPRING_PILL,
  ViewportReveal,
} from "@/components/motion/motion-primitives";

export interface TimelineEvent {
  time: string;
  title: string;
  room: string;
  speakers?: string;
  track?: string;
  description?: string;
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
    shortDate: "Oct 6, 2027",
    theme: "Workshops, Tutorials & Welcome Reception",
    events: [
      {
        time: "08:30 – 12:00",
        title: "Morning Hands-On Tutorials & Technical Workshops",
        room: "Grand Ballroom A/B",
        track: "Workshop",
        description:
          "Pre-conference tutorials and domain workshops covering autonomous systems, cybernetic learning, and human-AI interaction.",
      },
      {
        time: "12:00 – 13:30",
        title: "Networking Buffet Lunch",
        room: "Saigon Foyer",
        track: "Break",
        description:
          "Delegate networking lunch and workshop poster discussions in the Saigon Foyer.",
      },
      {
        time: "13:30 – 17:00",
        title: "Afternoon Specialized Technical Workshops",
        room: "Grand Ballroom C",
        track: "Workshop",
        description:
          "Interactive thematic symposia led by IEEE SMC Technical Committees and invited workshop organizers.",
      },
      {
        time: "18:00 – 20:30",
        title: "Welcome Reception & Cultural Showcase",
        room: "Poolside Terrace",
        track: "Gala",
        description:
          "Evening welcome reception uniting global delegates with traditional Vietnamese music and refreshments.",
      },
    ],
  },
  {
    dayNumber: 2,
    dateStr: "Thursday, Oct 7, 2027",
    shortDate: "Oct 7, 2027",
    theme: "Opening Ceremony & Plenary Keynotes",
    events: [
      {
        time: "09:00 – 10:15",
        title: "Official Opening Ceremony & Presidential Address",
        room: "Grand Opera Hall",
        track: "Keynote",
        description:
          "Welcome remarks by the IEEE SMC Society President, General Chairs, and HCM-UTE host leadership.",
      },
      {
        time: "10:45 – 12:00",
        title: "Plenary Keynote I: Autonomous Human-AI Systems",
        room: "Grand Opera Hall",
        speakers: "Distinguished IEEE SMC Fellow",
        track: "Keynote",
        description:
          "Flagship plenary lecture exploring trustworthy human-AI symbiosis and resilient cyber-physical autonomy.",
      },
      {
        time: "13:30 – 17:30",
        title: "Parallel Oral Technical Sessions · SSE, CYB & HMS",
        room: "Session Rooms 1–6",
        track: "Technical",
        description:
          "Peer-reviewed oral paper presentations across Systems Science & Engineering, Cybernetics, and Human-Machine Systems.",
      },
    ],
  },
  {
    dayNumber: 3,
    dateStr: "Friday, Oct 8, 2027",
    shortDate: "Oct 8, 2027",
    theme: "Flagship Keynotes, Industry Forum & Gala Banquet",
    events: [
      {
        time: "09:00 – 10:15",
        title: "Plenary Keynote II: Cybernetic Brain-Computer Interfaces",
        room: "Grand Opera Hall",
        speakers: "Distinguished Plenary Speaker",
        track: "Keynote",
        description:
          "Advances in neural decoding, shared human-machine control, and clinical neuro-cybernetic interfaces.",
      },
      {
        time: "10:45 – 12:30",
        title: "Industry Forum: Autonomous & Sustainable Smart Manufacturing",
        room: "Ballroom B",
        track: "Technical",
        description:
          "Executive R&D panel connecting industrial robotics, digital twins, and sustainable smart factories.",
      },
      {
        time: "14:00 – 17:30",
        title: "Parallel Oral & Interactive Poster Sessions",
        room: "Session Rooms 1–6",
        track: "Technical",
        description:
          "Afternoon technical paper presentations and interactive poster discussions with PaperCept authors.",
      },
      {
        time: "19:00 – 22:00",
        title: "Gala Banquet & IEEE SMC Best Paper Awards Ceremony",
        room: "Grand Opera Ballroom",
        track: "Gala",
        description:
          "Formal conference banquet honoring IEEE SMC Society awards, best student papers, and distinguished contributors.",
      },
    ],
  },
  {
    dayNumber: 4,
    dateStr: "Saturday, Oct 9, 2027",
    shortDate: "Oct 9, 2027",
    theme: "Plenary III, Special Sessions & Young Professionals",
    events: [
      {
        time: "09:00 – 10:15",
        title: "Plenary Keynote III: Trustworthy Embodied Intelligence",
        room: "Grand Opera Hall",
        speakers: "Distinguished Plenary Speaker",
        track: "Keynote",
        description:
          "Closing plenary address on embodied foundation models, safety verification, and physical human-robot collaboration.",
      },
      {
        time: "10:45 – 12:30",
        title: "Women in Engineering & Young Professionals Panel",
        room: "Ballroom A",
        track: "Workshop",
        description:
          "Mentorship forum and career roundtable hosted by IEEE WIE and IEEE SMC Young Professionals.",
      },
      {
        time: "13:30 – 17:30",
        title: "Special Invited Sessions & Closing Technical Tracks",
        room: "Session Rooms 1–6",
        track: "Technical",
        description:
          "Invited Special Sessions on emerging interdisciplinary topics followed by closing technical remarks.",
      },
    ],
  },
  {
    dayNumber: 5,
    dateStr: "Sunday, Oct 10, 2027",
    shortDate: "Oct 10, 2027",
    theme: "Board Meetings & Cultural Technical Tours",
    events: [
      {
        time: "09:00 – 12:00",
        title: "IEEE SMC Society Governance & Technical Committee Meetings",
        room: "Executive Boardrooms",
        track: "Technical",
        description:
          "Annual Technical Committee planning meetings and IEEE SMC Society governance sessions.",
      },
      {
        time: "13:00 – 17:30",
        title: "Ho Chi Minh City Heritage & Academic Campus Excursion",
        room: "Sheraton Lobby Departure",
        track: "Gala",
        description:
          "Guided cultural tour of Ho Chi Minh City landmarks and technical visit to the HCM-UTE campus.",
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
      accent: "border-l-4 border-l-[#0066FF]",
      badge: "bg-[#0066FF] text-white",
      label: track || "Keynote",
    };
  }
  if (t.includes("tech") || t.includes("industry") || t.includes("society")) {
    return {
      accent: "border-l-4 border-l-[#0066FF]/75",
      badge: "bg-[#EBF3FF] text-[#0066FF] border border-[#0066FF]/25",
      label: track || "Technical",
    };
  }
  if (t.includes("workshop") || t.includes("tutorial") || t.includes("panel")) {
    return {
      accent: "border-l-4 border-l-teal-600",
      badge: "bg-teal-50 text-teal-800 border border-teal-200",
      label: track || "Workshop",
    };
  }
  if (t.includes("gala") || t.includes("social") || t.includes("banquet")) {
    return {
      accent: "border-l-4 border-l-amber-500",
      badge: "bg-amber-50 text-amber-800 border border-amber-200",
      label: track || "Gala",
    };
  }
  return {
    accent: "border-l-4 border-l-slate-300",
    badge: "bg-slate-100 text-slate-700 border border-slate-200",
    label: track || "Session",
  };
}

function getFallbackEventSummary(ev: TimelineEvent, dateStr: string): string {
  if (ev.description) return ev.description;
  const parts = [`Scheduled on ${dateStr} at ${ev.room || CONFERENCE_INFO.venue}.`];
  if (ev.speakers) {
    parts.push(`Featured presenter: ${ev.speakers}.`);
  }
  return parts.join(" ");
}

export function ScheduleTimelineSection({
  title = "5-Day Program Schedule",
  subtitle = "October 6–10, 2027 · Sheraton Saigon Grand Opera Hotel",
  venueBadge,
  days,
}: ScheduleTimelineProps) {
  const safeDays = Array.isArray(days) ? days : DEFAULT_DAYS;
  const [requestedDay, setRequestedDay] = useState(0);
  const [expandedEvents, setExpandedEvents] = useState<Record<string, boolean>>({});

  const builderIdx = useActiveBuilderSubIndex("days", safeDays.length);
  const activeDayIdx =
    builderIdx !== null
      ? builderIdx
      : Math.max(0, Math.min(requestedDay, Math.max(0, safeDays.length - 1)));
  const currentDay = safeDays[activeDayIdx] || safeDays[0];

  const toggleEventDetails = (key: string) => {
    setExpandedEvents((prev) => ({ ...prev, [key]: !prev[key] }));
  };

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
          <div className="space-y-1.5 max-w-3xl">
            {venueBadge && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EBF3FF] text-[#0066FF] border border-[#0066FF]/20 text-xs font-bold">
                <MapPin className="w-3.5 h-3.5" />
                <span>{venueBadge}</span>
              </span>
            )}
            <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold tracking-tight text-[#004776]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm sm:text-base text-slate-600">{subtitle}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto shrink-0">
            <button
              type="button"
              onClick={handleExportScheduleIcs}
              className="inline-flex items-center gap-1.5 h-9.5 px-3.5 rounded-xl bg-white hover:bg-[#EBF3FF] border border-slate-200 hover:border-[#0066FF]/40 text-[#004776] hover:text-[#0066FF] text-xs sm:text-sm font-bold shadow-2xs transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5 text-[#0066FF]" />
              <span>Add to Calendar</span>
            </button>

            <Link
              href="/program/sessions"
              className="inline-flex items-center gap-1.5 h-9.5 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold shadow-xs shadow-[#0066FF]/20 transition-colors"
            >
              <span>Technical Sessions</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Sliding Framer Motion Day Tabs: Oct 6 through Oct 10, 2027 */}
        <LayoutGroup id="schedule-day-tabs">
          <div
            role="tablist"
            className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 p-1.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs"
          >
            {safeDays.map((day, idx) => {
              const isActive = idx === activeDayIdx;
              const rawShort =
                day.shortDate ||
                day.dateStr.replace(/^[A-Za-z]+,\s*/, "");
              const formattedDate = /2027/.test(rawShort)
                ? rawShort
                : `${rawShort}, 2027`;

              return (
                <button
                  key={day.dayNumber || idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  {...subItemAttr(["days", idx])}
                  onClick={() => setRequestedDay(idx)}
                  className={cn(
                    "relative z-10 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer select-none",
                    isActive
                      ? "text-white"
                      : "text-slate-700 hover:bg-[#EBF3FF]/65 hover:text-[#0066FF]"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="schedule-active-day-pill"
                      transition={SPRING_PILL}
                      className="absolute inset-0 -z-10 rounded-xl bg-[#0066FF] shadow-md shadow-[#0066FF]/25"
                    />
                  )}
                  <div
                    className={cn(
                      "text-[11px] font-bold uppercase tabular-nums",
                      isActive ? "text-blue-100" : "text-[#0066FF]"
                    )}
                  >
                    Day {day.dayNumber}
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold leading-tight mt-0.5">
                    {formattedDate}
                  </div>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        {/* Active Day Header & Clean White Expandable Timeline Cards */}
        <AnimatePresence mode="wait">
          {currentDay && (
            <motion.div
              key={activeDayIdx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-2.5"
            >
              <div className="px-4 py-3 rounded-xl bg-[#EBF3FF] border border-[#0066FF]/25 text-[#004776] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-0.5 rounded-md bg-[#0066FF] text-white text-xs font-bold tabular-nums">
                    Day {currentDay.dayNumber}
                  </span>
                  <span className="text-sm sm:text-base font-extrabold text-[#004776]">
                    {currentDay.theme}
                  </span>
                </div>
                <span className="text-xs sm:text-sm font-bold text-[#0066FF]">
                  {currentDay.dateStr}
                </span>
              </div>

              <div className="space-y-2">
                {(currentDay.events || []).map((ev, eIdx) => {
                  const st = getTrackStyle(ev.track);
                  const eventKey = `${activeDayIdx}-${eIdx}`;
                  const isOpen = Boolean(expandedEvents[eventKey]);
                  const summary = getFallbackEventSummary(ev, currentDay.dateStr);

                  return (
                    <div
                      key={eIdx}
                      {...subItemAttr(["days", activeDayIdx, "events", eIdx])}
                      className={cn(
                        "rounded-xl bg-white border transition-all overflow-hidden",
                        st.accent,
                        isOpen
                          ? "border-[#0066FF]/40 shadow-xs"
                          : "border-slate-200/90 hover:border-[#0066FF]/35 shadow-2xs"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => toggleEventDetails(eventKey)}
                        aria-expanded={isOpen}
                        className="group w-full text-left px-3.5 py-3 sm:px-4 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-[#EBF3FF]/35 transition-colors cursor-pointer focus:outline-none"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 min-w-0">
                          <span className="inline-flex items-center gap-1.5 text-sm font-bold tabular-nums text-[#0066FF] shrink-0 sm:w-34">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>{ev.time}</span>
                          </span>
                          <div className="space-y-0.5 min-w-0">
                            <h4 className="text-sm sm:text-base font-bold text-[#004776] group-hover:text-[#0066FF] transition-colors leading-snug">
                              {ev.title}
                            </h4>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                              {ev.room && (
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 text-[#0066FF]" />
                                  <span>{ev.room}</span>
                                </span>
                              )}
                              {ev.speakers && (
                                <span className="inline-flex items-center gap-1">
                                  <User className="w-3.5 h-3.5 text-[#0066FF]" />
                                  <span>{ev.speakers}</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                          {ev.track && (
                            <span
                              className={cn(
                                "px-2.5 py-0.5 rounded-md text-[11px] font-bold",
                                st.badge
                              )}
                            >
                              {st.label}
                            </span>
                          )}
                          <motion.span
                            animate={{ rotate: isOpen ? 180 : 0 }}
                            transition={SPRING_PILL}
                            className={cn(
                              "w-7 h-7 rounded-lg border flex items-center justify-center transition-colors",
                              isOpen
                                ? "bg-[#0066FF] border-[#0066FF] text-white"
                                : "bg-white border-slate-200 text-slate-500 group-hover:border-[#0066FF]/35 group-hover:bg-[#EBF3FF] group-hover:text-[#0066FF]"
                            )}
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </motion.span>
                        </div>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={ACCORDION_TRANSITION}
                            className="overflow-hidden"
                          >
                            <div className="px-4 py-3 border-t border-slate-100 bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
                              <p className="leading-relaxed max-w-3xl">
                                {summary}
                              </p>
                              <Link
                                href="/program/sessions"
                                className="inline-flex items-center gap-1 font-bold text-[#0066FF] hover:text-[#0052CC] shrink-0"
                              >
                                <span>Explore sessions</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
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
