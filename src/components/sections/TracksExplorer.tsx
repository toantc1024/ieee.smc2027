"use client";

import React, { useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";
import {
  Search,
  LayoutGrid,
  Layers,
  Cpu,
  ShieldCheck,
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
  iconType?: "systems" | "cybernetics" | "humans" | "cpu" | "shield" | "brain";
}

export interface TracksExplorerProps {
  pillars?: EditableTrackPillar[];
  title?: string;
  subtitle?: string;
  searchPlaceholder?: string;
  compactPreview?: boolean;
}

export function TracksExplorer({
  pillars,
  title = "Technical Tracks & 69 CFP Topics",
  subtitle = "Filter 69 topics across 3 IEEE SMC pillars or select any topic to copy its code and start your submission.",
  searchPlaceholder = "Search all 69 topics across SSE, CYB & HMS...",
  compactPreview = false,
}: TracksExplorerProps) {
  const builderCtx = useContext(BuilderBlockContext);

  const safePillars = useMemo(
    () => (Array.isArray(pillars) ? pillars : TECHNICAL_TRACKS),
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
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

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
    activeSubIndex !== null ? String(activeSubIndex) : selectedTab;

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

  const activePillar = useMemo(() => {
    if (resolvedTab === "all") return null;
    const idx = Math.max(0, Math.min(Number(resolvedTab) || 0, safePillars.length - 1));
    return safePillars[idx] || null;
  }, [resolvedTab, safePillars]);

  const visibleItems = useMemo(() => {
    if (resolvedTab === "all") {
      return perPillarMatches.flat();
    }
    const idx = Math.max(0, Math.min(Number(resolvedTab) || 0, safePillars.length - 1));
    return perPillarMatches[idx] || [];
  }, [resolvedTab, perPillarMatches, safePillars.length]);

  const isCompactMode = Boolean(compactPreview);

  const canCollapseHomepage =
    isCompactMode &&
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
    const key = (pillar.iconType || pillar.id || pillar.code || "").toLowerCase();
    if (key.includes("shield")) return ShieldCheck;
    if (key.includes("cpu") || key.includes("cyb")) return Cpu;
    if (key.includes("brain") || key.includes("hum") || key.includes("hms"))
      return Users;
    return Layers;
  };

  const triggerCopyCode = (codeText: string, keyId: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(codeText).catch(() => {});
    }
    setCopiedKey(keyId);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === keyId ? null : prev));
    }, 1800);
  };

  const handleCopySelectedTopic = () => {
    if (!selectedTopic) return;
    const code = selectedTopic.topic.code || selectedTopic.pillarCode;
    triggerCopyCode(`${code}: ${selectedTopic.topic.name}`, "selected-bar");
  };

  return (
    <SectionContainer id="tracks" fullWidthBg="bg-[#F8FAFC]">
      <ViewportReveal className="py-7 sm:py-10 space-y-4">
        {/* Header & Cross-Pillar Instant Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3.5">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#023051]">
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
              id="cfp-topic-search"
              name="topicSearch"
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
              className="w-full pl-9.5 pr-8.5 h-10 text-xs sm:text-sm bg-white border border-slate-200/90 rounded-xl shadow-2xs focus:outline-none focus:border-[#023051] focus:ring-2 focus:ring-[#023051]/15 transition-all text-[#023051] placeholder:text-slate-400"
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

        {/* Clean Editorial CFP Pillar Tabs — All Pillars First */}
        <LayoutGroup id="cfp-pillar-tabs">
          <div
            role="tablist"
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={resolvedTab === "all"}
              onClick={() => setSelectedTab("all")}
              className={cn(
                "relative z-10 inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-[13px] font-bold transition-colors cursor-pointer select-none",
                resolvedTab === "all"
                  ? "text-white"
                  : "text-slate-600 hover:text-[#023051] hover:bg-slate-100/80"
              )}
            >
              {resolvedTab === "all" && (
                <motion.span
                  layoutId="tracks-active-pillar-pill"
                  transition={SPRING_PILL}
                  className="absolute inset-0 -z-10 rounded-xl bg-[#023051] shadow-md shadow-[#023051]/25"
                />
              )}
              <LayoutGrid
                className={cn(
                  "w-3.5 h-3.5 shrink-0",
                  resolvedTab === "all" ? "text-white" : "text-slate-500"
                )}
              />
              <span>All Pillars</span>
              <span
                className={cn(
                  "px-1.5 py-0.5 rounded-md text-[11px] tabular-nums",
                  resolvedTab === "all"
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                )}
              >
                {totalMatches}
              </span>
            </button>

            {safePillars.map((pillar, idx) => {
              const tabId = String(idx);
              const isActive = resolvedTab === tabId;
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
                      : "text-slate-600 hover:text-[#023051] hover:bg-slate-100/80"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="tracks-active-pillar-pill"
                      transition={SPRING_PILL}
                      className="absolute inset-0 -z-10 rounded-xl bg-[#023051] shadow-md shadow-[#023051]/25"
                    />
                  )}
                  <Icon
                    className={cn(
                      "w-3.5 h-3.5 shrink-0",
                      isActive ? "text-white" : "text-slate-500"
                    )}
                  />
                  <span>
                    {pillar.code} · {pillar.title}
                  </span>
                  <span
                    className={cn(
                      "px-1.5 py-0.5 rounded-md text-[11px] tabular-nums",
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
          </div>
        </LayoutGroup>

        {activePillar && (activePillar.subtitle || activePillar.description) && (
          <div className="rounded-xl bg-white border border-slate-200/85 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-[#023051]">
                {activePillar.code}
              </span>
              {activePillar.subtitle && (
                <span className="font-semibold text-[#023051]">
                  {activePillar.subtitle}
                </span>
              )}
            </div>
            {activePillar.description && (
              <span className="text-slate-600">{activePillar.description}</span>
            )}
          </div>
        )}

        {/* Crisp Active Blue Selected-Topic Apply Card */}
        <AnimatePresence initial={false}>
          {selectedTopic && (
            <motion.div
              key="selected-topic-bar"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="rounded-2xl bg-[#E8EFF5] border border-[#023051]/30 text-[#023051] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="px-2.5 py-0.5 rounded-md bg-[#023051] text-white text-xs font-bold shrink-0 shadow-2xs">
                  {selectedTopic.topic.code || selectedTopic.pillarCode}
                </span>
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-bold text-[#023051]">
                    {selectedTopic.topic.name}
                  </div>
                  <div className="text-xs font-medium text-[#023051]">
                    {selectedTopic.pillarCode} · {selectedTopic.pillarTitle}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopySelectedTopic}
                  className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-lg bg-white hover:bg-white/80 border border-[#023051]/25 text-xs font-semibold text-[#023051] shadow-2xs transition-colors cursor-pointer"
                >
                  {copiedKey === "selected-bar" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#023051]" />
                  )}
                  <span>{copiedKey === "selected-bar" ? "Copied" : "Copy Code"}</span>
                </button>
                <a
                  href="/templates/IEEE-SMC-2027-LaTeX-Template.zip"
                  download
                  className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-lg bg-white hover:bg-white/80 border border-[#023051]/20 text-xs font-semibold text-slate-700 hover:text-[#023051] shadow-2xs transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-[#023051]" />
                  <span>LaTeX</span>
                </a>
                <Link
                  href="/submissions#cfp"
                  className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-lg bg-[#023051] hover:bg-[#03406B] text-white text-xs font-bold shadow-sm shadow-[#023051]/20 transition-colors"
                >
                  <span>Apply to This Topic</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedTopic(null)}
                  aria-label="Clear selected topic"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-[#023051] hover:bg-[#023051]/10 transition-colors cursor-pointer"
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
              className="text-xs font-bold text-[#023051] hover:text-[#03406B] hover:underline cursor-pointer"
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
                  const topicCode = topic.code || pillar.code;
                  const cardKey = `${pillar.code}-${topic.code || origIndex}`;
                  const isSelected =
                    selectedTopic?.pillarCode === pillar.code &&
                    selectedTopic?.topic.name === topic.name;
                  const isCodeCopied = copiedKey === cardKey;

                  return (
                    <div
                      key={cardKey}
                      {...subItemAttr(["pillars", pIdx, "topics", origIndex])}
                      className={cn(
                        "group rounded-xl border bg-white transition-all duration-150 flex items-center justify-between gap-1.5 px-2.5 py-2",
                        isSelected
                          ? "border-[#023051] ring-2 ring-[#023051]/15 bg-[#E8EFF5]/55"
                          : "border-slate-200/85 shadow-2xs hover:shadow-xs hover:border-[#023051]/45"
                      )}
                    >
                      <button
                        type="button"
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
                        className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer focus:outline-none"
                      >
                        <span
                          className={cn(
                            "w-1.5 h-4.5 rounded-full shrink-0 transition-all group-hover:scale-y-110",
                            isSelected
                              ? "bg-[#023051]"
                              : "bg-slate-300 group-hover:bg-[#023051]"
                          )}
                        />
                        <span className="text-[13.5px] sm:text-sm font-semibold text-[#023051] group-hover:text-[#023051] leading-snug">
                          {topic.name}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          triggerCopyCode(`${topicCode}: ${topic.name}`, cardKey)
                        }
                        title={`Copy ${topicCode}`}
                        aria-label={`Copy topic code ${topicCode}`}
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold border shrink-0 transition-colors cursor-pointer",
                          isCodeCopied
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : isSelected
                              ? "bg-[#023051] text-white border-[#023051]"
                              : "bg-slate-50 text-slate-600 border-slate-200/85 group-hover:bg-[#E8EFF5] group-hover:text-[#023051] group-hover:border-[#023051]/30"
                        )}
                      >
                        <span>{topicCode}</span>
                        {isCodeCopied ? (
                          <Check className="w-2.5 h-2.5" />
                        ) : (
                          <Copy className="w-2.5 h-2.5 opacity-60 group-hover:opacity-100" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            {canCollapseHomepage && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs font-medium text-slate-500">
                  {activePillar
                    ? isHomepageExpanded
                      ? `Showing all ${visibleItems.length} topics in ${activePillar.title}`
                      : `Showing ${displayedItems.length} of ${visibleItems.length} topics in ${activePillar.title}`
                    : isHomepageExpanded
                      ? `Showing all ${visibleItems.length} official CFP topics`
                      : `Showing ${displayedItems.length} of ${totalMatches} official CFP topics`}
                </span>
                <button
                  type="button"
                  onClick={() => setIsHomepageExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white text-xs font-bold shadow-xs shadow-[#023051]/20 transition-colors cursor-pointer"
                >
                  <span>
                    {isHomepageExpanded
                      ? "Show Compact Preview"
                      : activePillar
                        ? `Show All ${visibleItems.length} Topics`
                        : `Show All ${totalMatches} CFP Topics`}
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
