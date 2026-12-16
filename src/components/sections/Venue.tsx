"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Building2,
  Mail,
  ArrowUpRight,
  ExternalLink,
  Clock,
  Navigation,
  Compass,
  Globe,
  Plane,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";
import {
  DEFAULT_TRANSIT_CARDS,
  type TransitHighlightCard,
} from "@/components/sections/TransitLogisticsBlock";
import {
  DEFAULT_EDITABLE_ATTRACTIONS,
  inferAttractionFilterCategory,
  type EditableAttraction,
} from "@/components/sections/CityAttractionsBlock";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

export interface VenueProps {
  image?: string;
  attractions?: EditableAttraction[];
  title?: string;
  subtitle?: string;
  venueName?: string;
  description?: string;
  secondaryDescription?: string;
  address?: string;
  hostInstitution?: string;
  contactEmail?: string;
  hotline?: string;
  imageBadge?: string;
  imageCaptionLabel?: string;
  googleMapsUrl?: string;
  hotelBookingUrl?: string;
  visaUrl?: string;
  travelGuideUrl?: string;
  showTransitCards?: boolean;
  transitCards?: TransitHighlightCard[];
  showAttractions?: boolean;
  attractionsHeading?: string;
  attractionsSubtitle?: string;
  showCallout?: boolean;
  calloutText?: string;
  calloutButtonLabel?: string;
  calloutButtonUrl?: string;
}

export function Venue({
  image = "/images/sheraton-saigon-card.jpg",
  attractions = DEFAULT_EDITABLE_ATTRACTIONS,
  title = "Venue, Travel & Ho Chi Minh City Guide",
  subtitle,
  venueName = CONFERENCE_INFO.venue,
  description = "IEEE SMC 2027 will take place at the iconic Sheraton Saigon Grand Opera Hotel in District 1, Ho Chi Minh City.",
  secondaryDescription = "Positioned in the heart of Saigon's commercial and cultural district, the venue is steps away from historical landmarks including the Saigon Opera House, Notre Dame Cathedral, and the Central Post Office.",
  address = "No. 88 Dong Khoi, Saigon Ward, District 1, Ho Chi Minh City, Vietnam.",
  hostInstitution = "Ho Chi Minh City University of Technology and Engineering",
  contactEmail = CONFERENCE_INFO.contactEmail,
  hotline = CONFERENCE_INFO.hotline,
  imageBadge = "District 1 · HCMC",
  imageCaptionLabel = "Official Conference Venue",
  googleMapsUrl = CONFERENCE_INFO.googleMapsUrl,
  hotelBookingUrl = "https://www.marriott.com/en-us/hotels/sgnsi-sheraton-saigon-grand-opera-hotel/overview/",
  visaUrl = CONFERENCE_INFO.visaUrl,
  travelGuideUrl = "/travel",
  showTransitCards = true,
  transitCards = DEFAULT_TRANSIT_CARDS,
  showAttractions = true,
  attractionsHeading = "Cultural & Historical Landmarks Near the Venue",
  attractionsSubtitle = "Recommended destinations in District 1 within walking or short transit distance of the conference hotel.",
  showCallout = true,
  calloutText = "For airport transfer details, climate advice, and full city guides, visit our dedicated travel page.",
  calloutButtonLabel = "Open Travel & Accommodation Guide",
  calloutButtonUrl = "/travel",
}: VenueProps) {
  const [selectedFilter, setSelectedFilter] = useState<
    "all" | "walk" | "culture"
  >("all");
  const attractionList = Array.isArray(attractions) ? attractions : [];
  const transitList = Array.isArray(transitCards) ? transitCards : [];
  const transitIcons = [Globe, Plane, Building2];

  const filteredAttractions = attractionList.filter((item) => {
    if (selectedFilter === "all") return true;
    const cat = inferAttractionFilterCategory(item);
    if (selectedFilter === "walk") return cat === "walk" || cat === "both";
    if (selectedFilter === "culture") return cat === "culture" || cat === "both";
    return true;
  });

  const displayTitle =
    title === "Travel & Accommodation & Ho Chi Minh City Guide"
      ? "Venue, Travel & Ho Chi Minh City Guide"
      : title;

  return (
    <SectionContainer id="venue" fullWidthBg="bg-white">
      <span id="travel" className="sr-only -top-24 relative" />

      <div className="px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
        {/* Swiss Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 sm:pb-10">
          <div className="space-y-2.5 max-w-2xl">
            <div className="w-8 h-[2px] bg-[#115eff]" />
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#115eff]">
              Venue &amp; Logistics
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.025em] leading-[1.15] text-[#003359]">
              {displayTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {subtitle || `${venueName} • Ho Chi Minh City, Vietnam`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {travelGuideUrl && (
              <Link
                href={travelGuideUrl}
                className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2.5 bg-[#115eff] hover:bg-[#0b4be0] text-white font-semibold text-sm rounded-[4px] transition-colors"
              >
                <Compass className="w-4 h-4" />
                <span>Full Travel Guide</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
            {googleMapsUrl && (
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[42px] px-4.5 py-2.5 bg-white hover:bg-[#115eff] text-[#003359] hover:text-white border border-slate-300 hover:border-[#115eff] font-semibold text-sm rounded-[4px] transition-colors group/map"
              >
                <MapPin className="w-4 h-4 text-[#115eff] group-hover/map:text-white transition-colors" />
                <span>Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-65" />
              </a>
            )}
          </div>
        </div>

        {/* 12-Col Architectural Venue Dossier */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-slate-200/90 rounded-[4px] overflow-hidden bg-white">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-9 flex flex-col justify-between space-y-6 bg-[#F8FAFC]">
            <div className="space-y-4">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                Headquarters Hotel
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-[#003359] tracking-tight">
                {venueName}
              </h3>

              {description && (
                <p className="text-sm sm:text-[15.5px] text-slate-700 leading-relaxed">
                  {description}
                </p>
              )}

              {secondaryDescription && (
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                  {secondaryDescription}
                </p>
              )}

              <div className="space-y-3 pt-4 border-t border-slate-200/90 text-sm text-slate-700">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#115eff] mt-0.5 shrink-0" />
                  <span>
                    <strong className="text-[#003359] font-semibold">
                      Address:
                    </strong>{" "}
                    {address}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <Building2 className="w-4 h-4 text-[#115eff] mt-0.5 shrink-0" />
                  <span>
                    <strong className="text-[#003359] font-semibold">
                      Host Institution:
                    </strong>{" "}
                    {hostInstitution}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#115eff] mt-0.5 shrink-0" />
                  <span>
                    <strong className="text-[#003359] font-semibold">
                      Inquiries:
                    </strong>{" "}
                    <a
                      href={`mailto:${contactEmail}`}
                      className="text-[#115eff] font-semibold hover:underline"
                    >
                      {contactEmail}
                    </a>
                    {hotline ? ` · Hotline: ${hotline}` : ""}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              {hotelBookingUrl && (
                <a
                  href={hotelBookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2.5 bg-[#115eff] hover:bg-[#0b4be0] text-white font-semibold text-sm rounded-[4px] transition-colors"
                >
                  <span>Explore Venue Details</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}

              {visaUrl && (
                <a
                  href={visaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2.5 bg-white hover:bg-[#115eff] text-[#003359] hover:text-white border border-slate-300 hover:border-[#115eff] font-semibold text-sm rounded-[4px] transition-colors"
                >
                  <span>Vietnam e-Visa Portal</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[280px] sm:min-h-[340px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-slate-200/90 overflow-hidden group bg-[#041527]">
            {image && (
              <Image
                src={image}
                alt={venueName}
                fill
                unoptimized
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                sizes="(max-width: 1024px) 100vw, 42vw"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#041527]/85 via-transparent to-black/15 pointer-events-none" />

            {imageBadge && (
              <div className="absolute top-3.5 right-3.5 z-10">
                <span className="font-mono text-[11px] font-semibold text-white bg-[#041527]/80 backdrop-blur-sm px-2.5 py-1 rounded-[3px] border border-white/20">
                  {imageBadge}
                </span>
              </div>
            )}

            <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10">
              <div className="p-3.5 rounded-[4px] bg-[#041527]/75 backdrop-blur-sm border border-white/15 text-white">
                {imageCaptionLabel && (
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-sky-300 font-semibold mb-0.5">
                    {imageCaptionLabel}
                  </p>
                )}
                <p className="text-sm sm:text-[15px] font-bold text-white">
                  {venueName}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Column Transit & Entry Information */}
        {showTransitCards && transitList.length > 0 && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            {transitList.map((card, idx) => {
              const FallbackIcon = transitIcons[idx % transitIcons.length];
              const showCustomImage =
                card.image && !card.image.startsWith("/assets/3d/");

              return (
                <div
                  key={idx}
                  {...subItemAttr(["transitCards", idx])}
                  className="p-6 sm:p-7 bg-white border border-slate-200/90 rounded-[4px] flex flex-col justify-between hover:border-[#115eff] hover:bg-[#115eff] transition-colors duration-200 group"
                >
                  <div>
                    <div className="w-10 h-10 rounded-[4px] bg-[#F4F7FB] border border-slate-200/90 group-hover:bg-white/15 group-hover:border-white/25 text-[#115eff] group-hover:text-white flex items-center justify-center mb-4 transition-colors">
                      {showCustomImage ? (
                        <Image
                          src={card.image!}
                          alt={card.title}
                          width={28}
                          height={28}
                          unoptimized
                          className="w-7 h-7 object-contain"
                        />
                      ) : (
                        <FallbackIcon className="w-5 h-5" />
                      )}
                    </div>
                    <h4 className="text-lg font-bold text-[#003359] group-hover:text-white tracking-tight transition-colors">
                      {card.title}
                    </h4>
                    <p className="mt-2 text-sm text-slate-600 group-hover:text-white/90 leading-relaxed transition-colors">
                      {card.description}
                    </p>
                  </div>

                  {(card.linkLabel || card.footerText) && (
                    <div className="mt-6 pt-3.5 border-t border-slate-200/85 group-hover:border-white/20 font-mono text-xs font-semibold text-[#115eff] group-hover:text-white space-y-1 transition-colors">
                      {card.footerText &&
                        card.linkUrl &&
                        card.linkLabel &&
                        card.footerText !== card.linkLabel && (
                          <div className="text-slate-500 group-hover:text-white/80">
                            {card.footerText}
                          </div>
                        )}
                      {card.linkUrl ? (
                        <a
                          href={card.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-bold text-[#115eff] group-hover:text-white hover:underline inline-flex items-center gap-1"
                        >
                          <span>{card.linkLabel || card.footerText}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <span>{card.footerText || card.linkLabel}</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* District 1 Cultural & Historical Guide */}
        {showAttractions && (
          <div
            id="travel-attractions"
            className="mt-14 pt-12 border-t border-slate-200/90"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#115eff] block mb-1.5">
                  City Guide
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-[#003359] tracking-tight">
                  {attractionsHeading}
                </h3>
                {attractionsSubtitle && (
                  <p className="text-sm text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
                    {attractionsSubtitle}
                  </p>
                )}
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F8FAFC] rounded-[4px] shrink-0 border border-slate-200/90 self-start md:self-auto">
                <button
                  type="button"
                  onClick={() => setSelectedFilter("all")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[3px] transition-colors cursor-pointer ${
                    selectedFilter === "all"
                      ? "bg-[#115eff] text-white"
                      : "text-slate-600 hover:text-[#003359]"
                  }`}
                >
                  All · {attractionList.length}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFilter("walk")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[3px] transition-colors cursor-pointer ${
                    selectedFilter === "walk"
                      ? "bg-[#115eff] text-white"
                      : "text-slate-600 hover:text-[#003359]"
                  }`}
                >
                  Walking Distance
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFilter("culture")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[3px] transition-colors cursor-pointer ${
                    selectedFilter === "culture"
                      ? "bg-[#115eff] text-white"
                      : "text-slate-600 hover:text-[#003359]"
                  }`}
                >
                  History &amp; Heritage
                </button>
              </div>
            </div>

            {filteredAttractions.length === 0 ? (
              <div className="rounded-[4px] border border-dashed border-slate-300 bg-slate-50/50 p-8 text-center text-sm text-slate-500">
                No attractions match this category yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {filteredAttractions.map((attraction) => {
                  const originalIdx = attractionList.indexOf(attraction);
                  return (
                    <div
                      key={attraction.id || originalIdx}
                      {...subItemAttr([
                        "attractions",
                        originalIdx >= 0 ? originalIdx : 0,
                      ])}
                      className="group bg-white border border-slate-200/90 hover:border-[#115eff] hover:bg-[#115eff] rounded-[4px] overflow-hidden transition-colors duration-200 flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 border-b border-slate-200/80 group-hover:border-white/15">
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
                          <div className="absolute inset-0 bg-gradient-to-t from-[#041527]/75 via-transparent to-black/15" />

                          {attraction.badge && (
                            <div className="absolute top-2.5 left-2.5 z-10">
                              <span className="font-mono text-[11px] font-semibold text-[#003359] bg-white/95 px-2 py-0.5 rounded-[3px]">
                                {attraction.badge}
                              </span>
                            </div>
                          )}

                          {attraction.distanceFromVenue && (
                            <div className="absolute bottom-2 left-2.5 right-2.5 z-10 flex items-center gap-1.5 text-white font-mono text-[11px] font-medium">
                              <Navigation className="w-3 h-3 text-sky-300 shrink-0" />
                              <span className="truncate">
                                {attraction.distanceFromVenue}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="p-4 sm:p-5 space-y-2.5">
                          <div>
                            <h4 className="text-base font-bold text-[#003359] group-hover:text-white transition-colors leading-snug">
                              {attraction.name}
                            </h4>
                            {attraction.vietnameseName && (
                              <p className="font-editorial italic text-xs text-[#115eff] group-hover:text-sky-100 mt-0.5 transition-colors">
                                {attraction.vietnameseName}
                              </p>
                            )}
                          </div>

                          <p className="text-xs text-slate-600 group-hover:text-white/85 line-clamp-3 leading-relaxed transition-colors">
                            {attraction.description}
                          </p>

                          <div className="pt-2 border-t border-slate-100 group-hover:border-white/20 space-y-1.5 text-xs text-slate-500 group-hover:text-white/85 transition-colors">
                            {attraction.openingHours && (
                              <div className="flex items-start gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-[#115eff] group-hover:text-white mt-0.5 shrink-0 transition-colors" />
                                <span className="line-clamp-1">
                                  {attraction.openingHours}
                                </span>
                              </div>
                            )}
                            {attraction.location && (
                              <div className="flex items-start gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-slate-400 group-hover:text-white/80 mt-0.5 shrink-0 transition-colors" />
                                <span className="line-clamp-1">
                                  {attraction.location}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="p-3 bg-[#F8FAFC] group-hover:bg-white/10 border-t border-slate-200/85 group-hover:border-white/20 transition-colors">
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            attraction.mapsQuery || attraction.name
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-[3px] text-xs font-semibold text-[#003359] bg-white border border-slate-200/90 hover:text-[#115eff] transition-colors"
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
                  className="inline-flex items-center gap-2 min-h-[40px] px-4.5 py-2 bg-[#115eff] hover:bg-[#0b4be0] text-white font-semibold text-xs sm:text-sm rounded-[4px] transition-colors shrink-0"
                >
                  <span>{calloutButtonLabel}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
