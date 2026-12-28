"use client";

import React, { useState } from "react";
import { motion, LayoutGroup } from "motion/react";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { ViewportReveal, SPRING_PILL } from "@/components/motion/motion-primitives";

export const AFFILIATED_PUBLICATIONS = [
  {
    name: "IEEE Transactions on Systems, Man, and Cybernetics: Systems",
    href: "https://www.ieeesmc.org/publications/transactions-on-smc-systems",
  },
  {
    name: "IEEE Transactions on Human-Machine Systems",
    href: "https://www.ieeesmc.org/publications/transactions-on-human-machine-systems",
  },
  {
    name: "IEEE Transactions on Cybernetics",
    href: "https://www.ieeesmc.org/publications/transactions-on-cybernetics",
  },
  {
    name: "IEEE Transactions on Computational Social Systems",
    href: "https://www.ieeesmc.org/publications/transactions-on-computational-social-systems",
  },
  {
    name: "IEEE Systems, Man, and Cybernetics Magazine",
    href: "https://www.ieeesmc.org/publications/smc-magazine",
  },
];

export function About({
  badge = "IEEE SMC Society × HCM-UTE",
  heading = "Flagship Society & Scholarly Publications",
  lead,
  theme = CONFERENCE_INFO.theme,
  publicationsTitle = "Affiliated IEEE SMC Society Journals",
  publications,
}: {
  badge?: string;
  heading?: string;
  lead?: string;
  body?: string;
  themeLabel?: string;
  pillars?: unknown;
  theme?: string;
  publicationsTitle?: string;
  publications?: typeof AFFILIATED_PUBLICATIONS;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const safePubs = Array.isArray(publications)
    ? publications
    : AFFILIATED_PUBLICATIONS;

  return (
    <SectionContainer id="about" fullWidthBg="bg-[#F5F9FF]">
      <ViewportReveal className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Concise Left Column */}
        <div className="lg:col-span-5 space-y-3.5">
          {badge && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0066FF]/10 text-[#0066FF] text-xs font-bold">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{badge}</span>
            </div>
          )}
          <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#004776] tracking-tight leading-tight">
            {heading}
          </h2>
          {lead ? (
            <p className="text-sm text-slate-600 leading-relaxed">{lead}</p>
          ) : (
            <p className="text-sm text-slate-600 leading-relaxed">
              First hosted in Vietnam by Ho Chi Minh City University of Technology and Engineering, advancing{" "}
              <strong className="text-[#004776] font-semibold">&ldquo;{theme}&rdquo;</strong>.
            </p>
          )}
          <div className="pt-1 flex flex-wrap gap-2.5">
            <a
              href="https://www.ieeesmc.org"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-[#004776] text-xs font-semibold shadow-2xs transition-colors"
            >
              <span>IEEE SMCS</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#0066FF]" />
            </a>
            <a
              href="https://ieeexplore.ieee.org"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-[#004776] text-xs font-semibold shadow-2xs transition-colors"
            >
              <span>IEEE Xplore®</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#0066FF]" />
            </a>
          </div>
        </div>

        {/* Right 7 Columns: Shared-Layout Hover Spotlight Journal Ledger */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="px-5 py-3 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#004776]">
              {publicationsTitle}
            </h3>
            <span className="text-[11px] font-semibold tabular-nums text-slate-400">
              {safePubs.length} Journals
            </span>
          </div>
          <LayoutGroup id="about-journals">
            <ul
              onMouseLeave={() => setHoveredIdx(null)}
              className="divide-y divide-slate-100"
            >
              {safePubs.map((pub, idx) => (
                <li
                  key={idx}
                  {...subItemAttr(["publications", idx])}
                  className="relative"
                >
                  {hoveredIdx === idx && (
                    <motion.div
                      layoutId="about-journal-spotlight"
                      transition={SPRING_PILL}
                      className="absolute inset-0 bg-[#EBF3FF]/80 pointer-events-none"
                    />
                  )}
                  <a
                    href={pub.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    className="relative z-10 px-5 py-3 flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xs font-bold tabular-nums text-[#0066FF] bg-[#0066FF]/10 px-2 py-0.5 rounded-md shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-[#004776] group-hover:text-[#0066FF] transition-colors truncate">
                        {pub.name}
                      </span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0066FF] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </a>
                </li>
              ))}
            </ul>
          </LayoutGroup>
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default About;
