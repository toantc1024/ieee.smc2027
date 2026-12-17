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
      <div className="py-7 sm:py-9">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5">
          <div className="space-y-1">
            <h3 className="text-xl sm:text-2xl font-bold text-[#004B87] tracking-tight">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#3B5F8A] max-w-2xl leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-[#F4F8FD] rounded-md shrink-0 border border-[#D4E4F2] self-start md:self-auto">
            <button
              type="button"
              onClick={() => setSelectedFilter("all")}
              className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                selectedFilter === "all"
                  ? "bg-[#00629B] text-white"
                  : "text-[#3B5F8A] hover:text-[#004B87]"
              }`}
            >
              All · {list.length}
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter("walk")}
              className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                selectedFilter === "walk"
                  ? "bg-[#00629B] text-white"
                  : "text-[#3B5F8A] hover:text-[#004B87]"
              }`}
            >
              Walking Distance
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter("culture")}
              className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                selectedFilter === "culture"
                  ? "bg-[#00629B] text-white"
                  : "text-[#3B5F8A] hover:text-[#004B87]"
              }`}
            >
              History &amp; Heritage
            </button>
          </div>
        </div>

        {filteredAttractions.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#BFD5EA] bg-[#F4F8FD] p-6 text-center text-sm text-[#52739C]">
            No attractions match this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredAttractions.map((attraction) => {
              const originalIndex = list.indexOf(attraction);
              return (
                <div
                  key={attraction.id || originalIndex}
                  {...subItemAttr([
                    "attractions",
                    originalIndex >= 0 ? originalIndex : 0,
                  ])}
                  className="group bg-white border border-[#D4E4F2] hover:border-[#00629B] rounded-lg overflow-hidden transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EBF4FB] border-b border-[#E6F0FA]">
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
                        <div className="absolute top-2 left-2 z-10">
                          <span className="text-[10.5px] font-semibold text-[#004B87] bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded border border-[#D4E4F2]">
                            {attraction.badge}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-3.5 space-y-2">
                      <div>
                        <h4 className="text-sm sm:text-[15px] font-bold text-[#004B87] group-hover:text-[#00629B] transition-colors leading-snug">
                          {attraction.name}
                        </h4>
                        {attraction.vietnameseName && (
                          <p className="italic text-xs text-[#00629B] mt-0.5">
                            {attraction.vietnameseName}
                          </p>
                        )}
                      </div>

                      <p className="text-xs text-[#2A4D77] line-clamp-2 leading-relaxed">
                        {attraction.description}
                      </p>

                      <div className="pt-2 border-t border-[#E6F0FA] space-y-1 text-xs text-[#52739C]">
                        {attraction.distanceFromVenue && (
                          <div className="flex items-start gap-1.5 text-[#2A4D77] font-medium">
                            <Navigation className="w-3 h-3 text-[#00629B] mt-0.5 shrink-0" />
                            <span className="line-clamp-1">
                              {attraction.distanceFromVenue}
                            </span>
                          </div>
                        )}
                        {attraction.openingHours && (
                          <div className="flex items-start gap-1.5">
                            <Clock className="w-3 h-3 text-[#00629B] mt-0.5 shrink-0" />
                            <span className="line-clamp-1">
                              {attraction.openingHours}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-2.5 bg-[#F4F8FD] border-t border-[#E6F0FA]">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        attraction.mapsQuery || attraction.name
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded text-xs font-semibold text-[#004B87] bg-white border border-[#BFD5EA] hover:border-[#00629B] hover:text-[#00629B] transition-colors"
                    >
                      <MapPin className="w-3 h-3 text-[#00629B]" />
                      <span>Google Maps</span>
                      <ExternalLink className="w-3 h-3 opacity-65" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {showCallout && calloutButtonLabel && (
          <div className="mt-6 pt-5 border-t border-[#D4E4F2] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-[#3B5F8A]">
              {calloutText}
            </p>
            <Link
              href={calloutButtonUrl || "/travel"}
              className="inline-flex items-center gap-1.5 h-8.5 px-4 bg-[#00629B] hover:bg-[#004F7C] text-white font-semibold text-xs sm:text-sm rounded-md transition-colors shrink-0"
            >
              <span>{calloutButtonLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
