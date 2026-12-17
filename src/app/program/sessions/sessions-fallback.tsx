"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SessionsFilterBar } from "@/components/program/SessionsFilterBar";
import {
  TechnicalSessionCard,
  type SessionItem,
} from "@/components/program/TechnicalSessionCard";

export function ProgramSessionsFallbackView() {
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTrack, setSelectedTrack] = useState<string>("ALL");
  const [selectedDay, setSelectedDay] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setLoading(true);
    fetch("/api/program/sessions")
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && Array.isArray(json.data?.sessions)) {
          setSessions(json.data.sessions);
          const initialExpanded: Record<string, boolean> = {};
          json.data.sessions.forEach((s: SessionItem) => {
            initialExpanded[s.id] = true;
          });
          setExpandedIds(initialExpanded);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const days = useMemo(() => {
    const map = new Map<string, string>();
    sessions.forEach((s) => map.set(s.day, s.dayLabel));
    return Array.from(map.entries());
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      if (selectedTrack !== "ALL" && s.track !== selectedTrack) return false;
      if (selectedDay !== "ALL" && s.day !== selectedDay) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inSession =
          s.code.toLowerCase().includes(q) ||
          s.title.toLowerCase().includes(q) ||
          s.chair.toLowerCase().includes(q) ||
          s.room.toLowerCase().includes(q);
        const inPapers = (s.papers || []).some(
          (p) =>
            p.id.toLowerCase().includes(q) ||
            p.title.toLowerCase().includes(q) ||
            p.authors.toLowerCase().includes(q)
        );
        return inSession || inPapers;
      }
      return true;
    });
  }, [sessions, selectedTrack, selectedDay, searchQuery]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <main className="min-h-screen bg-[#F4F8FD] pb-14">
      <div className="bg-white border-b border-[#D4E4F2]">
        <SectionContainer
          id="sessions-header"
          fullWidthBg="bg-white"
          borderBottom={false}
          className="py-7 sm:py-9"
        >
          <div className="max-w-3xl space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#004B87] tracking-tight">
              Technical Sessions <span className="text-[#00629B]">&amp; Tracks</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#3B5F8A]">
              Live database schedule of oral presentations, special sessions,
              and PaperCept manuscripts at IEEE SMC 2027 in Ho Chi Minh City.
            </p>
          </div>
        </SectionContainer>
      </div>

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
              <span className="text-xs">
                Loading technical sessions...
              </span>
            </Card>
          ) : filteredSessions.length === 0 ? (
            <Card className="p-8 text-center text-[#52739C] text-sm border-[#D4E4F2]">
              No technical sessions match your search criteria.
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredSessions.map((session) => (
                <TechnicalSessionCard
                  key={session.id}
                  session={session}
                  isExpanded={Boolean(expandedIds[session.id])}
                  onToggleExpand={() => toggleExpand(session.id)}
                />
              ))}
            </div>
          )}

          <Card className="bg-white border-[#D4E4F2] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#004B87]">
                Presenting an Accepted PaperCept Manuscript?
              </h3>
              <p className="text-xs text-[#3B5F8A] mt-0.5">
                Complete your Author Registration with your PaperCept ID to
                confirm inclusion in the technical program and IEEE Xplore
                proceedings.
              </p>
            </div>
            <Link href="/registration">
              <Button variant="default">
                Author Registration
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          </Card>
        </div>
      </SectionContainer>
    </main>
  );
}

