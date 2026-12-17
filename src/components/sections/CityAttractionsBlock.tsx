"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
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
]);

const LEGACY_CULTURE_IDS = new Set([
  "fine-arts",
  "war-museum",
  "cu-chi",
  "notre-dame",
]);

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
  MUST_VISIT_ATTRACTIONS.map((item) => ({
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
  title = "Cultural & Historical Landmarks Near the Venue",
  subtitle = "Recommended destinations in District 1 within walking or short transit distance of the conference hotel.",
  attractions = DEFAULT_EDITABLE_ATTRACTIONS,
  calloutText = "For airport transfer details, climate advice, and full city guides, visit our dedicated travel page.",
  calloutButtonLabel = "Open Travel & Accommodation Page",
  calloutButtonUrl = "/travel",
  showCallout = true,
}: CityAttractionsBlockProps) {
  const [selectedFilter, setSelectedFilter] = useState<
    "all" | "walk" | "culture"
  >("all");
  const list = Array.isArray(attractions) ? attractions : [];

  const filteredAttractions = list.filter((item) => {
    if (selectedFilter === "all") return true;
    const cat = inferAttractionFilterCategory(item);
    if (selectedFilter === "walk") return cat === "walk" || cat === "both";
    if (selectedFilter === "culture") return cat === "culture" || cat === "both";
    return true;
  });

  return (
    <SectionContainer id="travel-attractions" fullWidthBg="bg-white">
      <div className="px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
          <div className="space-y-1.5">
            <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {title}
            </h3>
            {subtitle && (
              <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100/80 rounded-lg shrink-0 border border-slate-200/90 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setSelectedFilter("all")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                selectedFilter === "all"
                  ? "bg-[#115eff] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              All · {list.length}
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter("walk")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                selectedFilter === "walk"
                  ? "bg-[#115eff] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Walking Distance
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter("culture")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                selectedFilter === "culture"
                  ? "bg-[#115eff] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              History &amp; Heritage
            </button>
          </div>
        </div>

        {filteredAttractions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-8 text-center text-sm text-slate-500">
            No attractions match this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredAttractions.map((attraction) => {
              const originalIndex = list.indexOf(attraction);
              return (
                <div
                  key={attraction.id || originalIndex}
                  {...subItemAttr([
                    "attractions",
                    originalIndex >= 0 ? originalIndex : 0,
                  ])}
                  className="group bg-white border border-slate-200 hover:border-[#115eff] hover:shadow-md rounded-xl overflow-hidden transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 border-b border-slate-100">
                      {attraction.image && (
                        <Image
                          src={attraction.image}
                          alt={attraction.name}
                          fill
                          unoptimized
                          className="object-cover object-center group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        />
                      )}

                      {attraction.badge && (
                        <div className="absolute top-2.5 left-2.5 z-10">
                          <span className="text-[11px] font-semibold text-slate-800 bg-white/95 backdrop-blur-xs px-2.5 py-0.5 rounded-md shadow-xs border border-slate-200/70">
                            {attraction.badge}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-4 sm:p-5 space-y-2.5">
                      <div>
                        <h4 className="text-base font-bold text-slate-900 group-hover:text-[#115eff] transition-colors leading-snug">
                          {attraction.name}
                        </h4>
                        {attraction.vietnameseName && (
                          <p className="italic text-xs text-[#115eff] mt-0.5">
                            {attraction.vietnameseName}
                          </p>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                        {attraction.description}
                      </p>

                      <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
                        {attraction.distanceFromVenue && (
                          <div className="flex items-start gap-1.5 text-slate-600 font-medium">
                            <Navigation className="w-3.5 h-3.5 text-[#115eff] mt-0.5 shrink-0" />
                            <span className="line-clamp-1">
                              {attraction.distanceFromVenue}
                            </span>
                          </div>
                        )}
                        {attraction.openingHours && (
                          <div className="flex items-start gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#115eff] mt-0.5 shrink-0" />
                            <span className="line-clamp-1">
                              {attraction.openingHours}
                            </span>
                          </div>
                        )}
                        {attraction.location && (
                          <div className="flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                            <span className="line-clamp-1">
                              {attraction.location}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 border-t border-slate-100">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        attraction.mapsQuery || attraction.name
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold text-slate-800 bg-white border border-slate-200 hover:border-[#115eff] hover:text-[#115eff] transition-colors"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#115eff]" />
                      <span>Google Maps</span>
                      <ExternalLink className="w-3 h-3 opacity-60" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {showCallout && calloutButtonLabel && (
          <div className="mt-8 pt-6 border-t border-slate-200/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-xs sm:text-[13px] text-slate-600">
              {calloutText}
            </p>
            <Link
              href={calloutButtonUrl || "/travel"}
              className="inline-flex items-center gap-2 min-h-[40px] px-4.5 py-2 bg-[#115eff] hover:bg-[#0b4be0] text-white font-semibold text-xs sm:text-sm rounded-lg transition-colors shrink-0"
            >
              <span>{calloutButtonLabel}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
