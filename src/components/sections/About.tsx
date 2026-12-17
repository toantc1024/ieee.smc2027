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
    <SectionContainer id="about" fullWidthBg="bg-slate-50">
      <div className="px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            IEEE SMC Society &amp; Flagship Proceedings
          </h2>
          <p className="text-base sm:text-[17px] text-slate-700 leading-[1.7]">
            <strong className="font-bold text-slate-900">IEEE SMC 2027</strong> is the annual
            flagship conference of the IEEE Systems, Man, and Cybernetics
            Society, hosted by <strong className="font-semibold text-slate-900">HCM-UTE</strong>{" "}
            on <strong className="font-semibold text-slate-900">October 6–10, 2027</strong> in
            Ho Chi Minh City, Vietnam.
          </p>
          <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
            Theme:{" "}
            <em className="italic text-slate-900 font-medium">
              &ldquo;{theme}&rdquo;
            </em>
            . Presented papers will appear in{" "}
            <strong className="text-slate-900 font-semibold">
              IEEE Xplore®
            </strong>{" "}
            and index in Scopus, EI Compendex, and Web of Science.
          </p>
        </div>

        {/* Right 7 Cols: Affiliated Journals */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
            <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-slate-700">
              {publicationsTitle}
            </h3>
          </div>
          <ul className="divide-y divide-slate-200/80">
            {publications.map((pub, idx) => (
              <li key={idx}>
                <a
                  href={pub.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-4 hover:bg-slate-50 flex items-center justify-between gap-4 transition-colors group"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="text-xs tabular-nums text-slate-400 shrink-0 font-medium">
                      0{idx + 1}
                    </span>
                    <span className="text-sm sm:text-[15px] font-semibold text-slate-900 group-hover:text-[#115eff] transition-colors">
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
