"use client";

import React, { useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";
import {
  Search,
  Layers,
  Cpu,
  Users,
  X,
  Check,
  Copy,
  FileText,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TECHNICAL_TRACKS, type TrackPillar, type TrackTopic } from "@/data/conference";
import { SectionContainer } from "@/components/layout/SectionContainer";
import {
  BuilderBlockContext,
  subItemAttr,
  useActiveBuilderSubIndex,
} from "@/modules/website-builder/utils/sub-item-path";
import {
  SPRING_PILL,
  ViewportReveal,
} from "@/components/motion/motion-primitives";

const HOMEPAGE_TOPIC_LIMIT = 12;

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

interface PillarTheme {
  tabBg: string;
  badgeBg: string;
  borderHover: string;
  dot: string;
  accentText: string;
}

function getPillarTheme(idOrCode?: string): PillarTheme {
  const key = (idOrCode || "").toLowerCase();
  if (key.includes("cyb")) {
    return {
      tabBg: "bg-[#B45309]",
      badgeBg: "bg-amber-50 text-amber-800 border-amber-200",
      borderHover: "hover:border-amber-400/80",
      dot: "bg-[#B45309]",
      accentText: "text-[#B45309]",
    };
  }
  if (key.includes("hum") || key.includes("hms")) {
    return {
      tabBg: "bg-[#0F766E]",
      badgeBg: "bg-teal-50 text-teal-800 border-teal-200",
      borderHover: "hover:border-teal-400/80",
      dot: "bg-[#0F766E]",
      accentText: "text-[#0F766E]",
    };
  }
  return {
    tabBg: "bg-[#115EFF]",
    badgeBg: "bg-[#115EFF]/10 text-[#115EFF] border-[#115EFF]/25",
    borderHover: "hover:border-[#115EFF]/60",
    dot: "bg-[#115EFF]",
    accentText: "text-[#115EFF]",
  };
}

export function TracksExplorer({
  pillars = TECHNICAL_TRACKS,
  title = "Technical Tracks & 69 CFP Topics",
  subtitle = "Filter 69 topics across 3 IEEE SMC pillars or select a topic to copy and start your submission.",
  searchPlaceholder = "Search all 69 topics across SSE, CYB & HMS...",
}: TracksExplorerProps) {
  const pathname = usePathname();
  const builderCtx = useContext(BuilderBlockContext);

  const safePillars = useMemo(
    () => (Array.isArray(pillars) && pillars.length > 0 ? pillars : TECHNICAL_TRACKS),
    [pillars]
  );

  const [selectedTab, setSelectedTab] = useState<string>("0");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isHomepageExpanded, setIsHomepageExpanded] = useState<boolean>(false);
  const [selectedTopic, setSelectedTopic] = useState<{
    pillarCode: string;
    pillarTitle: string;
    topic: TrackTopic;
  } | null>(null);
  const [copiedTopic, setCopiedTopic] = useState(false);

  const activeSubIndex = useActiveBuilderSubIndex("pillars", safePillars.length);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("q");
      const pillarParam = params.get("pillar");
      if (q) {
        setSearchQuery(q);
        setSelectedTab("all");
      } else if (pillarParam) {
        const idx = safePillars.findIndex(
          (p) =>
            p.id.toLowerCase() === pillarParam.toLowerCase() ||
            p.code.toLowerCase() === pillarParam.toLowerCase()
        );
        if (idx >= 0) setSelectedTab(String(idx));
      }
    };
    const frame = window.requestAnimationFrame(syncFromUrl);
    window.addEventListener("popstate", syncFromUrl);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("popstate", syncFromUrl);
    };
  }, [safePillars]);

  const effectiveTab =
    activeSubIndex !== null
      ? String(activeSubIndex)
      : searchQuery.trim() && selectedTab !== "all"
        ? selectedTab
        : selectedTab;

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const perPillarMatches = useMemo(() => {
    return safePillars.map((pillar, pIdx) => {
      const topics = (pillar.topics || [])
        .map((topic, origIndex) => ({ topic, origIndex, pillar, pIdx }))
        .filter(({ topic }) => {
          if (!trimmedQuery) return true;
          return (
            topic.name.toLowerCase().includes(trimmedQuery) ||
            topic.code.toLowerCase().includes(trimmedQuery) ||
            (topic.category || "").toLowerCase().includes(trimmedQuery) ||
            pillar.title.toLowerCase().includes(trimmedQuery) ||
            pillar.code.toLowerCase().includes(trimmedQuery)
          );
        });
      return topics;
    });
  }, [safePillars, trimmedQuery]);

  const totalMatches = useMemo(
    () => perPillarMatches.reduce((acc, arr) => acc + arr.length, 0),
    [perPillarMatches]
  );

  const resolvedTab = useMemo(() => {
    if (effectiveTab === "all") return "all";
    const idx = Number(effectiveTab);
    if (
      trimmedQuery &&
      (perPillarMatches[idx]?.length || 0) === 0 &&
      totalMatches > 0
    ) {
      return "all";
    }
    return effectiveTab;
  }, [effectiveTab, trimmedQuery, perPillarMatches, totalMatches]);

  const visibleItems = useMemo(() => {
    if (resolvedTab === "all") {
      return perPillarMatches.flat();
    }
    const idx = Math.max(0, Math.min(Number(resolvedTab) || 0, safePillars.length - 1));
    return perPillarMatches[idx] || [];
  }, [resolvedTab, perPillarMatches, safePillars.length]);

  const canCollapseHomepage =
    pathname === "/" &&
    !trimmedQuery &&
    !builderCtx &&
    visibleItems.length > HOMEPAGE_TOPIC_LIMIT;

  const displayedItems = useMemo(() => {
    if (canCollapseHomepage && !isHomepageExpanded) {
      return visibleItems.slice(0, HOMEPAGE_TOPIC_LIMIT);
    }
    return visibleItems;
  }, [canCollapseHomepage, isHomepageExpanded, visibleItems]);

  const getPillarIcon = (pillar: EditableTrackPillar) => {
    const key = (pillar.iconType || pillar.id || pillar.code).toLowerCase();
    if (key.includes("cyb")) return Cpu;
    if (key.includes("hum") || key.includes("hms")) return Users;
    return Layers;
  };

  const handleCopySelectedTopic = () => {
    if (!selectedTopic) return;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard
        .writeText(`${selectedTopic.pillarCode}: ${selectedTopic.topic.name}`)
        .catch(() => {});
    }
    setCopiedTopic(true);
    setTimeout(() => setCopiedTopic(false), 1800);
  };

  return (
    <SectionContainer id="tracks" fullWidthBg="bg-[#F8FAFC]">
      <ViewportReveal className="py-7 sm:py-10 space-y-4">
        {/* Header & Cross-Pillar Instant Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3.5">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          <div className="relative w-full lg:w-80 shrink-0">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              aria-label="Search all CFP topics"
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value.trim()) {
                  setSelectedTab("all");
                }
              }}
              className="w-full pl-9.5 pr-8.5 h-9.5 text-xs sm:text-sm bg-white border border-slate-200/90 rounded-xl shadow-2xs focus:outline-none focus:border-[#115EFF] focus:ring-2 focus:ring-[#115EFF]/15 transition-all text-slate-900 placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear topic search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Color-Coded CFP Pillar Tabs */}
        <LayoutGroup id="cfp-pillar-tabs">
          <div
            role="tablist"
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs"
          >
            {safePillars.map((pillar, idx) => {
              const tabId = String(idx);
              const isActive = resolvedTab === tabId;
              const theme = getPillarTheme(pillar.code || pillar.id);
              const Icon = getPillarIcon(pillar);
              const count = perPillarMatches[idx]?.length || 0;

              return (
                <button
                  key={pillar.id || idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  {...subItemAttr(["pillars", idx])}
                  onClick={() => setSelectedTab(tabId)}
                  className={cn(
                    "relative z-10 inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-[13px] font-bold transition-colors cursor-pointer select-none",
                    isActive
                      ? "text-white"
                      : "text-slate-700 hover:text-slate-950 hover:bg-slate-50"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="tracks-active-pillar-pill"
                      transition={SPRING_PILL}
                      className={cn("absolute inset-0 -z-10 rounded-xl shadow-sm", theme.tabBg)}
                    />
                  )}
                  <span
                    className={cn(
                      "w-2 h-2 rounded-full shrink-0",
                      isActive ? "bg-white" : theme.dot
                    )}
                  />
                  <Icon className="w-3.5 h-3.5 shrink-0 hidden sm:block" />
                  <span>
                    {pillar.code} · {pillar.title}
                  </span>
                  <span
                    className={cn(
                      "px-1.5 py-0.5 rounded-md text-[11px] font-mono tabular-nums",
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-600"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              role="tab"
              aria-selected={resolvedTab === "all"}
              onClick={() => setSelectedTab("all")}
              className={cn(
                "relative z-10 inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-[13px] font-bold transition-colors cursor-pointer select-none ml-auto",
                resolvedTab === "all"
                  ? "text-white"
                  : "text-slate-600 hover:text-slate-950 hover:bg-slate-50"
              )}
            >
              {resolvedTab === "all" && (
                <motion.span
                  layoutId="tracks-active-pillar-pill"
                  transition={SPRING_PILL}
                  className="absolute inset-0 -z-10 rounded-xl bg-slate-900 shadow-sm"
                />
              )}
              <span>All Pillars</span>
              <span
                className={cn(
                  "px-1.5 py-0.5 rounded-md text-[11px] font-mono tabular-nums",
                  resolvedTab === "all"
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                )}
              >
                {totalMatches}
              </span>
            </button>
          </div>
        </LayoutGroup>

        {/* Quick-Apply Selected Topic Tray */}
        <AnimatePresence initial={false}>
          {selectedTopic && (
            <motion.div
              key="selected-topic-bar"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="rounded-2xl bg-[#07192F] border border-[#115EFF]/35 text-white px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-md"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="px-2 py-0.5 rounded-md bg-[#115EFF] text-white text-xs font-mono font-bold shrink-0">
                  {selectedTopic.pillarCode}
                </span>
                <span className="text-xs sm:text-sm font-bold text-white truncate">
                  {selectedTopic.topic.name}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopySelectedTopic}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-white/10 hover:bg-white/18 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  {copiedTopic ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#60A5FA]" />
                  )}
                  <span>{copiedTopic ? "Copied" : "Copy Topic"}</span>
                </button>
                <a
                  href="/templates/IEEE-SMC-2027-LaTeX-Template.zip"
                  download
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-white/10 hover:bg-white/18 text-xs font-semibold text-white transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-[#60A5FA]" />
                  <span>LaTeX</span>
                </a>
                <Link
                  href="/submissions#cfp"
                  className="inline-flex items-center gap-1 h-8 px-3.5 rounded-lg bg-[#115EFF] hover:bg-[#0B4EE0] text-white text-xs font-bold shadow-xs transition-colors"
                >
                  <span>Apply in This Track</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedTopic(null)}
                  aria-label="Clear selected topic"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Compact 3-Column CFP Topic Grid */}
        {visibleItems.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700">
              No CFP topics matched &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedTab("0");
              }}
              className="text-xs font-bold text-[#115EFF] hover:text-[#0B4EE0] hover:underline cursor-pointer"
            >
              Reset filter &amp; show all topics
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${resolvedTab}-${trimmedQuery}-${canCollapseHomepage ? isHomepageExpanded : "full"}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2"
              >
                {displayedItems.map(({ topic, origIndex, pillar, pIdx }) => {
                  const theme = getPillarTheme(pillar.code || pillar.id);
                  const isSelected =
                    selectedTopic?.pillarCode === pillar.code &&
                    selectedTopic?.topic.name === topic.name;

                  return (
                    <button
                      key={`${pillar.code}-${topic.code || origIndex}`}
                      type="button"
                      {...subItemAttr(["pillars", pIdx, "topics", origIndex])}
                      onClick={() =>
                        setSelectedTopic(
                          isSelected
                            ? null
                            : {
                                pillarCode: pillar.code,
                                pillarTitle: pillar.title,
                                topic,
                              }
                        )
                      }
                      className={cn(
                        "group text-left px-3 py-2 rounded-xl border bg-white transition-all duration-150 flex items-center justify-between gap-2 cursor-pointer",
                        isSelected
                          ? "border-[#115EFF] ring-2 ring-[#115EFF]/15 bg-[#115EFF]/[0.05]"
                          : cn("border-slate-200/85 shadow-2xs hover:shadow-xs", theme.borderHover)
                      )}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={cn(
                            "w-1.5 h-4.5 rounded-full shrink-0 transition-transform group-hover:scale-y-110",
                            theme.dot
                          )}
                        />
                        <span className="text-xs sm:text-[13px] font-semibold text-slate-800 group-hover:text-slate-950 leading-snug">
                          {topic.name}
                        </span>
                      </div>

                      {resolvedTab === "all" ? (
                        <span
                          className={cn(
                            "px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border shrink-0",
                            theme.badgeBg
                          )}
                        >
                          {pillar.code}
                        </span>
                      ) : isSelected ? (
                        <Check className="w-3.5 h-3.5 text-[#115EFF] shrink-0" />
                      ) : null}
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            {canCollapseHomepage && (
              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-xs font-medium text-slate-500">
                  {isHomepageExpanded
                    ? `Showing all ${visibleItems.length} topics`
                    : `Showing ${displayedItems.length} of ${visibleItems.length} topics`}
                </span>
                <button
                  type="button"
                  onClick={() => setIsHomepageExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-xl bg-white hover:bg-[#115EFF]/[0.06] border border-[#115EFF]/30 text-[#115EFF] text-xs font-bold shadow-2xs transition-colors cursor-pointer"
                >
                  <span>
                    {isHomepageExpanded
                      ? "Collapse topics"
                      : `Show all ${visibleItems.length} topics`}
                  </span>
                  {isHomepageExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </ViewportReveal>
    </SectionContainer>
  );
}

export default TracksExplorer;
