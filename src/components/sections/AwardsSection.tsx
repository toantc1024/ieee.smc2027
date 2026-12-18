"use client";

import React from "react";
import { motion } from "motion/react";
import { Award, Trophy, Medal, Star } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { ViewportReveal, SPRING_LIFT } from "@/components/motion/motion-primitives";

export interface EditableAwardItem {
  title: string;
  description: string;
  prize: string;
  iconType?: "trophy" | "medal" | "award" | "star";
  recognitionLabel?: string;
}

interface AwardsProps {
  awards?: EditableAwardItem[];
  title?: string;
  subtitle?: string;
}

export const AWARDS_LIST: Array<EditableAwardItem & { icon: typeof Trophy }> = [
  {
    icon: Trophy,
    iconType: "trophy",
    title: "Best Overall Conference Paper Award",
    description:
      "Highest scientific novelty, methodology, and impact across all tracks.",
    prize: "IEEE SMC Plaque & Honorarium",
  },
  {
    icon: Medal,
    iconType: "medal",
    title: "Best Student Paper Award",
    description:
      "Outstanding paper authored and presented primarily by an enrolled student.",
    prize: "Student Honorarium & Certificate",
  },
  {
    icon: Award,
    iconType: "award",
    title: "Franklin V. Taylor Memorial Award",
    description:
      "Society distinction for exemplary research in human-machine systems.",
    prize: "Society Medal & Gala Recognition",
  },
  {
    icon: Star,
    iconType: "star",
    title: "Norbert Wiener Cybernetics Award",
    description:
      "Breakthrough theoretical and experimental advances in cybernetics.",
    prize: "Society Medal & Gala Recognition",
  },
];

function resolveAwardIcon(iconType: EditableAwardItem["iconType"], idx: number) {
  switch (iconType) {
    case "trophy":
      return Trophy;
    case "medal":
      return Medal;
    case "award":
      return Award;
    case "star":
      return Star;
    default:
      return AWARDS_LIST[idx % AWARDS_LIST.length].icon;
  }
}

export function AwardsSection({
  awards = AWARDS_LIST,
  title = "IEEE SMC 2027 Honors & Paper Awards",
  subtitle = "Presented at the Gala Banquet on October 8, 2027 · Sheraton Saigon Grand Opera.",
}: AwardsProps) {
  const safeAwards = Array.isArray(awards) && awards.length > 0 ? awards : AWARDS_LIST;

  return (
    <SectionContainer id="awards" fullWidthBg="bg-[#F8FAFC]">
      <ViewportReveal className="py-7 sm:py-9 space-y-4">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {safeAwards.map((item, idx) => {
            const Icon = resolveAwardIcon(item.iconType, idx);
            return (
              <motion.div
                key={idx}
                {...subItemAttr(["awards", idx])}
                whileHover={{ y: -3 }}
                transition={SPRING_LIFT}
                className="rounded-2xl bg-white border border-slate-200/90 hover:border-[#115EFF]/40 p-4 shadow-2xs hover:shadow-md transition-colors flex items-start gap-3.5"
              >
                <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-700 flex items-center justify-center shrink-0">
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#115EFF]/8 text-[#115EFF] border border-[#115EFF]/20 text-[11px] font-bold">
                      {item.prize}
                    </span>
                    {item.recognitionLabel && (
                      <span className="text-[11px] font-medium text-slate-400">
                        {item.recognitionLabel}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default AwardsSection;
