"use client";

import React from "react";
import { motion } from "motion/react";
import {
  Building2,
  Compass,
  Plane,
  Hotel,
  Wifi,
  ExternalLink,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { ViewportReveal, SPRING_LIFT } from "@/components/motion/motion-primitives";

const STANDARD_AIRPORT_TEXT =
  "7 km • ~25 min from Tan Son Nhat International Airport";

export interface TravelAccommodationCard {
  iconType?: "hotel" | "building" | "wifi" | "plane" | "compass" | "navigation";
  title: string;
  subtitle: string;
  description: string;
  footerNote?: string;
  buttonLabel?: string;
  buttonUrl?: string;
}

function sanitizeTravelText(text?: string): string {
  if (!text) return "";
  return text
    .replace(/(\d)[–—]star/gi, "$1-star")
    .replace(/4[–-]5★/g, "4-5 Star")
    .replace(
      /7\s*km\s*(?:\/|•|-|–)?\s*\(?~?(?:20[–-]30\s*mins?|20\s*mins?|25\s*mins?)\s*from\s*(?:Tan Son Nhat(?: International)? Airport|SGN(?: Airport)?)\)?\.?/gi,
      STANDARD_AIRPORT_TEXT
    )
    .replace(
      /7\s*km\s*\/\s*25\s*min\s*from\s*SGN(?:\s*Airport)?\.?/gi,
      STANDARD_AIRPORT_TEXT
    )
    .replace(/\s*\(([^)]+)\)/g, " • $1");
}

function normalizeTravelCard(card: TravelAccommodationCard): TravelAccommodationCard {
  const cleanTitle = sanitizeTravelText(card.title);
  const isNearbyHotels =
    /nearby|4[–-]5/i.test(cleanTitle) && !/headquarters/i.test(cleanTitle);
  const isConnectivity = /esim|5g|wifi|power/i.test(cleanTitle);

  let iconType = card.iconType;
  if (isNearbyHotels) {
    iconType = "building";
  } else if (isConnectivity || iconType === "navigation") {
    iconType = "wifi";
  }

  let footerNote = card.footerNote;
  if (
    isNearbyHotels &&
    (!footerNote || /7\s*km|airport|sgn|20[–-]30/i.test(footerNote))
  ) {
    footerNote = "5-10 min walk to Dong Khoi plenary halls";
  } else if (footerNote) {
    footerNote = sanitizeTravelText(footerNote);
  }

  return {
    ...card,
    iconType,
    title: cleanTitle,
    subtitle: sanitizeTravelText(card.subtitle).replace(/5[–—]10/g, "5-10"),
    description: sanitizeTravelText(card.description),
    footerNote,
  };
}

export function buildDefaultTravelCards(
  hotelBookingUrl = "https://www.marriott.com/en-us/hotels/sgnsi-sheraton-saigon-grand-opera-hotel/overview/",
  airportDistance = STANDARD_AIRPORT_TEXT
): TravelAccommodationCard[] {
  void airportDistance;
  return [
    {
      iconType: "hotel",
      title: "Headquarters Hotel Block",
      subtitle: "Sheraton Saigon • 88 Dong Khoi",
      description:
        "5-star conference venue in District 1. Delegate room block opens ahead of the July 05, 2027 Early Bird cutoff.",
      buttonLabel: "Book Sheraton Saigon",
      buttonUrl: hotelBookingUrl,
    },
    {
      iconType: "building",
      title: "15+ Nearby 4-5 Star Hotels",
      subtitle: "5-10 Min Walk Radius",
      description:
        "International hotels line Dong Khoi, Nguyen Hue, and Lam Son Square right around the conference halls.",
      footerNote: "5-10 min walk to Dong Khoi plenary halls",
    },
    {
      iconType: "wifi",
      title: "5G eSIM & Power Specs",
      subtitle: "UTC+7 • 220V / 50Hz",
      description:
        "Instant 5G tourist eSIMs at SGN Terminal 2 arrivals and high-speed Wi-Fi across all conference floors.",
      footerNote: "Type A & C Plugs • UTC+7",
    },
  ];
}

interface TravelAccommodationProps {
  title?: string;
  subtitle?: string;
  hotelBookingUrl?: string;
  airportDistance?: string;
  cards?: TravelAccommodationCard[];
}

export function TravelAccommodationSection({
  title = "Accommodation & Stay Options",
  subtitle = `5-star headquarters hotel and walkable District 1 lodging • ${STANDARD_AIRPORT_TEXT}`,
  hotelBookingUrl = "https://www.marriott.com/en-us/hotels/sgnsi-sheraton-saigon-grand-opera-hotel/overview/",
  airportDistance = STANDARD_AIRPORT_TEXT,
  cards,
}: TravelAccommodationProps) {
  const safeCards = Array.isArray(cards)
    ? cards
    : buildDefaultTravelCards(hotelBookingUrl, airportDistance);

  const getIcon = (card: TravelAccommodationCard) => {
    const t = card.iconType;
    if (t === "building") return Building2;
    if (t === "wifi" || t === "navigation") return Wifi;
    if (t === "plane") return Plane;
    if (t === "compass") return Compass;
    return Hotel;
  };

  return (
    <SectionContainer id="travel-guide" fullWidthBg="bg-white">
      <ViewportReveal className="py-8 sm:py-10 space-y-5">
        <div className="space-y-1.5 max-w-3xl">
          <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold tracking-tight text-[#023051]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm sm:text-base font-medium text-slate-600">
              {subtitle}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {safeCards.map((card, idx) => {
            const Icon = getIcon(card);
            return (
              <motion.div
                key={idx}
                {...subItemAttr(["cards", idx])}
                whileHover={{ y: -2 }}
                transition={SPRING_LIFT}
                className="rounded-2xl bg-slate-50/90 hover:bg-white border border-slate-200/90 hover:border-[#023051]/40 p-5 shadow-2xs transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#023051] text-white shadow-2xs flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    {card.subtitle && (
                      <div className="text-xs font-bold uppercase tracking-wider text-[#023051]">
                        {card.subtitle}
                      </div>
                    )}
                    <h3 className="text-lg font-extrabold text-[#023051] mt-0.5">
                      {card.title}
                    </h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                {(card.buttonUrl || card.footerNote) && (
                  <div className="pt-3 border-t border-slate-200/70 space-y-2">
                    {card.footerNote && (
                      <div className="text-xs sm:text-sm font-bold text-[#023051]">
                        {card.footerNote}
                      </div>
                    )}
                    {card.buttonUrl && (
                      <a
                        href={card.buttonUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white text-xs sm:text-sm font-bold shadow-2xs transition-colors"
                      >
                        <span>{card.buttonLabel || "Book Hotel"}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default TravelAccommodationSection;
