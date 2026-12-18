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
  conferences = PAST_CONFERENCES,
  title = "Global IEEE SMC Heritage",
  subtitle = "Flagship host cities leading up to IEEE SMC 2027 in Ho Chi Minh City.",
}: PastConferencesProps) {
  const safeConferences =
    Array.isArray(conferences) && conferences.length > 0
      ? conferences
      : PAST_CONFERENCES;

  return (
    <SectionContainer id="past-conferences" fullWidthBg="bg-white">
      <ViewportReveal className="py-7 sm:py-9 space-y-4">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Active 2027 Destination Anchor */}
          <div className="rounded-2xl bg-gradient-to-br from-[#0052CC] via-[#0066FF] to-[#0284C7] text-white p-3.5 border border-[#0066FF]/40 shadow-md shadow-[#0066FF]/15 flex flex-col justify-between gap-2.5">
            <div>
              <span className="inline-block px-2 py-0.5 rounded bg-white/20 text-white text-[10px] font-mono font-bold mb-1.5">
                2027 HOST
              </span>
              <div className="text-2xl font-extrabold font-mono text-white leading-none">
                2027
              </div>
              <div className="text-xs font-bold text-white/95 mt-1.5 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-white" />
                <span>Ho Chi Minh City</span>
              </div>
            </div>
            <div className="text-[11px] text-white/85 font-mono pt-2 border-t border-white/20">
              Oct 6–10, 2027
            </div>
          </div>

          {safeConferences.map((conf, idx) => {
            const url =
              !conf.proceedingsUrl || conf.proceedingsUrl === "https://ieeexplore.ieee.org"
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
                className="group rounded-2xl bg-slate-50/90 hover:bg-white border border-slate-200/90 hover:border-[#0066FF]/45 p-3.5 shadow-2xs hover:shadow-md transition-colors flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xl font-extrabold font-mono text-slate-900 group-hover:text-[#0066FF] transition-colors leading-none">
                      {conf.year}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0066FF] transition-colors" />
                  </div>
                  <div className="text-xs font-bold text-slate-800 mt-1.5">
                    {conf.city}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-snug">
                    {conf.theme}
                  </p>
                </div>
                <div className="text-[11px] font-mono text-slate-400 group-hover:text-[#0066FF] transition-colors pt-2 border-t border-slate-200/70">
                  {conf.proceedingsLabel || conf.dates}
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
