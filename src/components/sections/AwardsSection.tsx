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
      "Honoring highest scientific novelty, rigorous methodology, and practical impact across all conference tracks.",
    prize: "IEEE SMC Plaque & Honorarium",
  },
  {
    icon: Medal,
    iconType: "medal",
    title: "Best Student Paper Award",
    description:
      "Recognizing an outstanding paper whose primary author and presenter is an enrolled student.",
    prize: "Student Honorarium & Certificate",
  },
  {
    icon: Award,
    iconType: "award",
    title: "Franklin V. Taylor Memorial Award",
    description:
      "Flagship IEEE SMC Society distinction for exemplary research in human-machine systems.",
    prize: "Society Medal & Gala Recognition",
  },
  {
    icon: Star,
    iconType: "star",
    title: "Norbert Wiener Cybernetics Award",
    description:
      "Celebrating breakthrough theoretical and experimental advances in cybernetics and adaptive systems.",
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
  subtitle = "Presented at the Official Gala Banquet on October 8, 2027 at Sheraton Saigon Grand Opera Ballroom.",
}: AwardsProps) {
  const safeAwards = Array.isArray(awards) && awards.length > 0 ? awards : AWARDS_LIST;

  return (
    <SectionContainer id="awards" fullWidthBg="bg-[#F8FAFC]">
      <ViewportReveal className="py-8 sm:py-10 space-y-5">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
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
                className="rounded-2xl bg-white border border-slate-200/90 hover:border-amber-300 p-5 shadow-2xs hover:shadow-md transition-colors flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-700 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200/80 text-xs font-semibold">
                    {item.prize}
                  </span>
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
