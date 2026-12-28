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
  awards,
  title = "IEEE SMC 2027 Honors & Paper Awards",
  subtitle = "Presented at the Gala Banquet on October 8, 2027 · Sheraton Saigon Grand Opera.",
}: AwardsProps) {
  const safeAwards = Array.isArray(awards) ? awards : AWARDS_LIST;

  return (
    <SectionContainer id="awards" fullWidthBg="bg-[#F8FAFC]">
      <ViewportReveal className="py-8 sm:py-10 space-y-5">
        <div className="space-y-1.5 max-w-3xl">
          <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold tracking-tight text-[#004776]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm sm:text-base text-slate-600">{subtitle}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {safeAwards.map((item, idx) => {
            const Icon = resolveAwardIcon(item.iconType, idx);
            return (
              <motion.div
                key={idx}
                {...subItemAttr(["awards", idx])}
                whileHover={{ y: -3 }}
                transition={SPRING_LIFT}
                className="rounded-2xl bg-white border border-slate-200/90 hover:border-[#0066FF]/40 p-5 shadow-2xs hover:shadow-md transition-colors flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-700 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#004776] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#0066FF]/8 text-[#0066FF] border border-[#0066FF]/20 text-xs font-bold">
                      {item.prize}
                    </span>
                    {item.recognitionLabel && (
                      <span className="text-xs font-medium text-slate-500">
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
