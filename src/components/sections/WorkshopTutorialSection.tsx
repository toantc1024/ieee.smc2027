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
        "Interactive half-day or full-day forums on emerging interdisciplinary research in SSE, CYB, and HMS.",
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
        "Focused practical training on contemporary algorithms, robotics toolkits, and human-AI architectures.",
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
  subtitle = "Submit proposals by February 15, 2027 for pre-conference workshops and tutorials on October 6, 2027.",
  proposalDeadline = "February 15, 2027",
  contactEmail = "ieeesmc2027@hcmute.edu.vn",
  cards,
}: WorkshopTutorialProps) {
  const safeCards =
    Array.isArray(cards) && cards.length > 0
      ? cards
      : buildDefaultWorkshopCards(proposalDeadline, contactEmail);

  return (
    <SectionContainer id="workshops" fullWidthBg="bg-white">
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
          {safeCards.map((card, idx) => {
            const Icon = card.iconType === "tutorial" ? BookOpen : FileCheck;
            const mailHref =
              card.footerHref || `mailto:${contactEmail}?subject=IEEE%20SMC%202027%20Proposal`;

            return (
              <motion.div
                key={idx}
                {...subItemAttr(["cards", idx])}
                whileHover={{ y: -3 }}
                transition={SPRING_LIFT}
                className="rounded-2xl bg-slate-50/90 hover:bg-white border border-slate-200/90 hover:border-[#00629B]/40 p-5 sm:p-6 shadow-2xs hover:shadow-md transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#00629B]/10 text-[#00629B] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-mono font-bold">
                      Due {proposalDeadline}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {card.description}
                    </p>
                  </div>

                  <ul className="space-y-1.5 pt-1">
                    {(card.bullets || []).map((b, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-2 text-xs text-slate-700 font-medium"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                        <span>{b.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500">
                    {contactEmail}
                  </span>
                  <a
                    href={mailHref}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#00629B] hover:text-[#004B87] transition-colors"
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
