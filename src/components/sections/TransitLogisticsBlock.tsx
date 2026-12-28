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
    title: "90-Day e-Visa at evisa.gov.vn",
    description:
      "All nationalities eligible online in 3–5 business days for single or multiple entry.",
    linkLabel: "Apply at evisa.gov.vn",
    linkUrl: CONFERENCE_INFO.visaUrl,
  },
  {
    title: "7 km / 25 min from SGN Airport",
    description:
      "Tan Son Nhat Terminal 2 to Sheraton Saigon via 24/7 Grab app, Vinasun, or Mai Linh taxi.",
    footerText: "7 km • 25 min • $6–$10 USD",
  },
  {
    title: "200 m to Opera Metro Station",
    description:
      "Metro Line 1 access on Dong Khoi Street, steps from Nguyen Hue Boulevard and hotels.",
    footerText: "Walkable District 1 Core",
  },
];

export interface TransitLogisticsBlockProps {
  title?: string;
  subtitle?: string;
  cards?: TransitHighlightCard[];
}

export function TransitLogisticsBlock({
  title = "Airport Transit & Local Access",
  subtitle = "7 km / 25 min arrival from Tan Son Nhat International Airport to District 1.",
  cards,
}: TransitLogisticsBlockProps) {
  const list = Array.isArray(cards) ? cards : DEFAULT_TRANSIT_CARDS;
  const transitIcons = [Globe, Plane, Building2];

  return (
    <SectionContainer id="transit-logistics" fullWidthBg="bg-[#F8FAFC]">
      <ViewportReveal className="py-8 sm:py-10 space-y-5">
        {(title || subtitle) && (
          <div className="space-y-1.5 max-w-3xl">
            {title && (
              <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold text-[#023051] tracking-tight">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-sm sm:text-base font-medium text-slate-600">
                {subtitle}
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {list.map((card, idx) => {
            const Icon = transitIcons[idx % transitIcons.length];
            const showCustomImage =
              card.image && !card.image.startsWith("/assets/3d");
            return (
              <motion.div
                key={idx}
                {...subItemAttr(["cards", idx])}
                whileHover={{ y: -2 }}
                transition={SPRING_LIFT}
                className="rounded-2xl bg-white border border-slate-200/90 hover:border-[#023051]/40 p-5 shadow-2xs transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  {showCustomImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-[#023051] text-white shadow-2xs flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                  )}
                  <h3 className="text-lg font-extrabold text-[#023051]">
                    {card.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                {(card.footerText || card.linkUrl) && (
                  <div className="pt-3 border-t border-slate-100 space-y-1.5">
                    {card.footerText && (
                      <div className="text-xs sm:text-sm font-bold text-[#023051]">
                        {card.footerText}
                      </div>
                    )}
                    {card.linkUrl && (
                      <a
                        href={card.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#023051] hover:text-[#03406B] hover:underline"
                      >
                        <span>{card.linkLabel || card.linkUrl}</span>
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

export default TransitLogisticsBlock;
