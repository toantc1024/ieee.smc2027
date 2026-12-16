"use client";

import React from "react";
import { Bell, ArrowRight, User } from "lucide-react";
import { CONFERENCE_INFO } from "@/data/conference";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

export interface SpeakerItem {
  name: string;
  role?: string;
  affiliation: string;
  topic?: string;
  photo?: string;
  bio?: string;
}

export interface KeynoteSpeakersProps {
  title?: string;
  subtitle?: string;
  speakers?: SpeakerItem[];
  emptyTitle?: string;
  emptyDescription?: string;
  themeLabel?: string;
  themeText?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export function KeynoteSpeakersSection({
  title = "Keynote Speakers & Plenary Sessions",
  subtitle = "Distinguished global thought leaders across systems science, human–AI symbiosis, and cybernetics",
  speakers = [],
  emptyTitle = "Plenary Keynote Lineup Announcement Forthcoming",
  emptyDescription = "World-renowned plenary speakers from academia and industry leadership across Systems Science & Engineering, Cybernetics, and Human–Machine Systems are currently being finalized by the Program Committee.",
  themeLabel = "2027 Plenary Theme",
  themeText = CONFERENCE_INFO.theme,
  ctaLabel = "Receive Plenary Announcements",
  ctaUrl = "#subscribe",
}: KeynoteSpeakersProps) {
  const speakerList = Array.isArray(speakers) ? speakers : [];

  return (
    <SectionContainer id="keynotes" fullWidthBg="bg-white">
      <div className="px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
        {/* Swiss Editorial Header */}
        <div className="space-y-2.5 max-w-2xl pb-8 sm:pb-10">
          <div className="w-8 h-[2px] bg-[#115eff]" />
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#115eff]">
            Plenary Program
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.025em] leading-[1.15] text-[#003359]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {speakerList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {speakerList.map((spk, idx) => (
              <div
                key={idx}
                {...subItemAttr(["speakers", idx])}
                className="rounded-[4px] bg-white border border-slate-200/90 hover:border-[#115eff] transition-colors overflow-hidden flex flex-col"
              >
                <div className="w-full aspect-[4/3] bg-[#F4F7FB] border-b border-slate-200/90 overflow-hidden flex items-center justify-center">
                  {spk.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={spk.photo}
                      alt={spk.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-12 h-12 text-slate-400" />
                  )}
                </div>
                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  {spk.role && (
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#115eff] mb-1.5">
                      {spk.role}
                    </span>
                  )}
                  <h3 className="text-lg font-bold text-[#003359] tracking-tight">
                    {spk.name}
                  </h3>
                  <p className="text-xs sm:text-[13px] font-medium text-slate-600 mt-1">
                    {spk.affiliation}
                  </p>
                  {spk.topic && (
                    <p className="font-editorial italic text-[15px] text-[#003359] mt-3 pt-3 border-t border-slate-200/80 line-clamp-2">
                      &ldquo;{spk.topic}&rdquo;
                    </p>
                  )}
                  {spk.bio && (
                    <p className="text-xs sm:text-[13px] text-slate-500 mt-2 line-clamp-3 leading-relaxed">
                      {spk.bio}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-slate-200/90 rounded-[4px] bg-[#F8FAFC] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-[3px] bg-blue-50 border border-blue-200/80 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#115eff]">
                  Program Update
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-[#003359] tracking-tight">
                  {emptyTitle}
                </h3>
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-[60ch]">
                  {emptyDescription}
                </p>
              </div>

              {ctaLabel && (
                <div>
                  <a
                    href={ctaUrl || "#subscribe"}
                    className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2.5 bg-[#115eff] hover:bg-[#0b4be0] text-white font-semibold text-sm rounded-[4px] transition-colors"
                  >
                    <Bell className="w-4 h-4" />
                    <span>{ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              )}
            </div>

            {themeText && (
              <div className="lg:col-span-5 p-6 sm:p-9 bg-white border-t lg:border-t-0 lg:border-l border-slate-200/90 flex flex-col justify-center">
                {themeLabel && (
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400 mb-2">
                    {themeLabel}
                  </span>
                )}
                <p className="font-editorial italic text-xl sm:text-2xl leading-snug text-[#003359]">
                  &ldquo;{themeText}&rdquo;
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
