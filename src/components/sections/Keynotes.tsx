"use client";

import React from "react";
import { Mic, Bell, ArrowRight } from "lucide-react";
import { CONFERENCE_INFO } from "@/data/conference";
import { SectionContainer } from "@/components/layout/SectionContainer";

export function Keynotes() {
  return (
    <SectionContainer id="keynotes" fullWidthBg="bg-white">
      <div className="py-6 sm:py-8">
        <div className="pb-4 border-b border-[#D4E4F2]">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#004B87]">
            Keynote Speakers <span className="text-[#00629B]">&amp; Plenary Sessions</span>
          </h2>
          <p className="mt-1 text-sm sm:text-base text-[#3B5F8A]">
            Distinguished global thought leaders across systems science, human–AI symbiosis, and cybernetics
          </p>
        </div>

        <div className="pt-5">
          <div className="p-6 sm:p-8 bg-[#F4F8FD] border border-[#D4E4F2] rounded-lg text-center max-w-3xl mx-auto flex flex-col items-center">
            <div className="w-11 h-11 bg-[#EBF4FB] border border-[#BFD5EA] text-[#00629B] rounded-lg flex items-center justify-center mb-3">
              <Mic className="w-5 h-5" />
            </div>

            <h3 className="text-xl font-bold text-[#004B87] tracking-tight">
              Plenary Keynote Speakers Announcement Forthcoming
            </h3>

            <p className="mt-2 text-sm sm:text-base text-[#2A4D77] leading-relaxed max-w-xl">
              Distinguished global thought leaders across systems science, human–AI symbiosis, and cybernetics will be announced as plenary speakers.
            </p>

            <div className="mt-4 p-3.5 bg-white border border-[#D4E4F2] rounded-md text-sm text-[#2A4D77] max-w-lg w-full">
              <span className="font-bold text-[#00629B] block mb-0.5">Conference Theme</span>
              &ldquo;{CONFERENCE_INFO.theme}&rdquo;
            </div>

            <a
              href="#subscribe"
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-[#00629B] hover:bg-[#004F7C] text-white font-semibold text-sm rounded-md transition-colors"
            >
              <Bell className="w-4 h-4" />
              <span>Notify Me When Keynotes Are Announced</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}
