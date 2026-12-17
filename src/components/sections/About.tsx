"use client";

import React from "react";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";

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
  theme = CONFERENCE_INFO.theme,
  publicationsTitle = "Affiliated IEEE SMC Society Publications",
  publications = AFFILIATED_PUBLICATIONS,
}: {
  theme?: string;
  publicationsTitle?: string;
  publications?: typeof AFFILIATED_PUBLICATIONS;
}) {
  return (
    <SectionContainer id="about" fullWidthBg="bg-[#F4F8FD]">
      <div className="py-7 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-5 space-y-2.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#00629B]">
            <BookOpen className="w-3.5 h-3.5" />
            <span>IEEE SMC Society</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#004B87] tracking-tight">
            Flagship Society &amp; Proceedings
          </h2>
          <p className="text-sm sm:text-[15px] text-[#2A4D77] leading-relaxed">
            <strong className="font-bold text-[#004B87]">IEEE SMC 2027</strong> is the annual
            flagship conference of the IEEE Systems, Man, and Cybernetics
            Society, held on <strong className="font-semibold text-[#004B87]">October 6–10, 2027</strong> in
            Ho Chi Minh City, Vietnam.
          </p>
          <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
            Theme:{" "}
            <em className="italic text-[#004B87] font-medium">
              &ldquo;{theme}&rdquo;
            </em>
            . Accepted and presented papers are submitted to{" "}
            <strong className="text-[#004B87] font-semibold">
              IEEE Xplore®
            </strong>{" "}
            and indexed in Scopus, EI Compendex, and Web of Science.
          </p>
          <div className="pt-1 flex flex-wrap gap-2">
            <a
              href="https://www.ieeesmc.org"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-white hover:bg-[#EBF4FB] border border-[#BFD5EA] text-[#00629B] text-xs font-semibold transition-colors"
            >
              <span>ieeesmc.org</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://ieeexplore.ieee.org"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-white hover:bg-[#EBF4FB] border border-[#BFD5EA] text-[#00629B] text-xs font-semibold transition-colors"
            >
              <span>IEEE Xplore</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Right 7 Cols: Affiliated Journals */}
        <div className="lg:col-span-7 bg-white border border-[#D4E4F2] rounded-lg overflow-hidden">
          <div className="px-4 py-2.5 bg-[#EBF4FB] border-b border-[#D4E4F2]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#004B87]">
              {publicationsTitle}
            </h3>
          </div>
          <ul className="divide-y divide-[#E6F0FA]">
            {publications.map((pub, idx) => (
              <li key={idx}>
                <a
                  href={pub.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 hover:bg-[#F4F8FD] flex items-center justify-between gap-3 transition-colors group"
                >
                  <div className="flex items-baseline gap-2.5 min-w-0">
                    <span className="text-xs tabular-nums text-[#52739C] shrink-0 font-semibold">
                      0{idx + 1}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-[#004B87] group-hover:text-[#00629B] transition-colors">
                      {pub.name}
                    </span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#00629B] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SectionContainer>
  );
}
