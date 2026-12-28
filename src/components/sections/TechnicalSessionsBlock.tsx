"use client";

import React, { useState, useEffect, useMemo, useContext, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Download, CalendarClock, FileCheck2 } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { Card } from "@/components/ui/card";
import { SessionsFilterBar } from "@/components/program/SessionsFilterBar";
import {
  TechnicalSessionCard,
  type SessionItem,
} from "@/components/program/TechnicalSessionCard";
import { ViewportReveal } from "@/components/motion/motion-primitives";
import {
  BuilderBlockContext,
  subItemAttr,
  useActiveBuilderSubIndex,
} from "@/modules/website-builder/utils/sub-item-path";
import { subscribeCmsUpdates } from "@/lib/cms-live-sync";

export const DEFAULT_TECHNICAL_SESSIONS: SessionItem[] = [
  {
    id: "s4",
    code: "WeW01",
    title: "Pre-Conference Workshops, Tutorials & Special Session Symposia",
    track: "WS",
    trackName: "Workshops & Tutorials",
    day: "2027-10-06",
    dayLabel: "Day 1 · Oct 6, 2027",
    timeSlot: "09:00 – 12:30",
    room: "Lotus Hall 1–2",
    chair: "Workshops & Tutorials Chairs",
    papers: [
      {
        id: "WS-PREVIEW-01",
        title: "Proposal Submission Open Until February 15, 2027",
        authors: "Accepted Special Sessions, Tutorials & Workshops notified March 04, 2027",
        time: "09:00 – 12:30",
      },
    ],
  },
  {
    id: "s1",
    code: "ThA01",
    title: "Autonomous Systems, Robotics & Model Predictive Control",
    track: "SSE",
    trackName: "Systems Science & Engineering",
    day: "2027-10-07",
    dayLabel: "Day 2 · Oct 7, 2027",
    timeSlot: "10:45 – 12:15",
    room: "Grand Ballroom A",
    chair: "SSE Technical Program Committee",
    coChair: "Robotics & Mechatronics Track Chairs",
    papers: [
      {
        id: "SSE-PREVIEW-01",
        title: "Indicative Oral Slot — Multi-Agent Control & Autonomous Navigation",
        authors: "Final accepted PaperCept papers assigned after May 30, 2027 notification",
        time: "10:45 – 11:05",
      },
      {
        id: "SSE-PREVIEW-02",
        title: "Indicative Oral Slot — Smart Grids, Digital Twins & Industrial Automation",
        authors: "Submit 6-page IEEE manuscript by April 08, 2027",
        time: "11:05 – 11:25",
      },
    ],
  },
  {
    id: "s2",
    code: "ThB02",
    title: "Deep Learning, Computational Intelligence & Biomedical Cybernetics",
    track: "CYB",
    trackName: "Cybernetics",
    day: "2027-10-07",
    dayLabel: "Day 2 · Oct 7, 2027",
    timeSlot: "13:30 – 15:00",
    room: "Grand Ballroom B",
    chair: "CYB Technical Program Committee",
    coChair: "Machine Learning & Fuzzy Systems Track Chairs",
    papers: [
      {
        id: "CYB-PREVIEW-01",
        title: "Indicative Oral Slot — Agentic AI, Foundation Models & Evolutionary Optimization",
        authors: "Final accepted PaperCept papers assigned after May 30, 2027 notification",
        time: "13:30 – 13:50",
      },
      {
        id: "CYB-PREVIEW-02",
        title: "Indicative Oral Slot — Neuro-Symbolic Learning & Trustworthy Cybernetics",
        authors: "Submit 6-page IEEE manuscript by April 08, 2027",
        time: "13:50 – 14:10",
      },
    ],
  },
  {
    id: "s3",
    code: "FrA01",
    title: "Human-AI Symbiosis, Brain-Computer Interfaces & Wearable Systems",
    track: "HMS",
    trackName: "Human-Machine Systems",
    day: "2027-10-08",
    dayLabel: "Day 3 · Oct 8, 2027",
    timeSlot: "10:45 – 12:15",
    room: "Saigon Hall 1",
    chair: "HMS Technical Program Committee",
    coChair: "Human Factors & Interactive Systems Track Chairs",
    papers: [
      {
        id: "HMS-PREVIEW-01",
        title: "Indicative Oral Slot — Shared Autonomy, Exoskeletons & Cognitive Ergonomics",
        authors: "Final accepted PaperCept papers assigned after May 30, 2027 notification",
        time: "10:45 – 11:05",
      },
    ],
  },
  {
    id: "s3-ss",
    code: "SaS01",
    title: "Invited Special Sessions — Trustworthy Agentic AI & Smart Healthcare",
    track: "SS",
    trackName: "Special Sessions",
    day: "2027-10-09",
    dayLabel: "Day 4 · Oct 9, 2027",
    timeSlot: "13:30 – 15:00",
    room: "Mekong Hall 2",
    chair: "Special Sessions Program Chairs",
    coChair: "Invited Special Session Organizers",
    papers: [
      {
        id: "SS-PREVIEW-01",
        title: "Special Session Proposals Due February 15, 2027 · Full Papers Due April 08, 2027",
        authors: "Accepted Special Session schedules published after May 30, 2027",
        time: "13:30 – 15:00",
      },
    ],
  },
  {
    id: "s5",
    code: "SuP01",
    title: "Closing Plenary, IEEE SMC Society Awards & Future Symbiosis Panel",
    track: "SS",
    trackName: "Closing Plenary & Panels",
    day: "2027-10-10",
    dayLabel: "Day 5 · Oct 10, 2027",
    timeSlot: "09:30 – 12:30",
    room: "Grand Opera Ballroom",
    chair: "IEEE SMC 2027 General & Program Chairs",
    coChair: "IEEE SMC Society Awards Committee",
    papers: [
      {
        id: "SMC-PLENARY-05",
        title: "Closing Keynote & Industry-Academia Symbiosis Panel",
        authors: "Distinguished Plenary Speakers & Technical Track Chairs",
        time: "09:30 – 11:15",
      },
      {
        id: "SMC-AWARDS-05",
        title: "Best Paper, Best Student Paper & IEEE SMC 2028 Handover Ceremony",
        authors: "Submit 6-page IEEE manuscript by April 08, 2027",
        time: "11:15 – 12:30",
      },
    ],
  },
];

const OFFICIAL_CONFERENCE_DAYS: Array<[string, string]> = [
  ["2027-10-06", "Day 1 · Oct 6, 2027"],
  ["2027-10-07", "Day 2 · Oct 7, 2027"],
  ["2027-10-08", "Day 3 · Oct 8, 2027"],
  ["2027-10-09", "Day 4 · Oct 9, 2027"],
  ["2027-10-10", "Day 5 · Oct 10, 2027"],
];

function fixManuscriptCopy(text: string | undefined): string {
  if (!text) return "";
  return text
    .replace(
      /Submit\s+4[–—-]6[- ]page\s+IEEE\s+manuscript(?:\s+by\s+April\s+0?8,\s*2027)?/gi,
      "Submit 6-page IEEE manuscript by April 08, 2027"
    )
    .replace(/\b4[–—-]6[- ]page\s+IEEE\s+manuscript\b/gi, "6-page IEEE manuscript");
}

function resolveCanonicalDay(day?: string, dayLabel?: string): string {
  if (day && /^\d{4}-\d{2}-\d{2}$/.test(day.trim())) {
    return day.trim();
  }
  const label = String(dayLabel || "");
  if (/Day\s*1|Oct\s*0?6/i.test(label)) return "2027-10-06";
  if (/Day\s*2|Oct\s*0?7/i.test(label)) return "2027-10-07";
  if (/Day\s*3|Oct\s*0?8/i.test(label)) return "2027-10-08";
  if (/Day\s*4|Oct\s*0?9/i.test(label)) return "2027-10-09";
  if (/Day\s*5|Oct\s*10/i.test(label)) return "2027-10-10";
  return day || "2027-10-99";
}

function parseStartMinutes(timeSlot?: string): number {
  const match = String(timeSlot || "").match(/(\d{1,2}):(\d{2})/);
  if (!match) return 9999;
  return Number(match[1]) * 60 + Number(match[2]);
}

function normalizeTechnicalSessions(
  list: SessionItem[],
  preserveExactList: boolean
): SessionItem[] {
  if (preserveExactList) {
    return list.map((s) => ({
      ...s,
      day: resolveCanonicalDay(s.day, s.dayLabel),
    }));
  }

  const hasPlaceholderData = list.some(
    (s) =>
      /Nguyen Van B|Pham Thi C|Le Hoang D/i.test(`${s.chair || ""} ${s.coChair || ""}`) ||
      (s.papers || []).some((p) => /Sarah Connor/i.test(p.authors || ""))
  );
  if (hasPlaceholderData) {
    return DEFAULT_TECHNICAL_SESSIONS;
  }

  const cleaned = list.map((s) => ({
    ...s,
    day: resolveCanonicalDay(s.day, s.dayLabel),
    title: fixManuscriptCopy(s.title),
    papers: (s.papers || []).map((p) => ({
      ...p,
      title: fixManuscriptCopy(p.title),
      authors: fixManuscriptCopy(p.authors),
    })),
  }));

  const presentDays = new Set(cleaned.map((s) => s.day));
  for (const [confDay] of OFFICIAL_CONFERENCE_DAYS) {
    if (!presentDays.has(confDay)) {
      cleaned.push(
        ...DEFAULT_TECHNICAL_SESSIONS.filter((s) => s.day === confDay)
      );
    }
  }

  return [...cleaned].sort((a, b) => {
    const dayCmp = resolveCanonicalDay(a.day, a.dayLabel).localeCompare(
      resolveCanonicalDay(b.day, b.dayLabel)
    );
    if (dayCmp !== 0) return dayCmp;
    const timeCmp = parseStartMinutes(a.timeSlot) - parseStartMinutes(b.timeSlot);
    if (timeCmp !== 0) return timeCmp;
    return String(a.code || "").localeCompare(String(b.code || ""));
  });
}

let inflightSessionsFetch: Promise<SessionItem[] | null> | null = null;

function fetchSessionsDeduplicated(): Promise<SessionItem[] | null> {
  if (inflightSessionsFetch) {
    return inflightSessionsFetch;
  }
  inflightSessionsFetch = fetch("/api/program/sessions", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : null))
    .then((json) =>
      json?.success && Array.isArray(json.data?.sessions)
        ? (json.data.sessions as SessionItem[])
        : null
    )
    .catch(() => null)
    .finally(() => {
      inflightSessionsFetch = null;
    });
  return inflightSessionsFetch;
}

export interface TechnicalSessionsBlockProps {
  title?: string;
  subtitle?: string;
  sessions?: SessionItem[];
  syncFromDatabase?: boolean;
  ctaTitle?: string;
  ctaDescription?: string;
  ctaButtonLabel?: string;
  ctaButtonUrl?: string;
  showCta?: boolean;
}

export function TechnicalSessionsBlock({
  title = "Technical Sessions & Track Structure",
  subtitle = "Oral, poster, special session, and workshop slots across Systems Science & Engineering, Cybernetics, and Human-Machine Systems.",
  sessions: sessionsProp,
  syncFromDatabase = true,
  ctaTitle = "Submit Your Manuscript for IEEE SMC 2027",
  ctaDescription = "Regular, Special Session, and Workshop full papers are due April 08, 2027. Accepted and presented papers are submitted to IEEE Xplore.",
  ctaButtonLabel = "Submit Paper & CFP",
  ctaButtonUrl = "/submissions",
  showCta = true,
}: TechnicalSessionsBlockProps) {
  const isInsideBuilder = Boolean(useContext(BuilderBlockContext));
  const hasExplicitSessions = Array.isArray(sessionsProp);
  const [fetchedSessions, setFetchedSessions] = useState<SessionItem[] | null>(null);
  const [isFetching, setIsFetching] = useState(
    Boolean(!isInsideBuilder && syncFromDatabase && !hasExplicitSessions)
  );
  const didMountFetchRef = useRef(false);

  const rawSessions = isInsideBuilder
    ? hasExplicitSessions
      ? sessionsProp!
      : DEFAULT_TECHNICAL_SESSIONS
    : hasExplicitSessions && !syncFromDatabase
      ? sessionsProp!
      : fetchedSessions && fetchedSessions.length > 0
        ? fetchedSessions
        : hasExplicitSessions
          ? sessionsProp!
          : DEFAULT_TECHNICAL_SESSIONS;

  const sessions = useMemo(
    () =>
      normalizeTechnicalSessions(
        rawSessions,
        isInsideBuilder || hasExplicitSessions
      ),
    [rawSessions, isInsideBuilder, hasExplicitSessions]
  );

  const loading =
    !isInsideBuilder &&
    syncFromDatabase &&
    isFetching &&
    !hasExplicitSessions &&
    fetchedSessions === null;

  const [selectedTrack, setSelectedTrack] = useState<string>("ALL");
  const [selectedDay, setSelectedDay] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const activeSubIndex = useActiveBuilderSubIndex("sessions", sessions.length);

  useEffect(() => {
    if (isInsideBuilder || !syncFromDatabase) {
      return;
    }
    let mounted = true;
    const loadSessions = (trackSpinner: boolean) => {
      fetchSessionsDeduplicated()
        .then((nextSessions) => {
          if (mounted && nextSessions) {
            setFetchedSessions(nextSessions);
          }
        })
        .finally(() => {
          if (mounted && trackSpinner) setIsFetching(false);
        });
    };

    if (!hasExplicitSessions && !didMountFetchRef.current) {
      didMountFetchRef.current = true;
      loadSessions(true);
    }
    const unsubscribe = subscribeCmsUpdates((msg) => {
      if (msg.topic === "sessions" || msg.topic === "page") {
        loadSessions(false);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [isInsideBuilder, syncFromDatabase, hasExplicitSessions]);

  const days = useMemo(() => {
    const map = new Map<string, string>(OFFICIAL_CONFERENCE_DAYS);
    sessions.forEach((s) => {
      if (s.day) map.set(s.day, s.dayLabel || s.day);
    });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      if (selectedTrack !== "ALL" && s.track !== selectedTrack) return false;
      if (selectedDay !== "ALL" && s.day !== selectedDay) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inSession =
          (s.code || "").toLowerCase().includes(q) ||
          (s.title || "").toLowerCase().includes(q) ||
          (s.chair || "").toLowerCase().includes(q) ||
          (s.room || "").toLowerCase().includes(q);
        const inPapers = (s.papers || []).some(
          (p) =>
            (p.id || "").toLowerCase().includes(q) ||
            (p.title || "").toLowerCase().includes(q) ||
            (p.authors || "").toLowerCase().includes(q)
        );
        return inSession || inPapers;
      }
      return true;
    });
  }, [sessions, selectedTrack, selectedDay, searchQuery]);

  const toggleExpand = (id: string, defaultOpen: boolean) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? defaultOpen),
    }));
  };

  const handleExportSessionsCsv = () => {
    if (typeof window === "undefined") return;
    const esc = (v: string) => `"${String(v || "").replace(/"/g, '""')}"`;
    const rows = [
      "Session Code,Track,Day,Time,Room,Session Title,Paper ID,Paper Title,Notes",
    ];
    filteredSessions.forEach((s) => {
      if (!s.papers || s.papers.length === 0) {
        rows.push(
          [
            esc(s.code),
            esc(s.trackName),
            esc(s.dayLabel),
            esc(s.timeSlot),
            esc(s.room),
            esc(s.title),
            "",
            "",
            "",
          ].join(",")
        );
      } else {
        s.papers.forEach((p) => {
          rows.push(
            [
              esc(s.code),
              esc(s.trackName),
              esc(s.dayLabel),
              esc(p.time || s.timeSlot),
              esc(s.room),
              esc(s.title),
              esc(p.id),
              esc(p.title),
              esc(p.authors),
            ].join(",")
          );
        });
      }
    });
    const blob = new Blob([rows.join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ieee-smc-2027-technical-sessions.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="w-full bg-[#F8FAFC] pb-12">
      <SectionContainer
        id="sessions-header"
        fullWidthBg="bg-white"
        borderBottom={true}
        className="py-8 sm:py-10"
      >
        <ViewportReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EBF3FF] text-[#0066FF] border border-[#0066FF]/20 text-[11px] font-bold uppercase tracking-wider">
              <CalendarClock className="size-3.5" />
              October 6–10, 2027 · Sheraton Saigon
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight leading-tight text-[#004776]">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                {subtitle}
              </p>
            )}
          </div>
          {filteredSessions.length > 0 && (
            <button
              type="button"
              onClick={handleExportSessionsCsv}
              className="group inline-flex items-center gap-1.5 h-9.5 px-4 rounded-xl bg-white hover:bg-[#EBF3FF] border border-slate-200 hover:border-[#0066FF]/35 text-slate-800 hover:text-[#0066FF] text-xs font-bold shadow-2xs transition-colors cursor-pointer self-start md:self-auto shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#0066FF]" />
              <span>Export Schedule CSV</span>
            </button>
          )}
        </ViewportReveal>
      </SectionContainer>

      <SectionContainer
        id="sessions-body"
        fullWidthBg="transparent"
        borderBottom={false}
        className="pt-6"
      >
        <div className="space-y-4">
          {/* Crisp Active Blue Pre-Acceptance Notice Banner */}
          <div className="rounded-2xl bg-[#EBF3FF] text-[#004776] p-4 sm:p-5 border border-[#0066FF]/25 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="size-10 rounded-xl bg-white border border-[#0066FF]/20 shadow-2xs flex items-center justify-center shrink-0 mt-0.5">
                <FileCheck2 className="size-5 text-[#0066FF]" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-[#0066FF] text-white text-[11px] font-bold uppercase tracking-wider">
                    Call for Papers Active
                  </span>
                  <span className="text-xs text-[#0066FF] font-bold">
                    Full Paper Deadline: April 08, 2027
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Final PaperCept presentation IDs and room assignments publish after{" "}
                  <strong className="text-[#004776]">May 30, 2027</strong> acceptance
                  notifications. Indicative track architecture is previewed below.
                </p>
              </div>
            </div>
            <Link
              href="/submissions"
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white font-bold text-xs sm:text-sm shadow-sm shadow-[#0066FF]/25 transition-colors shrink-0"
            >
              <span>Submit Paper</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <SessionsFilterBar
            selectedTrack={selectedTrack}
            onSelectTrack={setSelectedTrack}
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            days={days}
          />

          {loading ? (
            <Card className="p-12 items-center justify-center text-slate-500 bg-white border-slate-200 rounded-2xl">
              <Loader2 className="size-6 animate-spin text-[#0066FF]" />
              <span className="text-xs font-medium">Loading technical sessions...</span>
            </Card>
          ) : filteredSessions.length === 0 ? (
            <Card className="p-8 text-center text-slate-600 text-sm bg-white border-slate-200 rounded-2xl">
              No technical sessions match your current filter.
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredSessions.map((session, sIdx) => {
                const origIdx = sessions.indexOf(session);
                const effectiveIdx = origIdx >= 0 ? origIdx : sIdx;
                const key = session.id || String(effectiveIdx);
                const defaultOpen = sIdx === 0;
                const isExpanded =
                  activeSubIndex === effectiveIdx ||
                  (expandedIds[key] !== undefined ? expandedIds[key] : defaultOpen);

                return (
                  <div
                    key={key}
                    {...subItemAttr(["sessions", effectiveIdx])}
                    className="rounded-2xl"
                  >
                    <TechnicalSessionCard
                      session={session}
                      sessionIndex={effectiveIdx}
                      isExpanded={isExpanded}
                      onToggleExpand={() => toggleExpand(key, defaultOpen)}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {showCta && (
            <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <h3 className="text-base sm:text-lg font-bold text-[#004776]">
                  {ctaTitle}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {ctaDescription}
                </p>
              </div>
              {ctaButtonLabel && (
                <Link
                  href={
                    ctaButtonUrl === "#cfp"
                      ? "/submissions"
                      : ctaButtonUrl || "/submissions"
                  }
                  className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold shadow-sm shadow-[#0066FF]/20 transition-colors shrink-0"
                >
                  <span>{ctaButtonLabel}</span>
                  <ArrowRight className="size-4" />
                </Link>
              )}
            </div>
          )}
        </div>
      </SectionContainer>
    </div>
  );
}

export default TechnicalSessionsBlock;
