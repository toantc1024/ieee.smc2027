"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowUpRight,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import {
  MUST_VISIT_ATTRACTIONS,
  type TouristAttraction,
} from "@/data/conference";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import {
  MotionPillTabs,
  ViewportReveal,
  SPRING_LIFT,
} from "@/components/motion/motion-primitives";

export type AttractionFilterCategory = "all" | "walk" | "culture" | "both";

export interface EditableAttraction extends TouristAttraction {
  filterCategory?: AttractionFilterCategory;
}

const LEGACY_WALK_IDS = new Set([
  "nguyen-hue",
  "post-office",
  "notre-dame",
  "ben-thanh",
  "independence-palace",
  "fine-arts",
]);

const LEGACY_CULTURE_IDS = new Set([
  "fine-arts",
  "war-museum",
  "notre-dame",
  "independence-palace",
]);

const DEFAULT_SEVEN_ATTRACTION_IDS = MUST_VISIT_ATTRACTIONS.map((a) => a.id);

export function inferAttractionFilterCategory(
  item: EditableAttraction
): AttractionFilterCategory {
  if (item.filterCategory) return item.filterCategory;
  const isWalk = LEGACY_WALK_IDS.has(item.id);
  const isCulture = LEGACY_CULTURE_IDS.has(item.id);
  if (isWalk && isCulture) return "both";
  if (isWalk) return "walk";
  if (isCulture) return "culture";
  return "all";
}

export const DEFAULT_EDITABLE_ATTRACTIONS: EditableAttraction[] =
  MUST_VISIT_ATTRACTIONS.slice(0, 6).map((item) => ({
    ...item,
    filterCategory: inferAttractionFilterCategory(item),
  }));

export interface CityAttractionsBlockProps {
  title?: string;
  subtitle?: string;
  attractions?: EditableAttraction[];
  calloutText?: string;
  calloutButtonLabel?: string;
  calloutButtonUrl?: string;
  showCallout?: boolean;
}

export function CityAttractionsBlock({
  title = "Discover Ho Chi Minh City",
  subtitle = "Cultural landmarks within walking or short taxi distance of Sheraton Saigon.",
  attractions,
  calloutText = "Explore visa guidance, airport transfers, and hotel accommodation options.",
  calloutButtonLabel = "Open Travel Guide",
  calloutButtonUrl = "/travel",
  showCallout = true,
}: CityAttractionsBlockProps) {
  const [selectedFilter, setSelectedFilter] = useState<"all" | "walk" | "culture">("all");

  const rawList = Array.isArray(attractions)
    ? attractions
    : DEFAULT_EDITABLE_ATTRACTIONS;

  const indexedRaw = rawList
    .map((item, origIdx) => ({ item, origIdx }))
    .filter(
      ({ item }) => item.id !== "cu-chi" && !item.image?.includes("cu-chi.jpg")
    );

  const isUnmodifiedDefaultSeven =
    indexedRaw.length === 7 &&
    indexedRaw.every(
      ({ item }, idx) =>
        item.id === DEFAULT_SEVEN_ATTRACTION_IDS[idx] &&
        item.name === MUST_VISIT_ATTRACTIONS[idx]?.name
    );
  const list = isUnmodifiedDefaultSeven ? indexedRaw.slice(0, 6) : indexedRaw;

  const filteredAttractions = list.filter(({ item }) => {
    if (selectedFilter === "all") return true;
    const cat = inferAttractionFilterCategory(item);
    if (selectedFilter === "walk") return cat === "walk" || cat === "both";
    if (selectedFilter === "culture") return cat === "culture" || cat === "both";
    return true;
  });

  return (
    <SectionContainer id="travel-attractions" fullWidthBg="bg-[#F8FAFC]">
      <ViewportReveal className="py-8 sm:py-11 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold tracking-tight text-[#023051]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm sm:text-base text-slate-600">{subtitle}</p>
            )}
          </div>

          <MotionPillTabs
            groupId="city-attractions-filter"
            tabs={[
              { id: "all", label: "All Landmarks", count: list.length },
              { id: "walk", label: "Walking Distance" },
              { id: "culture", label: "Museums & Heritage" },
            ]}
            activeId={selectedFilter}
            onChange={setSelectedFilter}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={selectedFilter}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {filteredAttractions.map(({ item, origIdx }) => (
              <motion.article
                key={item.id || origIdx}
                {...subItemAttr(["attractions", origIdx])}
                whileHover={{ y: -3 }}
                transition={SPRING_LIFT}
                className="group rounded-2xl bg-white border border-slate-200/90 hover:border-[#023051]/40 shadow-2xs hover:shadow-md transition-colors overflow-hidden flex flex-col"
              >
                <div className="relative w-full aspect-[16/10] bg-slate-100 overflow-hidden">
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      unoptimized={/^(?:\/api\/|https?:\/\/|blob:|data:)/i.test(
                        item.image
                      )}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                  {item.badge && (
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#023051]/85 backdrop-blur-md text-white text-xs font-semibold">
                      {item.badge}
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-3.5">
                  <div className="space-y-1">
                    <h3 className="text-lg font-extrabold text-[#023051] leading-snug">
                      {item.name}
                    </h3>
                    {item.vietnameseName && (
                      <div className="text-xs font-semibold text-[#023051]">
                        {item.vietnameseName}
                      </div>
                    )}
                    <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      {item.distanceFromVenue && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#023051] truncate">
                          <Navigation className="w-3 h-3 text-[#023051] shrink-0" />
                          <span>
                            {item.distanceFromVenue.replace(/~/g, "")}
                          </span>
                        </span>
                      )}
                      {item.location && (
                        <span className="inline-flex items-center gap-1 text-xs truncate">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span>{item.location}</span>
                        </span>
                      )}
                      {item.openingHours && (
                        <span className="inline-flex items-center gap-1 text-xs truncate">
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>{item.openingHours}</span>
                        </span>
                      )}
                    </div>

                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        item.mapsQuery || item.name
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-[#023051] text-[#023051] hover:text-white font-semibold transition-colors shrink-0"
                    >
                      <span>Map</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </AnimatePresence>

        {showCallout && calloutButtonUrl && (
          <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-slate-600 font-medium">{calloutText}</p>
            <Link
              href={calloutButtonUrl}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white text-xs sm:text-sm font-bold shrink-0 transition-colors self-start sm:self-auto"
            >
              <span>{calloutButtonLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </ViewportReveal>
    </SectionContainer>
  );
}

export default CityAttractionsBlock;
