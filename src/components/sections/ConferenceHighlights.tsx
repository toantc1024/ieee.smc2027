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
  iconType?: "xplore" | "scopus" | "ei" | "wos";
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

function resolveIndexingIcon(badge: IndexingBadgeItem) {
  const key = (badge.iconType || badge.label || "").toLowerCase();
  if (key.includes("scopus")) {
    return <Globe className="w-3.5 h-3.5 text-[#023051] shrink-0" />;
  }
  if (key.includes("ei") || key.includes("compendex")) {
    return <Layers className="w-3.5 h-3.5 text-[#023051] shrink-0" />;
  }
  if (key.includes("wos") || key.includes("science")) {
    return <Award className="w-3.5 h-3.5 text-[#023051] shrink-0" />;
  }
  return <BookOpen className="w-3.5 h-3.5 text-[#023051] shrink-0" />;
}

const CONCISE_INDEXING_DESCRIPTION =
  "Accepted and presented papers are submitted for inclusion in IEEE Xplore.";

const LEGACY_VERBOSE_INDEXING_DESCRIPTIONS = new Set([
  "All accepted and presented conference papers are submitted to IEEE Xplore and indexed in major global scientific databases.",
  "Eligible upon IEEE quality review",
]);

function parseLeadingNumber(raw: string): { num: number; suffix: string } | null {
  const match = String(raw || "")
    .trim()
    .match(/^(\d+)(\+?)$/);
  if (!match) return null;
  return { num: Number(match[1]), suffix: match[2] || "" };
}

function formatStatTextValue(raw: string): string {
  return String(raw || "")
    .trim()
    .replace(/^([A-Za-z]+)\s*(\d)/, "$1 $2");
}

function normalizeIndexingDescription(raw?: string): string {
  if (raw === undefined) return CONCISE_INDEXING_DESCRIPTION;
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (LEGACY_VERBOSE_INDEXING_DESCRIPTIONS.has(trimmed)) {
    return CONCISE_INDEXING_DESCRIPTION;
  }
  return trimmed;
}

export function ConferenceHighlights({
  items = CONFERENCE_STATS,
  showIndexingBanner = true,
  indexingTitle = "Global Indexing & Publication",
  indexingDescription = CONCISE_INDEXING_DESCRIPTION,
  indexingBadges = DEFAULT_INDEXING_BADGES,
}: ConferenceHighlightsProps) {
  const builderCtx = useContext(BuilderBlockContext);
  const statList = Array.isArray(items) ? items : [];
  const badgeList = Array.isArray(indexingBadges) ? indexingBadges : [];
  const resolvedIndexingDescription =
    indexingDescription === undefined
      ? CONCISE_INDEXING_DESCRIPTION
      : indexingDescription.trim();

  return (
    <SectionContainer id="highlights" fullWidthBg="bg-white">
      <div className="py-6 sm:py-8 space-y-4">
        {statList.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#023051]/30 bg-[#F8FAFC] p-5 text-center text-sm text-slate-600">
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
                    className="group relative overflow-hidden h-full rounded-2xl bg-gradient-to-b from-white to-[#F8FAFC] hover:from-white hover:to-[#E8EFF5]/75 border border-[#023051]/15 hover:border-[#023051]/40 p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="h-1 w-8 rounded-full bg-[#023051] group-hover:w-12 transition-all mb-3" />
                      <div className="tabular-nums text-3xl sm:text-4xl font-extrabold text-[#023051] tracking-tight leading-none">
                        {parsed ? (
                          <>
                            <NumberTicker
                              value={parsed.num}
                              isEditor={Boolean(builderCtx)}
                              className="text-[#023051] dark:text-[#023051]"
                            />
                            {parsed.suffix && (
                              <span className="text-[#023051]">
                                {parsed.suffix}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="tracking-tight [word-spacing:0.12em]">
                            {formatStatTextValue(stat.value)}
                          </span>
                        )}
                      </div>
                      <div className="text-base sm:text-[17px] font-bold text-[#023051] mt-2.5 leading-snug">
                        {stat.label}
                      </div>
                    </div>
                    <div className="text-[13px] sm:text-sm font-semibold text-slate-500 mt-1.5">
                      {stat.sub}
                    </div>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        )}

        {showIndexingBanner && badgeList.length > 0 && (
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#03406B] via-[#023051] to-[#023051] text-white px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-sm shadow-[#023051]/15">
            <div className="flex items-start sm:items-center gap-2 text-sm sm:text-[15px] font-semibold text-white/95">
              <CheckCircle2 className="w-4 h-4 text-white shrink-0 mt-0.5 sm:mt-0" />
              <p className="leading-snug">
                <span className="text-white font-bold">
                  {indexingTitle}
                  {resolvedIndexingDescription ? ":" : ""}
                </span>
                {resolvedIndexingDescription && (
                  <span className="text-white/90 font-medium ml-1.5">
                    {resolvedIndexingDescription}
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {badgeList.map((badge, bIdx) => (
                <div
                  key={bIdx}
                  {...subItemAttr(["indexingBadges", bIdx])}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white text-[#03406B] text-xs font-bold shadow-2xs"
                >
                  {resolveIndexingIcon(badge)}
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
