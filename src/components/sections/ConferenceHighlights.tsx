"use client";

import React from "react";
import { CONFERENCE_STATS } from "@/data/conference";
import {
  IeeeXploreIcon,
  ScopusIcon,
  EiCompendexIcon,
  WebOfScienceIcon,
} from "@/components/common/ProviderIcons";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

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

function renderBadgeIcon(iconType: IndexingBadgeItem["iconType"]) {
  switch (iconType) {
    case "scopus":
      return <ScopusIcon className="w-4 h-4" />;
    case "ei":
      return <EiCompendexIcon className="w-4 h-4" />;
    case "wos":
      return <WebOfScienceIcon className="w-4 h-4" />;
    default:
      return <IeeeXploreIcon className="w-4 h-4" />;
  }
}

export function ConferenceHighlights({
  items = CONFERENCE_STATS,
  showIndexingBanner = true,
  indexingTitle = "Publication & Global Indexing",
  indexingDescription = "Accepted and presented papers will be published in conference proceedings, eligible for inclusion in IEEE Xplore upon IEEE quality review, and indexed in Scopus, EI Compendex, and Web of Science.",
  indexingBadges = DEFAULT_INDEXING_BADGES,
}: ConferenceHighlightsProps) {
  const statList = Array.isArray(items) ? items : [];
  const badgeList = Array.isArray(indexingBadges) ? indexingBadges : [];

  return (
    <SectionContainer
      id="highlights"
      fullWidthBg="bg-[#003359] text-white"
      borderColor="border-white/15"
    >
      {statList.length === 0 ? (
        <div className="px-4 sm:px-6 py-8">
          <div className="rounded-[4px] border border-dashed border-white/25 p-6 text-center text-sm text-white/75">
            No highlight statistics added yet.
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/15">
          {statList.map((stat, i) => (
            <div
              key={i}
              {...subItemAttr(["items", i])}
              className="px-5 sm:px-6 lg:px-7 py-7 sm:py-8 flex flex-col justify-between"
            >
              <div>
                <span className="tabular-nums text-3xl sm:text-4xl font-bold text-white tracking-[-0.03em] leading-none block">
                  {stat.value}
                </span>
                <span className="text-[15px] sm:text-base font-semibold text-white mt-2.5 block leading-snug">
                  {stat.label}
                </span>
              </div>
              <span className="text-xs sm:text-[13px] text-slate-300 mt-1.5 block leading-relaxed">
                {stat.sub}
              </span>
            </div>
          ))}
        </div>
      )}

      {showIndexingBanner && (
        <div className="border-t border-white/15 bg-[#042440] px-4 sm:px-6 py-5">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
            <div className="space-y-1 max-w-[66ch]">
              <h3 className="text-[13.5px] font-bold text-white">
                {indexingTitle}
              </h3>
              <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                {indexingDescription}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {badgeList.map((badge, bIdx) => (
                <div
                  key={bIdx}
                  {...subItemAttr(["indexingBadges", bIdx])}
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-white text-[#003359] rounded-[4px] text-xs font-bold"
                >
                  {renderBadgeIcon(badge.iconType)}
                  <span>{badge.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}
