"use client";

import React, { useState } from "react";
import { Search, Layers, Cpu, Users, X, Download } from "lucide-react";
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
    const iconClass = isActive ? "w-4 h-4 text-[#00629B]" : "w-4 h-4 text-[#52739C]";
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

  const handleDownloadTopicsCsv = () => {
    if (typeof window === "undefined" || safePillars.length === 0) return;
    const rows = ["Pillar Code,Pillar Title,Topic Code,Category,Topic Name"];
    safePillars.forEach((p) => {
      (p.topics || []).forEach((t) => {
        const esc = (s: string) => `"${String(s || "").replace(/"/g, '""')}"`;
        rows.push([esc(p.code), esc(p.title), esc(t.code), esc(t.category), esc(t.name)].join(","));
      });
    });
    const blob = new Blob([rows.join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ieee-smc-2027-technical-tracks.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <SectionContainer id="tracks" fullWidthBg="bg-[#F4F8FD]">
      <div className="pt-7 sm:pt-9 pb-4 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] leading-tight text-[#004B87]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#52739C] pointer-events-none" />
            <input
              type="search"
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 h-9 text-xs sm:text-sm bg-white border border-[#BFD5EA] rounded-md focus:outline-none focus:border-[#00629B] transition-colors text-[#004B87] placeholder:text-[#7B99BD]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear track search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#52739C] hover:text-[#004B87] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {safePillars.length > 0 && (
            <button
              type="button"
              onClick={handleDownloadTopicsCsv}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-md bg-white hover:bg-[#EBF4FB] border border-[#BFD5EA] hover:border-[#00629B] text-[#00629B] text-xs font-semibold transition-colors cursor-pointer shrink-0"
              title="Download full topic list CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}
        </div>
      </div>

      {safePillars.length === 0 ? (
        <div className="pb-8">
          <div className="py-8 text-center text-sm text-[#52739C] bg-white border border-dashed border-[#BFD5EA] rounded-lg">
            No technical tracks configured yet.
          </div>
        </div>
      ) : (
        <div className="pb-7 sm:pb-9 space-y-4">
          {/* Compact 3-Pillar Selector Tabs */}
          <div className="grid grid-cols-1 md:grid-cols-3 bg-white border border-[#D4E4F2] rounded-lg overflow-hidden divide-y md:divide-y-0 md:divide-x divide-[#D4E4F2]">
            {safePillars.map((pillar, idx) => {
              const isActive = idx === activePillarIdx;
              return (
                <button
                  key={`${pillar.id}-${idx}`}
                  type="button"
                  {...subItemAttr(["pillars", idx])}
                  onClick={() => setRequestedPillarIdx(idx)}
                  className={`px-4 py-3.5 text-left transition-colors relative cursor-pointer ${
                    isActive
                      ? "bg-[#EBF4FB] text-[#004B87]"
                      : "bg-white hover:bg-[#F7FAFE] text-[#2A4D77]"
                  }`}
                >
                  {isActive && (
                    <div className="absolute top-0 left-0 right-0 h-[3px] bg-[#00629B]" />
                  )}

                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5">
                      {getPillarIcon(pillar, isActive)}
                      <span
                        className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded ${
                          isActive
                            ? "bg-[#00629B] text-white"
                            : "bg-[#EEF5FC] text-[#00629B]"
                        }`}
                      >
                        {pillar.code}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-[11px] text-[#52739C]">
                      {(pillar.topics || []).length} topics
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-bold tracking-tight text-[#004B87]">
                    {pillar.title}
                  </h3>

                  <p className="mt-0.5 text-xs text-[#3B5F8A] line-clamp-1 leading-relaxed">
                    {pillar.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Pillar Topic Index */}
          <div>
            {activePillar?.description && (
              <p className="mb-3 text-xs sm:text-sm text-[#3B5F8A] max-w-[76ch] leading-relaxed">
                {activePillar.description}
              </p>
            )}

            {filteredTopics.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#52739C] bg-white border border-dashed border-[#BFD5EA] rounded-lg">
                No topics matched &ldquo;{searchQuery}&rdquo; in this pillar.
              </div>
            ) : (
              <div className="max-h-[420px] overflow-y-auto pr-1 tracks-scroll-container">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {filteredTopics.map(({ topic, origIndex }) => (
                    <div
                      key={`${topic.code}-${origIndex}`}
                      {...subItemAttr([
                        "pillars",
                        activePillarIdx,
                        "topics",
                        origIndex,
                      ])}
                      className="p-3 sm:p-3.5 bg-white hover:border-[#00629B] border border-[#D4E4F2] rounded-md transition-colors flex flex-col justify-between group"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono tabular-nums text-[11px] font-bold text-[#00629B]">
                          {topic.code}
                        </span>
                        <span className="text-[10.5px] font-medium px-1.5 py-0.5 bg-[#F2F7FC] text-[#3B5F8A] rounded truncate max-w-[65%]">
                          {topic.category}
                        </span>
                      </div>

                      <h4 className="text-xs sm:text-sm font-semibold text-[#004B87] group-hover:text-[#00629B] transition-colors leading-snug">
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
