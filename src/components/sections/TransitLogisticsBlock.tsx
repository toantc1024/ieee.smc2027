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
    <SectionContainer id="transit-logistics" fullWidthBg="bg-[#F8FAFC]">
      <div className="px-4 sm:px-6 py-10 sm:py-12">
        {(title || subtitle) && (
          <div className="pb-6 space-y-2 max-w-2xl">
            {title && (
              <h2 className="text-2xl sm:text-3xl font-bold text-[#003359] tracking-tight">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-sm sm:text-base text-slate-600">{subtitle}</p>
            )}
          </div>
        )}

        {list.length === 0 ? (
          <div className="rounded-[4px] border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No transit cards configured.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {list.map((card, idx) => {
              const FallbackIcon = transitIcons[idx % transitIcons.length];
              const showCustomImage =
                card.image && !card.image.startsWith("/assets/3d/");

              return (
                <div
                  key={idx}
                  {...subItemAttr(["cards", idx])}
                  className="p-6 sm:p-7 bg-white hover:bg-[#115eff] border border-slate-200/90 hover:border-[#115eff] rounded-[4px] flex flex-col justify-between transition-colors duration-200 group"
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
      </div>
    </SectionContainer>
  );
}
