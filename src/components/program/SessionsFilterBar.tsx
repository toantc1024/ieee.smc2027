"use client";

import React from "react";
import { motion, LayoutGroup } from "motion/react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SPRING_PILL } from "@/components/motion/motion-primitives";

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

  const dayTabs: Array<[string, string]> = [["ALL", "All Days"], ...days];

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3.5">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <LayoutGroup id="sessions-track-pill">
          <div
            role="tablist"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100/80 border border-slate-200/80"
          >
            {trackTabs.map((tab) => {
              const isActive = tab.id === selectedTrack;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectTrack(tab.id)}
                  className={cn(
                    "relative z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-[13px] font-bold transition-colors cursor-pointer select-none",
                    isActive
                      ? "text-white"
                      : "text-slate-600 hover:text-[#0066FF] hover:bg-[#EBF3FF]/80"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sessions-track-active-pill"
                      transition={SPRING_PILL}
                      className="absolute inset-0 -z-10 rounded-lg bg-[#0066FF] shadow-sm shadow-[#0066FF]/25"
                    />
                  )}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="size-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search session, topic, room..."
            className="w-full h-10 pl-9.5 pr-8 text-xs sm:text-sm bg-[#F8FAFC] focus:bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/15 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-[#0066FF] hover:bg-[#EBF3FF] transition-colors cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {days.length > 0 && (
        <LayoutGroup id="sessions-day-pill">
          <div
            role="tablist"
            className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-100"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1.5">
              Schedule Day
            </span>
            {dayTabs.map(([dayIso, dayLabel]) => {
              const isActive = selectedDay === dayIso;
              return (
                <button
                  key={dayIso}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectDay(dayIso)}
                  className={cn(
                    "relative z-10 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer select-none",
                    isActive
                      ? "text-white"
                      : "bg-slate-100/90 text-slate-600 hover:bg-[#EBF3FF] hover:text-[#0066FF]"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sessions-day-active-pill"
                      transition={SPRING_PILL}
                      className="absolute inset-0 -z-10 rounded-lg bg-[#0066FF] shadow-sm shadow-[#0066FF]/25"
                    />
                  )}
                  <span>{dayLabel}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      )}
    </div>
  );
}
