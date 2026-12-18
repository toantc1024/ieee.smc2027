"use client";

import React from "react";
import { motion } from "motion/react";
import { Compass, Plane, Hotel, Navigation, ExternalLink } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { ViewportReveal, SPRING_LIFT } from "@/components/motion/motion-primitives";

export interface TravelAccommodationCard {
  iconType?: "hotel" | "plane" | "compass" | "navigation";
  title: string;
  subtitle: string;
  description: string;
  footerNote?: string;
  buttonLabel?: string;
  buttonUrl?: string;
}

export function buildDefaultTravelCards(
  hotelBookingUrl = "https://www.marriott.com/en-us/hotels/sgnsi-sheraton-saigon-grand-opera-hotel/overview/",
  airportDistance = "7 km from Tan Son Nhat Airport"
): TravelAccommodationCard[] {
  return [
    {
      iconType: "hotel",
      title: "Headquarters Accommodation",
      subtitle: "Sheraton Saigon Grand Opera Hotel",
      description:
        "5-star conference venue at 88 Dong Khoi, District 1. Negotiated delegate room block details will be posted ahead of Early Bird registration.",
      buttonLabel: "View Hotel Property",
      buttonUrl: hotelBookingUrl,
    },
    {
      iconType: "plane",
      title: "Nearby District 1 Hotels",
      subtitle: "5–10 Minute Walk Radius",
      description:
        "Over 15 international 4-star and 5-star hotels operate along Dong Khoi, Nguyen Hue, and Lam Son Square.",
      footerNote: airportDistance.replace(/[()~]/g, "").trim(),
    },
    {
      iconType: "navigation",
      title: "Time Zone & Connectivity",
      subtitle: "Indochina Time • UTC+7",
      description:
        "5G eSIMs and high-speed fiber Wi-Fi are available directly at SGN Terminal 2 arrivals and throughout the hotel.",
      footerNote: "Standard Voltage: 220V • 50Hz",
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
  subtitle = "Headquarters hotel room block and walkable District 1 lodging options.",
  hotelBookingUrl = "https://www.marriott.com/en-us/hotels/sgnsi-sheraton-saigon-grand-opera-hotel/overview/",
  airportDistance = "7 km from Tan Son Nhat Airport",
  cards,
}: TravelAccommodationProps) {
  const safeCards =
    Array.isArray(cards) && cards.length > 0
      ? cards
      : buildDefaultTravelCards(hotelBookingUrl, airportDistance);

  const getIcon = (t?: TravelAccommodationCard["iconType"]) => {
    if (t === "plane") return Plane;
    if (t === "compass") return Compass;
    if (t === "navigation") return Navigation;
    return Hotel;
  };

  return (
    <SectionContainer id="travel-guide" fullWidthBg="bg-white">
      <ViewportReveal className="py-7 sm:py-9 space-y-5">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {safeCards.map((card, idx) => {
            const Icon = getIcon(card.iconType);
            return (
              <motion.div
                key={idx}
                {...subItemAttr(["cards", idx])}
                whileHover={{ y: -2 }}
                transition={SPRING_LIFT}
                className="rounded-2xl bg-slate-50/90 hover:bg-white border border-slate-200/90 hover:border-[#00629B]/40 p-5 shadow-2xs transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#00629B]/10 text-[#00629B] flex items-center justify-center">
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#00629B]">
                      {card.subtitle}
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                      {card.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                {card.buttonUrl ? (
                  <a
                    href={card.buttonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00629B] hover:underline pt-3 border-t border-slate-200/70"
                  >
                    <span>{card.buttonLabel || "Open"}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : card.footerNote ? (
                  <div className="text-xs font-semibold text-slate-500 pt-3 border-t border-slate-200/70">
                    {card.footerNote.replace(/[()~]/g, "")}
                  </div>
                ) : null}
              </motion.div>
            );
          })}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default TravelAccommodationSection;
