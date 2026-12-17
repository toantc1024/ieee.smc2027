"use client";

import React from "react";
import { Search } from "lucide-react";

export const TRACK_LABELS: Record<string, string> = {
  ALL: "All Tracks",
  SSE: "Systems Science & Engineering",
  CYB: "Cybernetics",
  HMS: "Human-Machine Systems",
  SS: "Special Sessions",
  WS: "Workshops & Tutorials",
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
  return (
    <div className="p-4 rounded-lg bg-white border border-[#D4E4F2] space-y-3">
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {Object.entries(TRACK_LABELS).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => onSelectTrack(key)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                selectedTrack === key
                  ? "bg-[#00629B] text-white"
                  : "bg-[#F4F8FD] text-[#2A4D77] border border-[#D4E4F2] hover:border-[#00629B] hover:text-[#00629B]"
              }`}
            >
              {key === "ALL" ? label : `${key} · ${label}`}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="size-3.5 text-[#52739C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search PaperCept ID, author, title..."
            className="w-full h-8.5 pl-8.5 pr-3 text-xs sm:text-sm bg-[#F9FCFF] border border-[#BFD5EA] rounded-md text-[#004B87] placeholder:text-[#7B99BD] focus:outline-none focus:border-[#00629B]"
          />
        </div>
      </div>

      {days.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-[#E6F0FA]">
          <button
            type="button"
            onClick={() => onSelectDay("ALL")}
            className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
              selectedDay === "ALL"
                ? "bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA]"
                : "text-[#3B5F8A] hover:text-[#004B87]"
            }`}
          >
            All Days
          </button>
          {days.map(([dayIso, dayLabel]) => (
            <button
              key={dayIso}
              type="button"
              onClick={() => onSelectDay(dayIso)}
              className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                selectedDay === dayIso
                  ? "bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA]"
                  : "text-[#3B5F8A] hover:text-[#004B87]"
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
