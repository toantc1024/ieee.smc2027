"use client";

import React from "react";
import { Compass, Plane, Hotel, Navigation, ExternalLink } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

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
      title: "Official Conference Hotel",
      subtitle: "Sheraton Saigon Grand Opera Hotel",
      description:
        "Located in District 1 along historic Dong Khoi street, within walking distance of the Saigon Opera House, Notre Dame Cathedral, and the Saigon River.",
      buttonLabel: "Book Conference Rate",
      buttonUrl: hotelBookingUrl,
    },
    {
      iconType: "plane",
      title: "Airport Transit",
      subtitle: "Tan Son Nhat International Airport",
      description: `Distance: ${airportDistance}. Official metered taxis and ride-hailing apps operate 24/7 directly outside international arrivals.`,
      footerNote: "Estimated Taxi Fare: 150,000 – 250,000 VND / $6 – $10 USD",
    },
    {
      iconType: "navigation",
      title: "City Navigation",
      subtitle: "District 1 Center",
      description:
        "The city center is pedestrian-friendly with hundreds of dining establishments, coffee shops, and cultural landmarks within a 10-minute walk from the venue.",
      footerNote: "Local Time Zone: Indochina Time UTC+7",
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
  title = "Travel & Accommodation Guide",
  subtitle = "Information for attendees traveling to Ho Chi Minh City, airport transit, and hotel accommodations",
  hotelBookingUrl = "https://www.marriott.com/en-us/hotels/sgnsi-sheraton-saigon-grand-opera-hotel/overview/",
  airportDistance = "7 km from Tan Son Nhat Airport",
  cards,
}: TravelAccommodationProps) {
  const safeCards = Array.isArray(cards)
    ? cards
    : buildDefaultTravelCards(hotelBookingUrl, airportDistance);

  return (
    <SectionContainer id="travel-guide" fullWidthBg="bg-white">
      <div className="py-7 sm:py-9 w-full">
        <div className="space-y-1 max-w-3xl pb-5">
          <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] text-[#004B87] leading-tight">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-[#3B5F8A]">
            {subtitle}
          </p>
        </div>

        {safeCards.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#BFD5EA] bg-[#F4F8FD] p-6 text-center text-sm text-[#52739C]">
            No travel cards configured yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {safeCards.map((card, idx) => {
              const Icon =
                card.iconType === "plane"
                  ? Plane
                  : card.iconType === "compass"
                    ? Compass
                    : card.iconType === "navigation"
                      ? Navigation
                      : Hotel;
              return (
                <div
                  key={idx}
                  {...subItemAttr(["cards", idx])}
                  className="p-4 sm:p-5 rounded-lg bg-[#F4F8FD] border border-[#D4E4F2] hover:border-[#00629B] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="w-9 h-9 rounded-md bg-[#EBF4FB] border border-[#BFD5EA] text-[#00629B] flex items-center justify-center mb-3">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-bold text-[#004B87] mb-1">{card.title}</h3>
                    {card.subtitle && (
                      <p className="text-xs font-semibold text-[#00629B] mb-1.5">{card.subtitle}</p>
                    )}
                    <p className="text-xs sm:text-sm text-[#2A4D77] leading-relaxed mb-3">
                      {card.description}
                    </p>
                  </div>

                  {(card.buttonLabel || card.footerNote) && (
                    <div className="space-y-2">
                      {card.footerNote && (
                        <div className="p-2.5 bg-white rounded border border-[#D4E4F2] text-xs text-[#3B5F8A]">
                          {card.footerNote}
                        </div>
                      )}
                      {card.buttonLabel && (
                        <a
                          href={card.buttonUrl || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-1.5 h-8.5 px-3.5 rounded-md bg-[#00629B] hover:bg-[#004F7C] text-white text-xs font-semibold transition-colors"
                        >
                          <span>{card.buttonLabel}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
