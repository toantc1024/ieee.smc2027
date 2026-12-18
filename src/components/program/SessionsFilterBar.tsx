"use client";

import React from "react";
import { Search, X } from "lucide-react";
import { MotionPillTabs } from "@/components/motion/motion-primitives";

export const TRACK_LABELS: Record<string, string> = {
  ALL: "All Tracks",
  SSE: "Systems Science",
  CYB: "Cybernetics",
  HMS: "Human-Machine",
  SS: "Special Sessions",
  WS: "Workshops",
};

interface SessionsFilterBarProps {
  selectedTrack: string;
  onSelectTrack: (track: string) => void;
  selectedDay: string;
  onSelectDay: (day: string) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  days: Array<[string, string]>;
}

export function SessionsFilterBar({
  selectedTrack,
  onSelectTrack,
  selectedDay,
  onSelectDay,
  searchQuery,
  onSearchChange,
  days,
}: SessionsFilterBarProps) {
  const trackTabs = Object.entries(TRACK_LABELS).map(([key, label]) => ({
    id: key,
    label: key === "ALL" ? label : `${key} · ${label}`,
  }));

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3.5">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <MotionPillTabs
          tabs={trackTabs}
          activeId={selectedTrack}
          onChange={onSelectTrack}
          groupId="sessions-track-pill"
          variant="light"
        />

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="size-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search session, topic, room..."
            className="w-full h-10 pl-9.5 pr-8 text-xs sm:text-sm bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#00629B] focus:ring-2 focus:ring-[#00629B]/15 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {days.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-100">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1.5">
            Schedule Day
          </span>
          <button
            type="button"
            onClick={() => onSelectDay("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              selectedDay === "ALL"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900"
            }`}
          >
            All Days
          </button>
          {days.map(([dayIso, dayLabel]) => (
            <button
              key={dayIso}
              type="button"
              onClick={() => onSelectDay(dayIso)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                selectedDay === dayIso
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900"
              }`}
            >
              {dayLabel}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
