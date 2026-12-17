"use client";

import React from "react";
import { BookOpen, FileCheck } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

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
        "Workshops provide an interactive forum where researchers discuss emerging topics, share preliminary findings, and establish interdisciplinary research collaborations.",
      bullets: [
        { text: "Format: Half-day 3.5 hours or Full-day 7 hours" },
        { text: "Includes invited talks and peer-reviewed contributed presentations" },
        { text: "Accepted workshop papers submitted to IEEE Xplore" },
      ],
      footerLabel: "Proposal Deadline",
      footerValue: proposalDeadline,
    },
    {
      iconType: "tutorial",
      title: "Hands-On Tutorials",
      description:
        "Tutorials deliver educational overviews and practical training on contemporary algorithms, robotics toolkits, and machine intelligence architectures.",
      bullets: [
        { text: "Format: 2-hour or 3-hour focused instruction" },
        { text: "Targeted at graduate students and industry practitioners" },
        { text: "Interactive code notebooks and hardware demonstrations" },
      ],
      footerLabel: "Submission Contact",
      footerValue: contactEmail,
      footerHref: `mailto:${contactEmail}`,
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
  subtitle = "Propose hands-on tutorials and specialized workshops preceding the main technical conference program",
  proposalDeadline = "February 15, 2027",
  contactEmail = "ieeesmc2027@hcmute.edu.vn",
  cards,
}: WorkshopTutorialProps) {
  const safeCards = Array.isArray(cards)
    ? cards
    : buildDefaultWorkshopCards(proposalDeadline, contactEmail);

  return (
    <SectionContainer id="workshops" fullWidthBg="bg-white">
      <div className="py-7 sm:py-9 w-full">
        <div className="space-y-1 max-w-3xl pb-5">
          <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] text-[#004B87] leading-tight">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-[#3B5F8A]">
            {subtitle}
          </p>
        </div>

        {safeCards.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#BFD5EA] bg-[#F4F8FD] p-6 text-center text-sm text-[#52739C]">
            No workshop or tutorial cards added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {safeCards.map((card, idx) => {
              const Icon = card.iconType === "tutorial" ? BookOpen : FileCheck;
              return (
                <div
                  key={idx}
                  {...subItemAttr(["cards", idx])}
                  className="p-4 sm:p-5 rounded-lg bg-[#F4F8FD] border border-[#D4E4F2] hover:border-[#00629B] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="w-9 h-9 rounded-md bg-[#EBF4FB] border border-[#BFD5EA] text-[#00629B] flex items-center justify-center mb-3">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[#004B87] mb-1.5">{card.title}</h3>
                    <p className="text-xs sm:text-sm text-[#2A4D77] leading-relaxed mb-3">
                      {card.description}
                    </p>
                    {Array.isArray(card.bullets) && card.bullets.length > 0 && (
                      <ul className="space-y-1.5 text-xs text-[#2A4D77]">
                        {card.bullets.map((b, bIdx) => (
                          <li
                            key={bIdx}
                            {...subItemAttr(["cards", idx, "bullets", bIdx])}
                            className="flex items-center gap-2"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#00629B] shrink-0" />
                            <span>{b.text}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {(card.footerLabel || card.footerValue) && (
                    <div className="mt-4 pt-3 border-t border-[#D4E4F2] flex items-center justify-between text-xs">
                      <span className="text-[#52739C] font-medium">{card.footerLabel}</span>
                      {card.footerHref ? (
                        <a href={card.footerHref} className="font-bold text-[#00629B] hover:underline">
                          {card.footerValue}
                        </a>
                      ) : (
                        <span className="font-bold text-[#00629B]">{card.footerValue}</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
