"use client";

import React from "react";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  BookOpen,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

export interface PaperItem {
  id: string;
  title: string;
  authors: string;
  time: string;
}

export interface SessionItem {
  id: string;
  code: string;
  title: string;
  track: "SSE" | "CYB" | "HMS" | "SS" | "WS";
  trackName: string;
  day: string;
  dayLabel: string;
  timeSlot: string;
  room: string;
  chair: string;
  coChair?: string;
  papers: PaperItem[];
}

interface TechnicalSessionCardProps {
  session: SessionItem;
  sessionIndex?: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

export function TechnicalSessionCard({
  session,
  sessionIndex,
  isExpanded,
  onToggleExpand,
}: TechnicalSessionCardProps) {
  return (
    <div className="rounded-lg bg-white border border-[#D4E4F2] overflow-hidden">
      <div
        onClick={onToggleExpand}
        className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-[#F4F8FD] transition-colors"
      >
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-[#00629B] text-white text-xs font-bold font-mono">
              {session.code}
            </span>
            <span className="px-2 py-0.5 rounded bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA] text-xs font-semibold">
              {session.trackName}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B5F8A]">
              <Calendar className="size-3.5 text-[#00629B]" />
              {session.dayLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B5F8A]">
              <Clock className="size-3.5 text-[#00629B]" />
              {session.timeSlot}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B5F8A]">
              <MapPin className="size-3.5 text-[#00629B]" />
              {session.room}
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-[#004B87]">
            {session.title}
          </h3>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[#3B5F8A]">
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-3.5 text-[#00629B]" />
              <strong className="text-[#004B87]">Chair:</strong> {session.chair}
            </span>
            {session.coChair && (
              <span>
                <strong className="text-[#004B87]">Co-Chair:</strong> {session.coChair}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
          <span className="px-2 py-0.5 rounded border border-[#BFD5EA] bg-[#F4F8FD] text-[#004B87] text-xs font-semibold">
            {(session.papers || []).length} Papers
          </span>
          {isExpanded ? (
            <ChevronUp className="size-4 text-[#00629B]" />
          ) : (
            <ChevronDown className="size-4 text-[#52739C]" />
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-[#E6F0FA] bg-[#F9FCFF] divide-y divide-[#E6F0FA]">
          {(session.papers || []).map((paper, pIdx) => (
            <div
              key={paper.id || pIdx}
              {...(typeof sessionIndex === "number"
                ? subItemAttr(["sessions", sessionIndex, "papers", pIdx])
                : {})}
              className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold font-mono text-[#00629B] bg-[#EBF4FB] px-2 py-0.5 rounded border border-[#BFD5EA]">
                    {paper.id}
                  </span>
                  <span className="font-bold text-[#004B87] text-xs sm:text-sm">
                    {paper.title}
                  </span>
                </div>
                <p className="text-[#3B5F8A] flex items-center gap-1.5">
                  <BookOpen className="size-3.5 text-[#52739C]" />
                  {paper.authors}
                </p>
              </div>
              <span className="font-semibold font-mono text-[#00629B] shrink-0">
                {paper.time}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
