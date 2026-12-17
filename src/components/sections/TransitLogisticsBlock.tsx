"use client";

import React from "react";
import Image from "next/image";
import { Building2, ExternalLink, Globe, Plane } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

export interface TransitHighlightCard {
  image?: string;
  title: string;
  description: string;
  footerText?: string;
  linkLabel?: string;
  linkUrl?: string;
}

export const DEFAULT_TRANSIT_CARDS: TransitHighlightCard[] = [
  {
    image: "/assets/3d/visa-travel-3d.png",
    title: "Vietnam Visa Applications",
    description:
      "Citizens of all countries are eligible for a 90-day single or multiple-entry electronic visa via the official government portal.",
    linkLabel: "evisa.gov.vn",
    linkUrl: CONFERENCE_INFO.visaUrl,
  },
  {
    image: "/assets/3d/airport-plane-3d.png",
    title: "Tan Son Nhat Airport",
    description:
      "Tan Son Nhat International Airport is located 7 km from the venue. Airport taxis, hotel transfers, and ride-hailing are readily available.",
    footerText: "Distance to venue: ~7 km, 20–30 mins",
  },
  {
    image: "/assets/3d/hotel-venue-3d.png",
    title: "Dong Khoi District & Metro Line 1",
    description:
      "Steps away from Saigon Opera House, Nguyen Hue Walking Street, and Metro Line 1 Station, with easy access to dining, landmarks, and hotels.",
    footerText: "District 1, Ho Chi Minh City",
  },
];

export interface TransitLogisticsBlockProps {
  title?: string;
  subtitle?: string;
  cards?: TransitHighlightCard[];
}

export function TransitLogisticsBlock({
  title = "",
  subtitle = "",
  cards = DEFAULT_TRANSIT_CARDS,
}: TransitLogisticsBlockProps) {
  const list = Array.isArray(cards) ? cards : [];
  const transitIcons = [Globe, Plane, Building2];

  return (
    <SectionContainer id="transit-logistics" fullWidthBg="bg-[#F4F8FD]">
      <div className="py-6 sm:py-8">
        {(title || subtitle) && (
          <div className="pb-4 space-y-1 max-w-2xl">
            {title && (
              <h2 className="text-xl sm:text-2xl font-bold text-[#004B87] tracking-tight">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#3B5F8A]">{subtitle}</p>
            )}
          </div>
        )}

        {list.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#BFD5EA] bg-white p-6 text-center text-sm text-[#52739C]">
            No transit cards configured.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {list.map((card, idx) => {
              const FallbackIcon = transitIcons[idx % transitIcons.length];
              const showCustomImage =
                card.image && !card.image.startsWith("/assets/3d/");

              return (
                <div
                  key={idx}
                  {...subItemAttr(["cards", idx])}
                  className="p-4 sm:p-5 bg-white border border-[#D4E4F2] hover:border-[#00629B] rounded-lg flex flex-col justify-between transition-colors group"
                >
                  <div>
                    <div className="w-9 h-9 rounded-md bg-[#EBF4FB] border border-[#BFD5EA] group-hover:bg-[#00629B] text-[#00629B] group-hover:text-white flex items-center justify-center mb-3 transition-colors">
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
      </div>
    </SectionContainer>
  );
}
