"use client";

import React from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  BookOpen,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ACCORDION_TRANSITION,
  SPRING_PILL,
  useMotionSafe,
} from "@/components/motion/motion-primitives";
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

const TRACK_BADGE_STYLES: Record<
  string,
  { codeBg: string; pill: string; accentBorder: string }
> = {
  SSE: {
    codeBg: "bg-[#0066FF] text-white",
    pill: "bg-[#EBF3FF] text-[#0066FF] border-[#0066FF]/25",
    accentBorder: "border-l-[#0066FF]",
  },
  CYB: {
    codeBg: "bg-[#B45309] text-white",
    pill: "bg-amber-50 text-amber-800 border-amber-200",
    accentBorder: "border-l-[#B45309]",
  },
  HMS: {
    codeBg: "bg-[#0F766E] text-white",
    pill: "bg-teal-50 text-teal-800 border-teal-200",
    accentBorder: "border-l-[#0F766E]",
  },
  SS: {
    codeBg: "bg-indigo-600 text-white",
    pill: "bg-indigo-50 text-indigo-700 border-indigo-200",
    accentBorder: "border-l-indigo-600",
  },
  WS: {
    codeBg: "bg-[#0284C7] text-white",
    pill: "bg-sky-50 text-sky-800 border-sky-200",
    accentBorder: "border-l-[#0284C7]",
  },
};

export function TechnicalSessionCard({
  session,
  sessionIndex,
  isExpanded,
  onToggleExpand,
}: TechnicalSessionCardProps) {
  const { prefersReduced } = useMotionSafe();
  const style = TRACK_BADGE_STYLES[session.track] || TRACK_BADGE_STYLES.SSE;
  const paperCount = (session.papers || []).length;

  return (
    <div
      className={cn(
        "rounded-2xl bg-white border border-l-4 transition-all overflow-hidden",
        style.accentBorder,
        isExpanded
          ? "border-[#0066FF]/35 shadow-sm"
          : "border-slate-200/90 hover:border-[#0066FF]/35 shadow-xs hover:shadow-md"
      )}
    >
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        className="group w-full text-left p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-[#EBF3FF]/35 transition-colors focus:outline-none"
      >
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "px-2.5 py-0.5 rounded-md text-xs font-bold font-mono tracking-tight",
                style.codeBg
              )}
            >
              {session.code}
            </span>
            <span
              className={cn(
                "px-2.5 py-0.5 rounded-md border text-xs font-semibold",
                style.pill
              )}
            >
              {session.trackName}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
              <Calendar className="size-3.5 text-[#0066FF]" />
              {session.dayLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium font-mono text-slate-600">
              <Clock className="size-3.5 text-[#0066FF]" />
              {session.timeSlot}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
              <MapPin className="size-3.5 text-[#0066FF]" />
              {session.room}
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-[#0066FF] transition-colors tracking-tight leading-snug">
            {session.title}
          </h3>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-3.5 text-[#0066FF]" />
              <strong className="text-slate-800">Chair:</strong> {session.chair}
            </span>
            {session.coChair && (
              <span>
                <strong className="text-slate-800">Co-Chair:</strong>{" "}
                {session.coChair}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
          <span className="px-2.5 py-1 rounded-lg border border-[#0066FF]/20 bg-[#EBF3FF]/70 text-[#0066FF] text-xs font-bold tabular-nums">
            {paperCount} {paperCount === 1 ? "Slot" : "Slots"}
          </span>
          <motion.span
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={SPRING_PILL}
            className={cn(
              "size-8 rounded-full flex items-center justify-center border transition-colors",
              isExpanded
                ? "bg-[#0066FF] border-[#0066FF] text-white shadow-xs shadow-[#0066FF]/25"
                : "bg-white border-slate-200 text-slate-500 group-hover:border-[#0066FF]/40 group-hover:bg-[#EBF3FF] group-hover:text-[#0066FF]"
            )}
          >
            <ChevronDown className="size-4" />
          </motion.span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={prefersReduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={ACCORDION_TRANSITION}
            className="overflow-hidden"
          >
            <div className="border-t border-slate-200/80 bg-[#F8FAFC] divide-y divide-slate-200/70">
              {(session.papers || []).map((paper, pIdx) => (
                <div
                  key={paper.id || pIdx}
                  {...(typeof sessionIndex === "number"
                    ? subItemAttr(["sessions", sessionIndex, "papers", pIdx])
                    : {})}
                  className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-[#EBF3FF]/30 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold font-mono text-[#0066FF] bg-[#EBF3FF]/70 px-2 py-0.5 rounded-md border border-[#0066FF]/20">
                        {paper.id}
                      </span>
                      <span className="font-semibold text-slate-900 text-xs sm:text-sm leading-snug">
                        {paper.title}
                      </span>
                    </div>
                    <p className="text-slate-600 flex items-center gap-1.5">
                      <BookOpen className="size-3.5 text-[#0066FF] shrink-0" />
                      <span>{paper.authors}</span>
                    </p>
                  </div>
                  <span className="font-semibold font-mono text-slate-700 bg-white px-2.5 py-1 rounded-md border border-slate-200 self-start sm:self-center shrink-0">
                    {paper.time}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
