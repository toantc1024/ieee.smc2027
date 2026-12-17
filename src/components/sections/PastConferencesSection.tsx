"use client";

import React from "react";
import { Globe, ExternalLink, Calendar } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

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
    city: "Bellevue, Washington, USA",
    theme: "Autonomous Machine Intelligence for Global Societal Challenges",
    dates: "October 4–7, 2026",
    proceedingsUrl: "https://ieeexplore.ieee.org",
  },
  {
    year: "2025",
    city: "Vienna, Austria",
    theme: "Sustainable Human-Centric Cybernetics & Intelligent Ecosystems",
    dates: "October 5–8, 2025",
    proceedingsUrl: "https://ieeexplore.ieee.org",
  },
  {
    year: "2024",
    city: "Kuching, Sarawak, Malaysia",
    theme: "Connected Cyber-Physical Systems for Resilient Futures",
    dates: "October 6–10, 2024",
    proceedingsUrl: "https://ieeexplore.ieee.org",
  },
  {
    year: "2023",
    city: "Honolulu, Hawaii, USA",
    theme: "Human-Machine Convergence in the Era of Generative AI",
    dates: "October 1–4, 2023",
    proceedingsUrl: "https://ieeexplore.ieee.org",
  },
  {
    year: "2022",
    city: "Prague, Czech Republic",
    theme: "Next-Generation Cybernetics and Cognitive Automation",
    dates: "October 9–12, 2022",
    proceedingsUrl: "https://ieeexplore.ieee.org",
  },
];

export function PastConferencesSection({
  conferences = PAST_CONFERENCES,
  title = "Past IEEE SMC Conferences",
  subtitle = "International heritage of the IEEE Systems, Man, and Cybernetics Society flagship annual conference",
}: PastConferencesProps) {
  const safeConferences = Array.isArray(conferences) ? conferences : PAST_CONFERENCES;

  return (
    <SectionContainer id="past-conferences" fullWidthBg="bg-white">
      <div className="py-7 sm:py-9 w-full">
        <div className="space-y-1 max-w-3xl pb-5">
          <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] text-[#004B87] leading-tight">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-[#3B5F8A]">
            {subtitle}
          </p>
        </div>

        {safeConferences.length === 0 ? (
          <p className="text-sm text-[#52739C]">No past conferences listed.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {safeConferences.map((conf, idx) => {
              const linkLabel = conf.proceedingsLabel || "IEEE Xplore Proceedings";
              return (
                <div
                  key={`${conf.year}-${idx}`}
                  {...subItemAttr(["conferences", idx])}
                  className="p-4 rounded-lg bg-[#F4F8FD] border border-[#D4E4F2] hover:border-[#00629B] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-lg font-extrabold text-[#00629B] tabular-nums">
                        IEEE SMC {conf.year}
                      </span>
                      <span className="text-xs text-[#52739C] flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#00629B]" />
                        {conf.dates}
                      </span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-[#004B87] flex items-center gap-1.5 mb-1.5">
                      <Globe className="w-3.5 h-3.5 text-[#00629B] shrink-0" />
                      {conf.city}
                    </h4>
                    <p className="text-xs text-[#2A4D77] leading-relaxed italic">
                      &ldquo;{conf.theme}&rdquo;
                    </p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#D4E4F2] text-right">
                    {conf.proceedingsUrl ? (
                      <a
                        href={conf.proceedingsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-[#00629B] hover:underline inline-flex items-center gap-1"
                      >
                        <span>{linkLabel}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-xs font-semibold text-[#00629B] inline-flex items-center gap-1">
                        <span>{linkLabel}</span>
                        <ExternalLink className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
