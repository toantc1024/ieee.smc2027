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

export function TechnicalSessionCard({
  session,
  sessionIndex,
  isExpanded,
  onToggleExpand,
}: TechnicalSessionCardProps) {
  const { prefersReduced } = useMotionSafe();
  const paperCount = (session.papers || []).length;

  return (
    <div
      className={cn(
        "rounded-2xl bg-white border border-l-4 border-l-[#023051] transition-all overflow-hidden",
        isExpanded
          ? "border-[#023051]/35 shadow-sm"
          : "border-slate-200/90 hover:border-[#023051]/35 shadow-xs hover:shadow-md"
      )}
    >
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        className="group w-full text-left p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/80 transition-colors focus:outline-none"
      >
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-[#023051] text-white text-xs font-bold tracking-tight">
              {session.code}
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-[#023051] border border-slate-200 text-xs font-semibold">
              {session.trackName}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
              <Calendar className="size-3.5 text-[#023051]" />
              {session.dayLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium tabular-nums text-slate-600">
              <Clock className="size-3.5 text-[#023051]" />
              {session.timeSlot}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
              <MapPin className="size-3.5 text-[#023051]" />
              {session.room}
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-[#023051] group-hover:text-[#023051] transition-colors tracking-tight leading-snug">
            {session.title}
          </h3>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-3.5 text-[#023051]" />
              <strong className="text-[#023051]">Chair:</strong> {session.chair}
            </span>
            {session.coChair && (
              <span>
                <strong className="text-[#023051]">Co-Chair:</strong>{" "}
                {session.coChair}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
          <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-bold tabular-nums">
            {paperCount} {paperCount === 1 ? "Slot" : "Slots"}
          </span>
          <motion.span
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={SPRING_PILL}
            className={cn(
              "size-8 rounded-full flex items-center justify-center border transition-colors",
              isExpanded
                ? "bg-[#023051] border-[#023051] text-white shadow-xs shadow-[#023051]/25"
                : "bg-white border-slate-200 text-slate-500 group-hover:border-[#023051]/40 group-hover:bg-[#E8EFF5] group-hover:text-[#023051]"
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
                  className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-slate-100/60 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#023051] bg-white px-2 py-0.5 rounded-md border border-slate-200">
                        {paper.id}
                      </span>
                      <span className="font-semibold text-[#023051] text-xs sm:text-sm leading-snug">
                        {paper.title}
                      </span>
                    </div>
                    <p className="text-slate-600 flex items-center gap-1.5">
                      <BookOpen className="size-3.5 text-[#023051] shrink-0" />
                      <span>{paper.authors}</span>
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums text-[#023051] bg-white px-2.5 py-1 rounded-md border border-slate-200 self-start sm:self-center shrink-0">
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
