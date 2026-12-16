"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Compass,
  ExternalLink,
  Mail,
  MapPin,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";

export interface VenueOverviewBlockProps {
  title?: string;
  subtitle?: string;
  venueName?: string;
  description?: string;
  secondaryDescription?: string;
  address?: string;
  hostInstitution?: string;
  contactEmail?: string;
  hotline?: string;
  image?: string;
  imageBadge?: string;
  imageCaptionLabel?: string;
  googleMapsUrl?: string;
  hotelBookingUrl?: string;
  visaUrl?: string;
  travelGuideUrl?: string;
  showHeaderButtons?: boolean;
}

export function VenueOverviewBlock({
  title = "Conference Venue & Ho Chi Minh City",
  subtitle = "Sheraton Saigon Grand Opera Hotel • Ho Chi Minh City, Vietnam",
  venueName = CONFERENCE_INFO.venue,
  description = "IEEE SMC 2027 will take place at the iconic Sheraton Saigon Grand Opera Hotel in the heart of District 1.",
  secondaryDescription = "Positioned in Saigon's commercial and cultural district, the venue is steps away from historical landmarks including the Saigon Opera House, Notre Dame Cathedral, and the Central Post Office.",
  address = CONFERENCE_INFO.address,
  hostInstitution = "Ho Chi Minh City University of Technology and Engineering",
  contactEmail = CONFERENCE_INFO.contactEmail,
  hotline = CONFERENCE_INFO.hotline,
  image = "/images/sheraton-saigon-card.jpg",
  imageBadge = "District 1 · HCMC",
  imageCaptionLabel = "Official Conference Venue",
  googleMapsUrl = CONFERENCE_INFO.googleMapsUrl,
  hotelBookingUrl = "https://www.marriott.com/en-us/hotels/sgnsi-sheraton-saigon-grand-opera-hotel/overview/",
  visaUrl = CONFERENCE_INFO.visaUrl,
  travelGuideUrl = "/travel",
  showHeaderButtons = true,
}: VenueOverviewBlockProps) {
  return (
    <SectionContainer id="venue" fullWidthBg="bg-white">
      <span id="travel" className="sr-only -top-24 relative" />

      <div className="px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 sm:pb-10">
          <div className="space-y-2.5 max-w-2xl">
            <div className="w-8 h-[2px] bg-[#115eff]" />
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#115eff]">
              Host Venue
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.025em] leading-[1.15] text-[#003359]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {showHeaderButtons && (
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
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 border border-slate-200/90 rounded-[4px] overflow-hidden bg-white">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-9 bg-[#F8FAFC] flex flex-col justify-between space-y-6">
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
      </div>
    </SectionContainer>
  );
}
