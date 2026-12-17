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
  Copy,
  Check,
  CalendarPlus,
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
import { downloadIcsFile } from "@/lib/calendar-export";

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
  hostInstitution = "IEEE Systems, Man, and Cybernetics Society",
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
  const [copiedAddr, setCopiedAddr] = useState(false);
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

  const handleCopyAddress = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(`${venueName}, ${address}`);
    }
    setCopiedAddr(true);
    setTimeout(() => setCopiedAddr(false), 2000);
  };

  const handleSaveVenueDates = () => {
    downloadIcsFile(
      [
        {
          title: "IEEE SMC 2027 Conference (Ho Chi Minh City)",
          dateText: "October 6–10, 2027",
          description: `${venueName} — ${address}`,
          location: `${venueName}, ${address}`,
          url: CONFERENCE_INFO.website,
        },
      ],
      "ieee-smc-2027-conference-dates.ics"
    );
  };

  return (
    <SectionContainer id="venue" fullWidthBg="bg-white">
      <span id="travel" className="sr-only -top-24 relative" />

      <div className="py-7 sm:py-9">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] leading-tight text-[#004B87]">
              {displayTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
              {subtitle || `${venueName} • Ho Chi Minh City, Vietnam`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {travelGuideUrl && (
              <Link
                href={travelGuideUrl}
                className="inline-flex items-center gap-1.5 h-8.5 px-3.5 bg-[#00629B] hover:bg-[#004F7C] text-white font-semibold text-xs sm:text-sm rounded-md transition-colors"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Travel Guide</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            )}
            {googleMapsUrl && (
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-8.5 px-3.5 bg-[#F2F7FC] hover:bg-[#E2EFFA] text-[#004B87] border border-[#BFD5EA] hover:border-[#00629B] font-semibold text-xs sm:text-sm rounded-md transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#00629B]" />
                <span>Google Maps</span>
                <ExternalLink className="w-3 h-3 opacity-75" />
              </a>
            )}
            <button
              type="button"
              onClick={handleSaveVenueDates}
              className="inline-flex items-center gap-1.5 h-8.5 px-3 bg-white hover:bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA] hover:border-[#00629B] font-semibold text-xs sm:text-sm rounded-md transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>Oct 6–10 .ics</span>
            </button>
          </div>
        </div>

        {/* 12-Col Venue Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#D4E4F2] rounded-lg overflow-hidden bg-white">
          <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-5 bg-[#F4F8FD]">
            <div className="space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#00629B]">
                Headquarters Hotel
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-[#004B87] tracking-tight">
                {venueName}
              </h3>

              {description && (
                <p className="text-xs sm:text-sm text-[#2A4D77] leading-relaxed">
                  {description}
                </p>
              )}

              {secondaryDescription && (
                <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
                  {secondaryDescription}
                </p>
              )}

              <div className="space-y-2 pt-3 border-t border-[#D4E4F2] text-xs sm:text-sm text-[#2A4D77]">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#00629B] mt-0.5 shrink-0" />
                    <span>
                      <strong className="text-[#004B87] font-semibold">
                        Address:
                      </strong>{" "}
                      {address}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-[#BFD5EA] hover:border-[#00629B] text-[#00629B] text-[11px] font-semibold shrink-0 cursor-pointer"
                  >
                    {copiedAddr ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedAddr ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                {hostInstitution && (
                  <div className="flex items-start gap-2.5">
                    <Building2 className="w-4 h-4 text-[#00629B] mt-0.5 shrink-0" />
                    <span>
                      <strong className="text-[#004B87] font-semibold">
                        Organizer:
                      </strong>{" "}
                      {hostInstitution}
                    </span>
                  </div>
                )}
                <div className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-[#00629B] mt-0.5 shrink-0" />
                  <span>
                    <strong className="text-[#004B87] font-semibold">
                      Inquiries:
                    </strong>{" "}
                    <a
                      href={`mailto:${contactEmail}`}
                      className="text-[#00629B] font-semibold hover:underline"
                    >
                      {contactEmail}
                    </a>
                    {hotline ? ` · Hotline: ${hotline}` : ""}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-2">
              {hotelBookingUrl && (
                <a
                  href={hotelBookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-9 px-4 bg-[#00629B] hover:bg-[#004F7C] text-white font-semibold text-xs sm:text-sm rounded-md transition-colors"
                >
                  <span>Hotel Reservations</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}

              {visaUrl && (
                <a
                  href={visaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-9 px-4 bg-white hover:bg-[#EBF4FB] text-[#004B87] border border-[#BFD5EA] hover:border-[#00629B] font-semibold text-xs sm:text-sm rounded-md transition-colors"
                >
                  <span>Vietnam e-Visa Portal</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-75" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[240px] sm:min-h-[300px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-[#D4E4F2] overflow-hidden group bg-[#EBF4FB]">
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

            {imageBadge && (
              <div className="absolute top-3 right-3 z-10">
                <span className="text-xs font-semibold text-[#004B87] bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded border border-[#D4E4F2]">
                  {imageBadge}
                </span>
              </div>
            )}

            <div className="absolute bottom-3 left-3 right-3 z-10">
              <div className="p-3 rounded-md bg-white/95 backdrop-blur-xs border border-[#D4E4F2] text-[#004B87]">
                {imageCaptionLabel && (
                  <p className="text-[10.5px] uppercase tracking-wider text-[#00629B] font-bold mb-0.5">
                    {imageCaptionLabel}
                  </p>
                )}
                <p className="text-xs sm:text-sm font-bold text-[#004B87]">
                  {venueName}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Column Transit & Entry Information */}
        {showTransitCards && transitList.length > 0 && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            {transitList.map((card, idx) => {
              const FallbackIcon = transitIcons[idx % transitIcons.length];
              const showCustomImage =
                card.image && !card.image.startsWith("/assets/3d/");

              return (
                <div
                  key={idx}
                  {...subItemAttr(["transitCards", idx])}
                  className="p-4 sm:p-5 bg-white border border-[#D4E4F2] rounded-lg flex flex-col justify-between hover:border-[#00629B] transition-colors group"
                >
                  <div>
                    <div className="w-9 h-9 rounded-md bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA] group-hover:bg-[#00629B] group-hover:text-white flex items-center justify-center mb-3 transition-colors">
                      {showCustomImage ? (
                        <Image
                          src={card.image!}
                          alt={card.title}
                          width={24}
                          height={24}
                          unoptimized
                          className="w-6 h-6 object-contain"
                        />
                      ) : (
                        <FallbackIcon className="w-4 h-4" />
                      )}
                    </div>
                    <h4 className="text-base font-bold text-[#004B87] tracking-tight">
                      {card.title}
                    </h4>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#2A4D77] leading-relaxed">
                      {card.description}
                    </p>
                  </div>

                  {(card.linkLabel || card.footerText) && (
                    <div className="mt-4 pt-3 border-t border-[#E6F0FA] text-xs font-semibold text-[#00629B] space-y-1">
                      {card.footerText &&
                        card.linkUrl &&
                        card.linkLabel &&
                        card.footerText !== card.linkLabel && (
                          <div className="text-[#52739C]">
                            {card.footerText}
                          </div>
                        )}
                      {card.linkUrl ? (
                        <a
                          href={card.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-bold text-[#00629B] hover:underline inline-flex items-center gap-1"
                        >
                          <span>{card.linkLabel || card.footerText}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-[#3B5F8A]">{card.footerText || card.linkLabel}</span>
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
            className="mt-8 pt-7 border-t border-[#D4E4F2]"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#00629B] block mb-1">
                  City Guide
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-[#004B87] tracking-tight">
                  {attractionsHeading}
                </h3>
                {attractionsSubtitle && (
                  <p className="text-xs sm:text-sm text-[#3B5F8A] mt-1 max-w-2xl leading-relaxed">
                    {attractionsSubtitle}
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
                  All · {attractionList.length}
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
                  const originalIdx = attractionList.indexOf(attraction);
                  return (
                    <div
                      key={attraction.id || originalIdx}
                      {...subItemAttr([
                        "attractions",
                        originalIdx >= 0 ? originalIdx : 0,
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
        )}
      </div>
    </SectionContainer>
  );
}
