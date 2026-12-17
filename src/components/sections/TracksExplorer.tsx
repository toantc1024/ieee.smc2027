"use client";

import React, { useState } from "react";
import { Search, Layers, Cpu, Users, X } from "lucide-react";
import { TECHNICAL_TRACKS, type TrackPillar } from "@/data/conference";
import { SectionContainer } from "@/components/layout/SectionContainer";
import {
  subItemAttr,
  useActiveBuilderSubIndex,
} from "@/modules/website-builder/utils/sub-item-path";

export interface EditableTrackPillar extends Omit<TrackPillar, "id"> {
  id: string;
  iconType?: "systems" | "cybernetics" | "humans";
}

export interface TracksExplorerProps {
  pillars?: EditableTrackPillar[];
  title?: string;
  subtitle?: string;
  searchPlaceholder?: string;
}

export function TracksExplorer({
  pillars = TECHNICAL_TRACKS,
  title = "Technical Tracks & Core Pillars",
  subtitle = "Systems Science & Engineering • Cybernetics • Human–Machine Systems",
  searchPlaceholder = "Search topics, keywords, or track codes...",
}: TracksExplorerProps) {
  const safePillars = Array.isArray(pillars) ? pillars : [];
  const [requestedPillarIdx, setRequestedPillarIdx] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const activeSubIndex = useActiveBuilderSubIndex("pillars", safePillars.length);
  const [lastBuilderIdx, setLastBuilderIdx] = useState<number | null>(null);

  if (activeSubIndex !== lastBuilderIdx) {
    setLastBuilderIdx(activeSubIndex);
    if (activeSubIndex !== null) {
      setRequestedPillarIdx(activeSubIndex);
    }
  }

  const activePillarIdx =
    activeSubIndex !== null
      ? activeSubIndex
      : Math.max(
          0,
          Math.min(requestedPillarIdx, Math.max(0, safePillars.length - 1))
        );
  const activePillar = safePillars[activePillarIdx];

  const filteredTopics = (activePillar?.topics || [])
    .map((topic, origIndex) => ({ topic, origIndex }))
    .filter(({ topic }) => {
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return (
        topic.name.toLowerCase().includes(query) ||
        topic.code.toLowerCase().includes(query) ||
        topic.category.toLowerCase().includes(query)
      );
    });

  const getPillarIcon = (pillar: EditableTrackPillar, isActive: boolean) => {
    const key = pillar.iconType || pillar.id;
    const iconClass = isActive ? "w-4 h-4 text-[#115eff]" : "w-4 h-4 text-slate-400";
    switch (key) {
      case "systems":
        return <Layers className={iconClass} />;
      case "cybernetics":
        return <Cpu className={iconClass} />;
      case "humans":
        return <Users className={iconClass} />;
      default:
        return <Layers className={iconClass} />;
    }
  };

  return (
    <SectionContainer id="tracks" fullWidthBg="bg-slate-50">
      <div className="px-4 sm:px-6 pt-12 sm:pt-16 pb-7 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.025em] leading-[1.15] text-slate-900">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        <div className="relative w-full lg:w-96 shrink-0">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="search"
            aria-label={searchPlaceholder}
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#115eff] transition-colors text-slate-900 placeholder:text-slate-400 shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear track search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {safePillars.length === 0 ? (
        <div className="px-6 pb-12">
          <div className="py-10 text-center text-sm text-slate-500 bg-white border border-dashed border-slate-300 rounded-xl">
            No technical tracks configured yet.
          </div>
        </div>
      ) : (
        <div className="px-4 sm:px-6 pb-12 sm:pb-16 space-y-6">
          {/* 3-Pillar Selector Tabs */}
          <div className="grid grid-cols-1 md:grid-cols-3 bg-white border border-slate-200 rounded-xl overflow-hidden divide-y md:divide-y-0 md:divide-x divide-slate-200 shadow-2xs">
            {safePillars.map((pillar, idx) => {
              const isActive = idx === activePillarIdx;
              return (
                <button
                  key={`${pillar.id}-${idx}`}
                  type="button"
                  {...subItemAttr(["pillars", idx])}
                  onClick={() => setRequestedPillarIdx(idx)}
                  className={`px-5 sm:px-6 py-5 text-left transition-colors relative cursor-pointer ${
                    isActive
                      ? "bg-blue-50/50 text-slate-900"
                      : "bg-white hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  {isActive && (
                    <div className="absolute top-0 left-0 right-0 h-[3px] bg-[#115eff]" />
                  )}

                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2">
                      {getPillarIcon(pillar, isActive)}
                      <span
                        className={`font-mono text-xs font-semibold px-2 py-0.5 rounded-md ${
                          isActive
                            ? "bg-[#115eff] text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {pillar.code}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-xs text-slate-500">
                      {(pillar.topics || []).length} topics
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
                    {pillar.title}
                  </h3>

                  <p className="mt-1 text-xs sm:text-[13px] text-slate-600 line-clamp-2 leading-relaxed">
                    {pillar.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Pillar Topic Index */}
          <div>
            {activePillar?.description && (
              <p className="mb-5 text-sm text-slate-600 max-w-[74ch] leading-relaxed">
                {activePillar.description}
              </p>
            )}

            {filteredTopics.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500 bg-white border border-dashed border-slate-300 rounded-xl">
                No topics matched &ldquo;{searchQuery}&rdquo; in this pillar.
              </div>
            ) : (
              <div className="max-h-[480px] overflow-y-auto pr-1.5 tracks-scroll-container">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {filteredTopics.map(({ topic, origIndex }) => (
                    <div
                      key={`${topic.code}-${origIndex}`}
                      {...subItemAttr([
                        "pillars",
                        activePillarIdx,
                        "topics",
                        origIndex,
                      ])}
                      className="p-4 sm:p-5 bg-white hover:border-[#115eff] border border-slate-200 rounded-lg shadow-2xs transition-colors flex flex-col justify-between group"
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono tabular-nums text-xs font-bold text-[#115eff]">
                          {topic.code}
                        </span>
                        <span className="text-[11px] font-medium px-2 py-0.5 bg-slate-100 text-slate-600 rounded truncate max-w-[65%]">
                          {topic.category}
                        </span>
                      </div>

                      <h4 className="text-sm sm:text-[15px] font-semibold text-slate-900 group-hover:text-[#115eff] transition-colors leading-snug">
                        {topic.name}
                      </h4>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </SectionContainer>
  );
}
