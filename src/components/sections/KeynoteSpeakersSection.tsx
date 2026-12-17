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
  emptyDescription = "Plenary speakers from academia and industry leadership across Systems Science & Engineering, Cybernetics, and Human–Machine Systems are being finalized by the Program Committee.",
  themeLabel = "2027 Plenary Theme",
  themeText = CONFERENCE_INFO.theme,
  ctaLabel = "Receive Plenary Announcements",
  ctaUrl = "/#subscribe",
}: KeynoteSpeakersProps) {
  const speakerList = Array.isArray(speakers) ? speakers : [];

  return (
    <SectionContainer id="keynotes" fullWidthBg="bg-white">
      <div className="py-7 sm:py-9">
        <div className="space-y-1 max-w-2xl pb-5">
          <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] leading-tight text-[#004B87]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {speakerList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {speakerList.map((spk, idx) => (
              <div
                key={idx}
                {...subItemAttr(["speakers", idx])}
                className="rounded-lg bg-white border border-[#D4E4F2] hover:border-[#00629B] transition-colors overflow-hidden flex flex-col"
              >
                <div className="w-full aspect-[4/3] bg-[#F4F8FD] border-b border-[#E6F0FA] overflow-hidden flex items-center justify-center">
                  {spk.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={spk.photo}
                      alt={spk.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-10 h-10 text-[#52739C]" />
                  )}
                </div>
                <div className="p-4 sm:p-5 flex flex-col flex-1">
                  {spk.role && (
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#00629B] mb-1">
                      {spk.role}
                    </span>
                  )}
                  <h3 className="text-base sm:text-lg font-bold text-[#004B87] tracking-tight">
                    {spk.name}
                  </h3>
                  <p className="text-xs font-medium text-[#3B5F8A] mt-0.5">
                    {spk.affiliation}
                  </p>
                  {spk.topic && (
                    <p className="italic text-xs sm:text-sm text-[#004B87] mt-2.5 pt-2.5 border-t border-[#E6F0FA] line-clamp-2">
                      &ldquo;{spk.topic}&rdquo;
                    </p>
                  )}
                  {spk.bio && (
                    <p className="text-xs text-[#52739C] mt-1.5 line-clamp-3 leading-relaxed">
                      {spk.bio}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-[#D4E4F2] rounded-lg bg-[#F4F8FD] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA] text-[10.5px] font-bold uppercase tracking-wider">
                  Plenary Program
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-[#004B87] tracking-tight">
                  {emptyTitle}
                </h3>
                <p className="text-xs sm:text-sm text-[#2A4D77] leading-relaxed max-w-[62ch]">
                  {emptyDescription}
                </p>
              </div>

              {ctaLabel && (
                <div>
                  <a
                    href={ctaUrl || "/#subscribe"}
                    className="inline-flex items-center gap-1.5 h-9 px-4 bg-[#00629B] hover:bg-[#004F7C] text-white font-semibold text-xs sm:text-sm rounded-md transition-colors"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>{ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            {themeText && (
              <div className="lg:col-span-5 p-5 sm:p-6 bg-white border-t lg:border-t-0 lg:border-l border-[#D4E4F2] flex flex-col justify-center">
                {themeLabel && (
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#00629B] mb-1.5">
                    {themeLabel}
                  </span>
                )}
                <p className="italic text-base sm:text-lg leading-snug text-[#004B87] font-medium">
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
