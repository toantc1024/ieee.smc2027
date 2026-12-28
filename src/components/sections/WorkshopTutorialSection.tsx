"use client";

import React from "react";
import { motion } from "motion/react";
import { BookOpen, FileCheck, Check, ArrowUpRight } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { ViewportReveal, SPRING_LIFT } from "@/components/motion/motion-primitives";

export interface WorkshopTutorialCard {
  iconType?: "workshop" | "tutorial";
  title: string;
  description: string;
  bullets: Array<{ text: string }>;
  footerLabel: string;
  footerValue: string;
  footerHref?: string;
}

export function buildDefaultWorkshopCards(
  proposalDeadline = "February 15, 2027",
  contactEmail = "ieeesmc2027@hcmute.edu.vn"
): WorkshopTutorialCard[] {
  return [
    {
      iconType: "workshop",
      title: "Technical Workshop Proposals",
      description:
        "Half-day or full-day forums on emerging research across SSE, CYB, and HMS.",
      bullets: [
        { text: "Half-day 3.5h or Full-day 7h format" },
        { text: "Peer-reviewed workshop papers" },
        { text: "Eligible for IEEE Xplore® proceedings" },
      ],
      footerLabel: "Proposal Deadline",
      footerValue: proposalDeadline,
      footerHref: `mailto:${contactEmail}?subject=IEEE%20SMC%202027%20Workshop%20Proposal`,
    },
    {
      iconType: "tutorial",
      title: "Hands-On Tutorials",
      description:
        "Practical training on modern algorithms, robotics toolkits, and human-AI systems.",
      bullets: [
        { text: "2-hour or 3-hour structured sessions" },
        { text: "Open to students, academics & engineers" },
        { text: "Live code notebooks & system demos" },
      ],
      footerLabel: "Proposal Deadline",
      footerValue: proposalDeadline,
      footerHref: `mailto:${contactEmail}?subject=IEEE%20SMC%202027%20Tutorial%20Proposal`,
    },
  ];
}

export interface WorkshopTutorialProps {
  title?: string;
  subtitle?: string;
  proposalDeadline?: string;
  contactEmail?: string;
  cards?: WorkshopTutorialCard[];
}

export function WorkshopTutorialSection({
  title = "Workshops & Tutorial Proposals",
  subtitle = "Pre-conference sessions on October 6, 2027 · Proposals due February 15, 2027.",
  proposalDeadline = "February 15, 2027",
  contactEmail = "ieeesmc2027@hcmute.edu.vn",
  cards,
}: WorkshopTutorialProps) {
  const safeCards = Array.isArray(cards)
    ? cards
    : buildDefaultWorkshopCards(proposalDeadline, contactEmail);

  return (
    <SectionContainer id="workshops" fullWidthBg="bg-white">
      <ViewportReveal className="py-8 sm:py-10 space-y-5">
        <div className="space-y-1.5 max-w-3xl">
          <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold tracking-tight text-[#023051] whitespace-pre-line">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm sm:text-base text-slate-600 whitespace-pre-line leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {safeCards.map((card, idx) => {
            const Icon = card.iconType === "tutorial" ? BookOpen : FileCheck;
            const mailHref =
              card.footerHref ||
              `mailto:${contactEmail}?subject=IEEE%20SMC%202027%20Proposal`;

            return (
              <motion.div
                key={idx}
                {...subItemAttr(["cards", idx])}
                whileHover={{ y: -3 }}
                transition={SPRING_LIFT}
                className="rounded-2xl bg-slate-50/90 hover:bg-white border border-slate-200/90 hover:border-[#023051]/45 p-5 sm:p-6 shadow-2xs hover:shadow-md transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#023051] text-white shadow-2xs flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    {(card.footerLabel || card.footerValue) && (
                      <span className="px-3 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold whitespace-pre-line">
                        {card.footerLabel ? `${card.footerLabel}: ` : "Due "}
                        {card.footerValue || proposalDeadline}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-extrabold text-[#023051] whitespace-pre-line">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                      {card.description}
                    </p>
                  </div>

                  <ul className="space-y-1.5 pt-1">
                    {(card.bullets || []).map((b, bIdx) => (
                      <li
                        key={bIdx}
                        {...subItemAttr(["cards", idx, "bullets", bIdx])}
                        className="flex items-start gap-2 text-sm text-[#023051]/90 font-medium"
                      >
                        <Check className="w-4 h-4 text-[#023051] mt-0.5 shrink-0" />
                        <span>{b.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3.5 border-t border-slate-200/80 flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">
                    {contactEmail}
                  </span>
                  <a
                    href={mailHref}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white text-xs sm:text-sm font-bold shadow-2xs transition-colors shrink-0"
                  >
                    <span>Submit Proposal</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </motion.div>
            );
          })}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default WorkshopTutorialSection;
