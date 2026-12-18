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
              <p className="text-xs sm:text-sm font-medium text-slate-600">{subtitle}</p>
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
                className="rounded-2xl bg-white border border-slate-200/90 hover:border-[#0066FF]/40 p-5 shadow-2xs transition-colors flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#0066FF]/10 text-[#0066FF] flex items-center justify-center">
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
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0066FF] hover:text-[#0052CC] hover:underline pt-3 border-t border-slate-100"
                  >
                    <span>{card.linkLabel || card.linkUrl}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : card.footerText ? (
                  <div className="text-xs font-mono font-bold text-slate-700 pt-3 border-t border-slate-100">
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
