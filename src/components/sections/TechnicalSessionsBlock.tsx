"use client";

import React, { useState, useEffect, useMemo, useContext } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Download } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { Card } from "@/components/ui/card";
import { SessionsFilterBar } from "@/components/program/SessionsFilterBar";
import {
  TechnicalSessionCard,
  type SessionItem,
} from "@/components/program/TechnicalSessionCard";
import {
  BuilderBlockContext,
  subItemAttr,
  useActiveBuilderSubIndex,
} from "@/modules/website-builder/utils/sub-item-path";
import { subscribeCmsUpdates } from "@/lib/cms-live-sync";

export const DEFAULT_TECHNICAL_SESSIONS: SessionItem[] = [
  {
    id: "s1",
    code: "ThA01",
    title: "Autonomous Robotics & Intelligent Control",
    track: "SSE",
    trackName: "Systems Science & Engineering",
    day: "2027-10-07",
    dayLabel: "Day 1 · Oct 7, 2027",
    timeSlot: "09:00 – 10:30",
    room: "Grand Ballroom A",
    chair: "Prof. Dimitar Filev · IEEE Fellow",
    coChair: "Assoc. Prof. Nguyen Van B",
    papers: [
      {
        id: "SMC27-101",
        title: "Model Predictive Control for Multi-Agent Autonomous Navigation in GPS-Denied Environments",
        authors: "Alex Chen, Min-Jun Kim, Sarah Connor",
        time: "09:00 – 09:20",
      },
      {
        id: "SMC27-102",
        title: "Real-Time Trajectory Optimization for Quadruped Robots via Deep Reinforcement Learning",
        authors: "Tran Minh Tri, Hiroshi Tanaka, David Lee",
        time: "09:20 – 09:40",
      },
    ],
  },
  {
    id: "s2",
    code: "ThA02",
    title: "Deep Learning Foundations & Biomedical Cybernetics",
    track: "CYB",
    trackName: "Cybernetics",
    day: "2027-10-07",
    dayLabel: "Day 1 · Oct 7, 2027",
    timeSlot: "09:00 – 10:30",
    room: "Ballroom B",
    chair: "Prof. Witold Pedrycz · IEEE Life Fellow",
    coChair: "Dr. Pham Thi C",
    papers: [
      {
        id: "SMC27-201",
        title: "Explainable Fuzzy Cognitive Maps for Personalized Cardiovascular Disease Diagnosis",
        authors: "Michael Zhang, Maria Garcia, Oliver Brown",
        time: "09:00 – 09:20",
      },
    ],
  },
  {
    id: "s3",
    code: "FrA01",
    title: "Human-Robot Collaborative Manufacturing & Brain-Computer Interfaces",
    track: "HMS",
    trackName: "Human-Machine Systems",
    day: "2027-10-08",
    dayLabel: "Day 2 · Oct 8, 2027",
    timeSlot: "10:45 – 12:15",
    room: "Lotus Hall 1",
    chair: "Prof. Sam Kwong · IEEE Fellow",
    coChair: "Assoc. Prof. Le Hoang D",
    papers: [
      {
        id: "SMC27-301",
        title: "Shared Autonomy and Intent Prediction for Industrial Exoskeleton Teleoperation",
        authors: "Chen Wei, Hoang Gia Bao, Lukas Weber",
        time: "10:45 – 11:05",
      },
    ],
  },
];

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
  title = "Technical Sessions & Tracks",
  subtitle = "Schedule of oral presentations, special sessions, and PaperCept manuscripts at IEEE SMC 2027.",
  sessions: sessionsProp,
  syncFromDatabase = true,
  ctaTitle = "Presenting an Accepted PaperCept Manuscript?",
  ctaDescription = "Complete your Author Registration with your PaperCept ID to confirm inclusion in the technical program and IEEE Xplore proceedings.",
  ctaButtonLabel = "Author Registration",
  ctaButtonUrl = "/registration",
  showCta = true,
}: TechnicalSessionsBlockProps) {
  const isInsideBuilder = Boolean(useContext(BuilderBlockContext));
  const hasExplicitSessions = Array.isArray(sessionsProp);
  const [fetchedSessions, setFetchedSessions] = useState<SessionItem[] | null>(
    null
  );
  const [isFetching, setIsFetching] = useState(
    Boolean(!isInsideBuilder && syncFromDatabase && !hasExplicitSessions)
  );
  const sessions = isInsideBuilder
    ? hasExplicitSessions
      ? sessionsProp
      : DEFAULT_TECHNICAL_SESSIONS
    : fetchedSessions ??
      (hasExplicitSessions ? sessionsProp : DEFAULT_TECHNICAL_SESSIONS);
  const loading = !isInsideBuilder && syncFromDatabase && isFetching && !hasExplicitSessions && fetchedSessions === null;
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
      fetch("/api/program/sessions", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (mounted && json?.success && Array.isArray(json.data?.sessions)) {
            setFetchedSessions(json.data.sessions);
          }
        })
        .catch(() => null)
        .finally(() => {
          if (mounted && trackSpinner) setIsFetching(false);
        });
    };

    if (!hasExplicitSessions || (sessionsProp?.length ?? 0) === 0) {
      loadSessions(!hasExplicitSessions);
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
  }, [isInsideBuilder, syncFromDatabase, hasExplicitSessions, sessionsProp?.length]);

  const days = useMemo(() => {
    const map = new Map<string, string>();
    sessions.forEach((s) => {
      if (s.day) map.set(s.day, s.dayLabel || s.day);
    });
    return Array.from(map.entries());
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

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }));
  };

  const handleExportSessionsCsv = () => {
    if (typeof window === "undefined") return;
    const esc = (v: string) => `"${String(v || "").replace(/"/g, '""')}"`;
    const rows = ["Session Code,Track,Day,Time,Room,Session Title,Paper ID,Paper Title,Authors"];
    filteredSessions.forEach((s) => {
      if (!s.papers || s.papers.length === 0) {
        rows.push([esc(s.code), esc(s.trackName), esc(s.dayLabel), esc(s.timeSlot), esc(s.room), esc(s.title), "", "", ""].join(","));
      } else {
        s.papers.forEach((p) => {
          rows.push([esc(s.code), esc(s.trackName), esc(s.dayLabel), esc(p.time || s.timeSlot), esc(s.room), esc(s.title), esc(p.id), esc(p.title), esc(p.authors)].join(","));
        });
      }
    });
    const blob = new Blob([rows.join("\r\n")], { type: "text/csv;charset=utf-8" });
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
    <div className="w-full bg-[#F4F8FD] pb-10">
      <SectionContainer
        id="sessions-header"
        fullWidthBg="bg-white"
        borderBottom={true}
        className="py-7 sm:py-9"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-3xl space-y-1">
            <h1 className="text-xl sm:text-2xl lg:text-[30px] font-bold tracking-[-0.02em] leading-tight text-[#004B87]">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
          {filteredSessions.length > 0 && (
            <button
              type="button"
              onClick={handleExportSessionsCsv}
              className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-md bg-[#F2F7FC] hover:bg-[#E2EFFA] border border-[#BFD5EA] text-[#004B87] text-xs font-semibold transition-colors cursor-pointer self-start md:self-auto shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#00629B]" />
              <span>Export CSV</span>
            </button>
          )}
        </div>
      </SectionContainer>

      <SectionContainer
        id="sessions-body"
        fullWidthBg="transparent"
        borderBottom={false}
        className="pt-5"
      >
        <div className="space-y-4">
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
            <Card className="p-12 items-center justify-center text-[#52739C] border-[#D4E4F2]">
              <Loader2 className="size-6 animate-spin text-[#00629B]" />
              <span className="text-xs">Loading technical sessions...</span>
            </Card>
          ) : filteredSessions.length === 0 ? (
            <Card className="p-8 text-center text-[#52739C] text-sm border-[#D4E4F2]">
              No technical sessions match your criteria.
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredSessions.map((session, sIdx) => {
                const origIdx = sessions.indexOf(session);
                const effectiveIdx = origIdx >= 0 ? origIdx : sIdx;
                const key = session.id || String(effectiveIdx);
                const isExpanded =
                  activeSubIndex === effectiveIdx ||
                  (expandedIds[key] !== undefined ? expandedIds[key] : true);

                return (
                  <div
                    key={key}
                    {...subItemAttr(["sessions", effectiveIdx])}
                    className="rounded-lg"
                  >
                    <TechnicalSessionCard
                      session={session}
                      sessionIndex={effectiveIdx}
                      isExpanded={isExpanded}
                      onToggleExpand={() => toggleExpand(key)}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {showCta && (
            <div className="p-4 sm:p-5 rounded-lg bg-white border border-[#D4E4F2] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#004B87]">
                  {ctaTitle}
                </h3>
                <p className="text-xs text-[#3B5F8A] mt-0.5">
                  {ctaDescription}
                </p>
              </div>
              {ctaButtonLabel && (
                <Link
                  href={ctaButtonUrl || "/registration"}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-[#00629B] hover:bg-[#004F7C] text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
                >
                  <span>{ctaButtonLabel}</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              )}
            </div>
          )}
        </div>
      </SectionContainer>
    </div>
  );
}
