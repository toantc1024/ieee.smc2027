"use client";

import React, { useContext } from "react";
import { motion } from "motion/react";
import { CheckCircle2, BookOpen, Globe, Award, Layers } from "lucide-react";
import { CONFERENCE_STATS } from "@/data/conference";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { NumberTicker } from "@/components/ui/number-ticker";
import {
  BuilderBlockContext,
  subItemAttr,
} from "@/modules/website-builder/utils/sub-item-path";
import {
  StaggerGroup,
  StaggerItem,
  SPRING_LIFT,
} from "@/components/motion/motion-primitives";

export interface IndexingBadgeItem {
  label: string;
  iconType: "xplore" | "scopus" | "ei" | "wos";
}

export const DEFAULT_INDEXING_BADGES: IndexingBadgeItem[] = [
  { label: "IEEE Xplore", iconType: "xplore" },
  { label: "Scopus", iconType: "scopus" },
  { label: "EI Compendex", iconType: "ei" },
  { label: "Web of Science", iconType: "wos" },
];

export interface ConferenceHighlightsProps {
  items?: typeof CONFERENCE_STATS;
  showIndexingBanner?: boolean;
  indexingTitle?: string;
  indexingDescription?: string;
  indexingBadges?: IndexingBadgeItem[];
}

function renderCleanIndexingIcon(iconType: IndexingBadgeItem["iconType"]) {
  switch (iconType) {
    case "scopus":
      return <Globe className="w-3.5 h-3.5 text-amber-600 shrink-0" />;
    case "ei":
      return <Layers className="w-3.5 h-3.5 text-teal-600 shrink-0" />;
    case "wos":
      return <Award className="w-3.5 h-3.5 text-indigo-600 shrink-0" />;
    default:
      return <BookOpen className="w-3.5 h-3.5 text-[#00629B] shrink-0" />;
  }
}

function parseLeadingNumber(raw: string): { num: number; suffix: string } | null {
  const match = String(raw || "")
    .trim()
    .match(/^(\d+)(\+?)$/);
  if (!match) return null;
  return { num: Number(match[1]), suffix: match[2] || "" };
}

export function ConferenceHighlights({
  items = CONFERENCE_STATS,
  showIndexingBanner = true,
  indexingTitle = "Proceedings & Global Indexing",
  indexingDescription = "Eligible upon IEEE quality review",
  indexingBadges = DEFAULT_INDEXING_BADGES,
}: ConferenceHighlightsProps) {
  const builderCtx = useContext(BuilderBlockContext);
  const statList = Array.isArray(items) ? items : [];
  const badgeList = Array.isArray(indexingBadges) ? indexingBadges : [];

  return (
    <SectionContainer id="highlights" fullWidthBg="bg-white">
      <div className="py-7 sm:py-9 space-y-5">
        {statList.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm text-slate-500">
            No highlight statistics configured.
          </div>
        ) : (
          <StaggerGroup className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {statList.map((stat, i) => {
              const parsed = parseLeadingNumber(stat.value);
              return (
                <StaggerItem key={i}>
                  <motion.div
                    {...subItemAttr(["items", i])}
                    whileHover={{ y: -2 }}
                    transition={SPRING_LIFT}
                    className="h-full rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/90 hover:border-[#115eff]/40 p-4 sm:p-5 shadow-2xs hover:shadow-md transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <div className="tabular-nums text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-[-0.03em] leading-none">
                        {parsed ? (
                          <>
                            <NumberTicker
                              value={parsed.num}
                              isEditor={Boolean(builderCtx)}
                              className="text-slate-900"
                            />
                            {parsed.suffix && (
                              <span className="text-[#115eff]">{parsed.suffix}</span>
                            )}
                          </>
                        ) : (
                          <span>{stat.value}</span>
                        )}
                      </div>
                      <div className="text-sm sm:text-[15px] font-bold text-slate-800 mt-2 leading-snug">
                        {stat.label}
                      </div>
                    </div>
                    <div className="text-xs font-medium text-slate-500 mt-1.5">
                      {stat.sub}
                    </div>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        )}

        {showIndexingBanner && badgeList.length > 0 && (
          <div className="rounded-2xl bg-slate-900 text-white px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-white font-bold">{indexingTitle}:</span>
              {indexingDescription && (
                <span className="text-slate-300 hidden sm:inline">
                  {indexingDescription}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {badgeList.map((badge, bIdx) => (
                <div
                  key={bIdx}
                  {...subItemAttr(["indexingBadges", bIdx])}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white text-slate-900 text-xs font-bold shadow-2xs"
                >
                  {renderCleanIndexingIcon(badge.iconType)}
                  <span>{badge.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </SectionContainer>
  );
}

export default ConferenceHighlights;
