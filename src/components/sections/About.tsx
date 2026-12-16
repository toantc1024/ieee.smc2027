"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";

export const AFFILIATED_PUBLICATIONS = [
  {
    name: "IEEE Transactions on Systems, Man, and Cybernetics: Systems",
    href: "https://www.ieeesmc.org",
  },
  {
    name: "IEEE Transactions on Human-Machine Systems",
    href: "https://www.ieeesmc.org",
  },
  {
    name: "IEEE Transactions on Computational Social Systems",
    href: "https://www.ieeesmc.org",
  },
  {
    name: "IEEE Systems, Man, and Cybernetics Magazine",
    href: "https://www.ieeesmc.org",
  },
];

export function About({
  theme = CONFERENCE_INFO.theme,
  publicationsTitle = "Affiliated IEEE SMC Society Journals",
  publications = AFFILIATED_PUBLICATIONS,
}: {
  theme?: string;
  publicationsTitle?: string;
  publications?: typeof AFFILIATED_PUBLICATIONS;
}) {
  return (
    <SectionContainer id="about" fullWidthBg="bg-[#F8FAFC]">
      <div className="px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left 5 Cols: Society Overview */}
        <div className="lg:col-span-5 space-y-4">
          <div className="w-8 h-[2px] bg-[#115eff]" />
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#115eff]">
            About the Society
          </p>
          <p className="text-base sm:text-[17px] text-[#003359] leading-[1.7]">
            <strong className="font-bold">IEEE SMC 2027</strong> is the annual
            flagship conference of the IEEE Systems, Man, and Cybernetics
            Society, hosted by <strong className="font-semibold">HCM-UTE</strong>{" "}
            on <strong className="font-semibold">October 6–10, 2027</strong> in
            Ho Chi Minh City, Vietnam.
          </p>
          <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
            Theme:{" "}
            <em className="font-editorial text-[#003359] text-base">
              &ldquo;{theme}&rdquo;
            </em>
            . Presented papers will appear in{" "}
            <strong className="text-[#003359] font-semibold">
              IEEE Xplore®
            </strong>{" "}
            and index in Scopus, EI Compendex, and Web of Science.
          </p>
        </div>

        {/* Right 7 Cols: Architectural Journal Ledger */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-[4px] overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50/90 border-b border-slate-200/90">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#003359]">
              {publicationsTitle}
            </h3>
          </div>
          <ul className="divide-y divide-slate-200/85">
            {publications.map((pub, idx) => (
              <li key={idx}>
                <a
                  href={pub.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-4 hover:bg-[#F8FAFC] flex items-center justify-between gap-4 transition-colors group"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                      0{idx + 1}
                    </span>
                    <span className="text-sm sm:text-[15px] font-semibold text-[#003359] group-hover:text-[#115eff] transition-colors">
                      {pub.name}
                    </span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#115eff] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SectionContainer>
  );
}
