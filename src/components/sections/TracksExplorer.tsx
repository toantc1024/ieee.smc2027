"use client";

import React, { useState, useEffect } from "react";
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

  useEffect(() => {
    if (activeSubIndex !== null) {
      setRequestedPillarIdx(activeSubIndex);
    }
  }, [activeSubIndex]);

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
    const iconClass = isActive ? "w-4 h-4 text-sky-300" : "w-4 h-4 text-slate-400";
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
    <SectionContainer
      id="tracks"
      fullWidthBg="bg-[#061A33] text-white"
      borderColor="border-white/12"
    >
      {/* Swiss Dark Technical Directory Header */}
      <div className="px-4 sm:px-6 pt-12 sm:pt-16 pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="w-8 h-[2px] bg-sky-400" />
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-sky-300">
            Scientific Scope
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.025em] leading-[1.15] text-white">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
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
            className="w-full pl-10 pr-9 py-2.5 text-sm bg-white/[0.06] border border-white/16 rounded-[4px] focus:outline-none focus:bg-white/[0.1] focus:border-sky-400 transition-colors text-white placeholder:text-slate-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear track search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {safePillars.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm text-slate-300 border-t border-white/12">
          No technical tracks configured yet.
        </div>
      ) : (
        <>
          {/* 3-Pillar Swiss Architectural Tabs */}
          <div className="grid grid-cols-1 md:grid-cols-3 border-y border-white/12 divide-y md:divide-y-0 md:divide-x divide-white/12">
            {safePillars.map((pillar, idx) => {
              const isActive = idx === activePillarIdx;
              return (
                <button
                  key={`${pillar.id}-${idx}`}
                  type="button"
                  {...subItemAttr(["pillars", idx])}
                  onClick={() => setRequestedPillarIdx(idx)}
                  className={`px-4 sm:px-6 py-6 text-left transition-colors relative cursor-pointer ${
                    isActive
                      ? "bg-white/[0.07] text-white"
                      : "bg-transparent hover:bg-white/[0.035] text-slate-300"
                  }`}
                >
                  {isActive && (
                    <div className="absolute top-0 left-0 right-0 h-[2px] bg-sky-400" />
                  )}

                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2">
                      {getPillarIcon(pillar, isActive)}
                      <span
                        className={`font-mono text-xs font-semibold px-2 py-0.5 rounded-[3px] ${
                          isActive
                            ? "bg-sky-400 text-[#041527]"
                            : "bg-white/10 text-slate-200"
                        }`}
                      >
                        {pillar.code}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-xs text-slate-400">
                      {(pillar.topics || []).length} topics
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold tracking-tight text-white">
                    {pillar.title}
                  </h3>

                  <p className="mt-1 text-xs sm:text-[13px] text-slate-300/90 line-clamp-2 leading-relaxed">
                    {pillar.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Pillar Topic Index */}
          <div className="px-4 sm:px-6 py-8 sm:py-10">
            {activePillar?.description && (
              <p className="mb-6 text-sm text-slate-300 max-w-[74ch] leading-relaxed">
                {activePillar.description}
              </p>
            )}

            {filteredTopics.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-300 border border-dashed border-white/15 rounded-[4px]">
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
                      className="p-4 sm:p-5 bg-white/[0.035] hover:bg-white/[0.075] border border-white/12 hover:border-sky-400/55 rounded-[4px] transition-colors flex flex-col justify-between group"
                    >
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="font-mono tabular-nums text-xs font-semibold text-sky-300">
                          {topic.code}
                        </span>
                        <span className="font-mono text-[11px] px-2 py-0.5 bg-white/[0.07] text-slate-300 rounded-[3px] truncate max-w-[65%]">
                          {topic.category}
                        </span>
                      </div>

                      <h4 className="text-sm sm:text-[15px] font-semibold text-white group-hover:text-sky-200 transition-colors leading-snug">
                        {topic.name}
                      </h4>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </SectionContainer>
  );
}
