"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Compass,
  ExternalLink,
  Mail,
  MapPin,
  Copy,
  Check,
  CalendarPlus,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";
import { downloadIcsFile } from "@/lib/calendar-export";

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
  hostInstitution = "IEEE Systems, Man, and Cybernetics Society",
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
  const [copiedAddr, setCopiedAddr] = useState(false);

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
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {showHeaderButtons && (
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
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#D4E4F2] rounded-lg overflow-hidden bg-white">
          <div className="lg:col-span-7 p-5 sm:p-6 bg-[#F4F8FD] flex flex-col justify-between space-y-5">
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
      </div>
    </SectionContainer>
  );
}
