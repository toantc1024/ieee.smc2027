"use client";

import React from "react";
import { motion } from "motion/react";
import { ExternalLink, MapPin } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { ViewportReveal, SPRING_LIFT } from "@/components/motion/motion-primitives";

export interface PastConferenceItem {
  year: string;
  city: string;
  theme: string;
  dates: string;
  proceedingsUrl?: string;
  proceedingsLabel?: string;
}

interface PastConferencesProps {
  conferences?: PastConferenceItem[];
  title?: string;
  subtitle?: string;
  showHostCard?: boolean;
  hostBadge?: string;
  hostYear?: string;
  hostCity?: string;
  hostDates?: string;
}

export const PAST_CONFERENCES: PastConferenceItem[] = [
  {
    year: "2026",
    city: "Bellevue, USA",
    theme: "Autonomous Machine Intelligence for Global Challenges",
    dates: "Oct 4–7, 2026",
    proceedingsUrl: "https://ieeexplore.ieee.org/xpl/conhome/1000709/all-proceedings",
  },
  {
    year: "2025",
    city: "Vienna, Austria",
    theme: "Sustainable Human-Centric Cybernetics",
    dates: "Oct 5–8, 2025",
    proceedingsUrl: "https://ieeexplore.ieee.org/xpl/conhome/1000709/all-proceedings",
  },
  {
    year: "2024",
    city: "Kuching, Malaysia",
    theme: "Connected Cyber-Physical Systems",
    dates: "Oct 6–10, 2024",
    proceedingsUrl: "https://ieeexplore.ieee.org/xpl/conhome/1000709/all-proceedings",
  },
  {
    year: "2023",
    city: "Honolulu, USA",
    theme: "Human-Machine Convergence in Generative AI",
    dates: "Oct 1–4, 2023",
    proceedingsUrl: "https://ieeexplore.ieee.org/xpl/conhome/1000709/all-proceedings",
  },
  {
    year: "2022",
    city: "Prague, Czechia",
    theme: "Next-Generation Cybernetics & Cognitive Automation",
    dates: "Oct 9–12, 2022",
    proceedingsUrl: "https://ieeexplore.ieee.org/xpl/conhome/1000709/all-proceedings",
  },
];

export function PastConferencesSection({
  conferences,
  title = "Global IEEE SMC Heritage",
  subtitle = "Flagship host cities leading up to IEEE SMC 2027 in Ho Chi Minh City.",
  showHostCard = true,
  hostBadge = "2027 HOST",
  hostYear = "2027",
  hostCity = "Ho Chi Minh City",
  hostDates = "Oct 6–10, 2027",
}: PastConferencesProps) {
  const safeConferences = Array.isArray(conferences)
    ? conferences
    : PAST_CONFERENCES;

  return (
    <SectionContainer id="past-conferences" fullWidthBg="bg-white">
      <ViewportReveal className="py-8 sm:py-10 space-y-5">
        <div className="space-y-1.5 max-w-3xl">
          <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold tracking-tight text-[#004776]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm sm:text-base text-slate-600">{subtitle}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
          {/* Editable Active 2027 Destination Anchor */}
          {showHostCard && (
            <div className="rounded-2xl bg-gradient-to-br from-[#0052CC] via-[#0066FF] to-[#0284C7] text-white p-4 border border-[#0066FF]/40 shadow-md shadow-[#0066FF]/15 flex flex-col justify-between gap-2.5">
              <div>
                {hostBadge && (
                  <span className="inline-block px-2 py-0.5 rounded bg-white/20 text-white text-[11px] font-bold mb-1.5">
                    {hostBadge}
                  </span>
                )}
                <div className="text-2xl sm:text-3xl font-extrabold tabular-nums text-white leading-none">
                  {hostYear}
                </div>
                {hostCity && (
                  <div className="text-sm font-bold text-white/95 mt-2 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-white" />
                    <span>{hostCity}</span>
                  </div>
                )}
              </div>
              {hostDates && (
                <div className="text-xs text-white/90 font-semibold pt-2 border-t border-white/20">
                  {hostDates}
                </div>
              )}
            </div>
          )}

          {safeConferences.map((conf, idx) => {
            const url =
              !conf.proceedingsUrl ||
              conf.proceedingsUrl === "https://ieeexplore.ieee.org"
                ? "https://ieeexplore.ieee.org/xpl/conhome/1000709/all-proceedings"
                : conf.proceedingsUrl;
            return (
              <motion.a
                key={idx}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                {...subItemAttr(["conferences", idx])}
                whileHover={{ y: -3 }}
                transition={SPRING_LIFT}
                className="group rounded-2xl bg-slate-50/90 hover:bg-white border border-slate-200/90 hover:border-[#0066FF]/45 p-4 shadow-2xs hover:shadow-md transition-colors flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xl sm:text-2xl font-extrabold tabular-nums text-[#004776] group-hover:text-[#0066FF] transition-colors leading-none">
                      {conf.year}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0066FF] transition-colors" />
                  </div>
                  <div className="text-sm font-bold text-[#004776] mt-1.5">
                    {conf.city}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-3 leading-snug">
                    {conf.theme}
                  </p>
                </div>
                <div className="text-xs font-semibold text-slate-500 group-hover:text-[#0066FF] transition-colors pt-2 border-t border-slate-200/70 space-y-0.5">
                  {conf.dates && <div>{conf.dates}</div>}
                  {conf.proceedingsLabel &&
                    conf.proceedingsLabel !== conf.dates && (
                      <div className="text-[11px] text-[#0066FF]">
                        {conf.proceedingsLabel}
                      </div>
                    )}
                </div>
              </motion.a>
            );
          })}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default PastConferencesSection;
