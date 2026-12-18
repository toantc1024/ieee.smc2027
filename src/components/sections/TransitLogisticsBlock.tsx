"use client";

import React from "react";
import { motion } from "motion/react";
import { Building2, ExternalLink, Globe, Plane } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { ViewportReveal, SPRING_LIFT } from "@/components/motion/motion-primitives";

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
    title: "90-Day Vietnam e-Visa",
    description:
      "Citizens of all countries can apply online for single or multiple-entry e-Visa in 3–5 business days.",
    linkLabel: "Official Portal: evisa.gov.vn",
    linkUrl: CONFERENCE_INFO.visaUrl,
  },
  {
    title: "Tan Son Nhat Airport — SGN",
    description:
      "International Terminal 2 is 7 km from Sheraton Saigon. Grab, Vinasun, and Mai Linh taxis run 24/7.",
    footerText: "7 km • 20–30 min • $6–$10 USD",
  },
  {
    title: "District 1 & Metro Line 1",
    description:
      "200 m from Opera House Metro Station and steps from Nguyen Hue Walking Street, dining, and hotels.",
    footerText: "Walkable Downtown Saigon",
  },
];

export interface TransitLogisticsBlockProps {
  title?: string;
  subtitle?: string;
  cards?: TransitHighlightCard[];
}

export function TransitLogisticsBlock({
  title = "Airport Transit & Local Access",
  subtitle = "Seamless arrival from Tan Son Nhat International Airport to District 1.",
  cards = DEFAULT_TRANSIT_CARDS,
}: TransitLogisticsBlockProps) {
  const list =
    Array.isArray(cards) && cards.length > 0 ? cards : DEFAULT_TRANSIT_CARDS;
  const transitIcons = [Globe, Plane, Building2];

  return (
    <SectionContainer id="transit-logistics" fullWidthBg="bg-[#F8FAFC]">
      <ViewportReveal className="py-7 sm:py-9 space-y-5">
        {(title || subtitle) && (
          <div className="space-y-1 max-w-2xl">
            {title && (
              <h2 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tracking-tight">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {list.map((card, idx) => {
            const Icon = transitIcons[idx % transitIcons.length];
            return (
              <motion.div
                key={idx}
                {...subItemAttr(["cards", idx])}
                whileHover={{ y: -2 }}
                transition={SPRING_LIFT}
                className="rounded-2xl bg-white border border-slate-200/90 hover:border-[#00629B]/40 p-5 shadow-2xs transition-colors flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#00629B]/10 text-[#00629B] flex items-center justify-center">
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                {card.linkUrl ? (
                  <a
                    href={card.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#00629B] hover:underline pt-3 border-t border-slate-100"
                  >
                    <span>{card.linkLabel || card.linkUrl}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : card.footerText ? (
                  <div className="text-xs font-semibold text-slate-500 pt-3 border-t border-slate-100">
                    {card.footerText}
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

export default TransitLogisticsBlock;
