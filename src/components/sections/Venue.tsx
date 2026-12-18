"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  MapPin,
  Building2,
  ArrowUpRight,
  ExternalLink,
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
  CityAttractionsBlock,
  type EditableAttraction,
} from "@/components/sections/CityAttractionsBlock";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { downloadIcsFile } from "@/lib/calendar-export";
import { ViewportReveal, SPRING_LIFT } from "@/components/motion/motion-primitives";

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
  showHeaderButtons?: boolean;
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

const STANDARD_AIRPORT_TEXT =
  "7 km • ~25 min from Tan Son Nhat International Airport";

function sanitizeVenueText(text?: string): string {
  if (!text) return "";
  return text
    .replace(/(\d)[–—]star/gi, "$1-star")
    .replace(
      /7\s*km\s*(?:\/|•|-|–)?\s*\(?~?(?:20[–-]30\s*mins?|20\s*mins?|25\s*mins?)\s*from\s*(?:Tan Son Nhat(?: International)? Airport|SGN(?: Airport)?)\)?/gi,
      STANDARD_AIRPORT_TEXT
    )
    .replace(/7\s*km\s*\/\s*25\s*min\s*from\s*SGN(?:\s*Airport)?/gi, STANDARD_AIRPORT_TEXT)
    .replace(/\s*\(([^)]+)\)/g, " • $1");
}

export function Venue({
  image = "/images/sheraton-saigon-card.jpg",
  attractions = DEFAULT_EDITABLE_ATTRACTIONS,
  title = "Conference Venue & Travel",
  subtitle = `Sheraton Saigon Grand Opera Hotel • District 1 • ${STANDARD_AIRPORT_TEXT}`,
  venueName = CONFERENCE_INFO.venue,
  description = "88 Dong Khoi Street in downtown District 1 — 200 m from Opera House Metro Station and steps from Nguyen Hue Boulevard.",
  address = "No. 88 Dong Khoi, Saigon Ward, District 1, Ho Chi Minh City, Vietnam",
  hostInstitution = "Ho Chi Minh City University of Technology and Engineering • HCM-UTE",
  imageBadge = "5-Star Headquarters Hotel",
  googleMapsUrl = CONFERENCE_INFO.googleMapsUrl,
  hotelBookingUrl = "https://www.marriott.com/en-us/hotels/sgnsi-sheraton-saigon-grand-opera-hotel/overview/",
  visaUrl,
  travelGuideUrl = "/travel",
  showHeaderButtons = true,
  showTransitCards = true,
  transitCards = DEFAULT_TRANSIT_CARDS,
  showAttractions = false,
}: VenueProps) {
  void visaUrl;
  const pathname = usePathname();
  const [copiedAddr, setCopiedAddr] = useState(false);
  const cleanSubtitle = sanitizeVenueText(subtitle);
  const cleanDescription = sanitizeVenueText(description);
  const cleanImageBadge = sanitizeVenueText(imageBadge);
  const transitList = (
    Array.isArray(transitCards) && transitCards.length > 0
      ? transitCards
      : DEFAULT_TRANSIT_CARDS
  ).map((card) => {
    const isAirportCard = /sgn|airport|tan son nhat|^7\s*km/i.test(card.title || "");
    return {
      ...card,
      title: isAirportCard
        ? STANDARD_AIRPORT_TEXT
        : sanitizeVenueText(card.title),
      description: sanitizeVenueText(card.description),
      // Suppress self-duplicating distance/time footer text inside the SGN Airport card
      footerText: isAirportCard ? undefined : sanitizeVenueText(card.footerText),
    };
  });
  const transitIcons = [Globe, Plane, Building2];
  const onTravelPage = pathname === "/travel";

  const handleCopyAddress = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(`${venueName}, ${address}`).catch(() => {});
    }
    setCopiedAddr(true);
    setTimeout(() => setCopiedAddr(false), 1800);
  };

  const handleSaveDates = () => {
    downloadIcsFile(
      [
        {
          title: "IEEE SMC 2027 — Ho Chi Minh City",
          dateText: "October 6–10, 2027",
          description: `${venueName} — ${address}`,
          location: `${venueName}, ${address}`,
          url: CONFERENCE_INFO.website,
        },
      ],
      "ieee-smc-2027-venue.ics"
    );
  };

  return (
    <>
      <SectionContainer id="venue" fullWidthBg="bg-white">
        <ViewportReveal className="py-8 sm:py-11 space-y-5">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                {title}
              </h2>
              {cleanSubtitle && (
                <p className="text-xs sm:text-sm font-medium text-slate-600">{cleanSubtitle}</p>
              )}
            </div>

            {showHeaderButtons && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSaveDates}
                  className="inline-flex items-center gap-1.5 h-9.5 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <CalendarPlus className="w-3.5 h-3.5 text-[#0066FF]" />
                  <span>Oct 6–10 .ics</span>
                </button>

                {!onTravelPage && travelGuideUrl && (
                  <Link
                    href={travelGuideUrl}
                    className="inline-flex items-center gap-1.5 h-9.5 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-xs transition-colors"
                  >
                    <span>Travel &amp; 90-Day e-Visa</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* 12-Col Sheraton Saigon Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left 6 Cols: Clean Hotel Spec Matrix */}
            <div className="lg:col-span-6 rounded-2xl bg-slate-50/90 border border-slate-200/90 p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#0066FF]/10 text-[#0066FF] border border-[#0066FF]/20 text-[11px] font-bold">
                    {cleanImageBadge}
                  </span>
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-white text-slate-700 border border-slate-200 text-[11px] font-mono font-bold">
                    {STANDARD_AIRPORT_TEXT}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight">
                  {venueName}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {cleanDescription}
                </p>

                <div className="space-y-2 pt-1">
                  <div className="flex items-start justify-between gap-3 p-3 rounded-xl bg-white border border-slate-200/80">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <MapPin className="w-4 h-4 text-[#0066FF] mt-0.5 shrink-0" />
                      <div className="text-xs text-slate-700 leading-snug">
                        <strong className="text-slate-900 block">Address</strong>
                        <span>{address}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className={
                        copiedAddr
                          ? "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold shrink-0 cursor-pointer transition-colors"
                          : "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0066FF]/10 hover:bg-[#0066FF] text-[#0066FF] hover:text-white text-[11px] font-bold shrink-0 cursor-pointer transition-colors"
                      }
                    >
                      {copiedAddr ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedAddr ? "Copied" : "Copy"}</span>
                    </button>
                  </div>

                  <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-slate-200/80">
                    <Building2 className="w-4 h-4 text-[#0066FF] mt-0.5 shrink-0" />
                    <div className="text-xs text-slate-700 leading-snug">
                      <strong className="text-slate-900 block">Host University</strong>
                      <span>
                        {hostInstitution.includes("HCM-UTE")
                          ? hostInstitution
                          : "Ho Chi Minh City University of Technology and Engineering • HCM-UTE"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-200/70">
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-9.5 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-2xs transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Open Google Maps</span>
                  <ExternalLink className="w-3 h-3 opacity-85" />
                </a>

                <a
                  href={hotelBookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-9.5 px-3.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold transition-colors"
                >
                  <span>Book Hotel</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              </div>
            </div>

            {/* Right 6 Cols: Unobstructed Sheraton Saigon Photo */}
            <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[340px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
              <Image
                src={image || "/images/sheraton-saigon-card.jpg"}
                alt={venueName}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-slate-950/75 backdrop-blur-md text-white text-xs font-semibold border border-white/15">
                District 1 • Ho Chi Minh City
              </div>
            </div>
          </div>

          {/* 3 Compact Transit & e-Visa Cards */}
          {showTransitCards && transitList.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              {transitList.map((card, idx) => {
                const Icon = transitIcons[idx % transitIcons.length];
                return (
                  <motion.div
                    key={idx}
                    {...subItemAttr(["transitCards", idx])}
                    whileHover={{ y: -2 }}
                    transition={SPRING_LIFT}
                    className="rounded-2xl bg-white border border-slate-200/90 hover:border-[#0066FF]/40 p-4 sm:p-5 shadow-2xs transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="w-9 h-9 rounded-xl bg-[#0066FF]/10 text-[#0066FF] flex items-center justify-center">
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <h4 className="text-sm sm:text-base font-extrabold text-slate-900">
                        {card.title}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {card.description}
                      </p>
                    </div>

                    {card.linkUrl ? (
                      <a
                        href={card.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#0066FF] hover:text-[#0052CC] hover:underline pt-2 border-t border-slate-100"
                      >
                        <span>{card.linkLabel || card.linkUrl}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : card.footerText ? (
                      <div className="text-[11.5px] font-mono font-bold text-slate-700 pt-2 border-t border-slate-100">
                        {card.footerText}
                      </div>
                    ) : null}
                  </motion.div>
                );
              })}
            </div>
          )}
        </ViewportReveal>
      </SectionContainer>

      {showAttractions && (
        <CityAttractionsBlock attractions={attractions} />
      )}
    </>
  );
}

export default Venue;
