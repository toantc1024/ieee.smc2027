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
  indexingDescription = "Accepted and presented papers are submitted for inclusion in IEEE Xplore upon IEEE quality review, and indexed in Scopus, EI Compendex, and Web of Science.",
  indexingBadges = DEFAULT_INDEXING_BADGES,
}: ConferenceHighlightsProps) {
  const statList = Array.isArray(items) ? items : [];
  const badgeList = Array.isArray(indexingBadges) ? indexingBadges : [];

  return (
    <SectionContainer id="highlights" fullWidthBg="bg-white">
      {statList.length === 0 ? (
        <div className="py-6">
          <div className="rounded-lg border border-dashed border-[#BFD5EA] bg-[#F4F8FD] p-5 text-center text-sm text-[#52739C]">
            No highlight statistics added yet.
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#D4E4F2]">
          {statList.map((stat, i) => (
            <div
              key={i}
              {...subItemAttr(["items", i])}
              className={`py-5 flex flex-col justify-between ${
                i === 0
                  ? "pr-4 sm:pr-6"
                  : i === statList.length - 1
                    ? "pl-4 sm:pl-6"
                    : "px-4 sm:px-6"
              }`}
            >
              <div>
                <span className="tabular-nums text-2xl sm:text-3xl font-bold text-[#00629B] tracking-[-0.025em] leading-none block">
                  {stat.value}
                </span>
                <span className="text-sm sm:text-[15px] font-bold text-[#004B87] mt-1.5 block leading-snug">
                  {stat.label}
                </span>
              </div>
              <span className="text-xs text-[#52739C] mt-1 block leading-relaxed">
                {stat.sub}
              </span>
            </div>
          ))}
        </div>
      )}

      {showIndexingBanner && (
        <div className="border-t border-[#D4E4F2] bg-[#F4F8FD] -mx-[var(--site-px)] lg:-mx-[var(--site-px-lg)] px-[var(--site-px)] lg:px-[var(--site-px-lg)] py-3.5">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3">
            <div className="space-y-0.5 max-w-[68ch]">
              <h3 className="text-xs sm:text-sm font-bold text-[#004B87]">
                {indexingTitle}
              </h3>
              <p className="text-xs text-[#3B5F8A] leading-relaxed">
                {indexingDescription}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {badgeList.map((badge, bIdx) => (
                <div
                  key={bIdx}
                  {...subItemAttr(["indexingBadges", bIdx])}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white text-[#004B87] border border-[#BFD5EA] rounded text-xs font-semibold"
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
