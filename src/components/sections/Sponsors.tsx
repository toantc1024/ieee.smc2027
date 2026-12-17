"use client";

import React from "react";
import { ArrowUpRight, Award, Building2 } from "lucide-react";
import { IeeeIcon } from "@/components/common/ProviderIcons";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";
import { IeeeSmc2027LogoGroup } from "@/components/common/IeeeSmc2027LogoGroup";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

export interface SponsorItem {
  logo?: string;
  name: string;
  shortName: string;
  type: string;
  logoType: "hcmute" | "ieee" | "ieee-smc" | "ieee-cis" | "ieee-ras" | "most";
  url?: string;
}

export const SPONSORS: SponsorItem[] = [
  {
    name: "IEEE Systems, Man, and Cybernetics Society",
    shortName: "IEEE SMC Society",
    type: "Financial Sponsor & Lead Organizer",
    logoType: "ieee-smc",
  },
  {
    name: "IEEE Vietnam Section",
    shortName: "IEEE Vietnam",
    type: "Technical Co-Sponsor",
    logoType: "ieee",
  },
  {
    name: "IEEE Computational Intelligence Society",
    shortName: "IEEE CIS",
    type: "Technical Partner",
    logoType: "ieee-cis",
  },
  {
    name: "IEEE Robotics & Automation Society",
    shortName: "IEEE RAS",
    type: "Technical Partner",
    logoType: "ieee-ras",
  },
  {
    name: "Ho Chi Minh City University of Technology and Engineering",
    shortName: "Host University",
    type: "Local Host Institution",
    logoType: "hcmute",
  },
  {
    name: "Ministry of Science and Technology, Vietnam",
    shortName: "MOST Vietnam",
    type: "Institutional Patron",
    logoType: "most",
  },
];

function SponsorLogoBadge({ type }: { type: SponsorItem["logoType"] }) {
  if (type === "ieee" || type === "ieee-smc") {
    return (
      <div className="w-10 h-10 rounded-md bg-[#EBF4FB] border border-[#BFD5EA] flex items-center justify-center text-[#00629B] group-hover:bg-[#00629B] group-hover:text-white group-hover:border-[#00629B] transition-colors">
        <IeeeIcon className="w-5 h-5" />
      </div>
    );
  }

  if (type === "ieee-cis" || type === "ieee-ras") {
    return (
      <div className="w-10 h-10 rounded-md bg-[#EBF4FB] border border-[#BFD5EA] flex items-center justify-center text-[#00629B] group-hover:bg-[#00629B] group-hover:text-white group-hover:border-[#00629B] transition-colors">
        <Award className="w-4 h-4" />
      </div>
    );
  }

  return (
    <div className="w-10 h-10 rounded-md bg-[#EBF4FB] border border-[#BFD5EA] flex items-center justify-center text-[#00629B] group-hover:bg-[#00629B] group-hover:text-white group-hover:border-[#00629B] transition-colors">
      <Building2 className="w-4 h-4" />
    </div>
  );
}

export interface SponsorsProps {
  sponsors?: SponsorItem[];
  title?: string;
  subtitle?: string;
  prospectusLabel?: string;
  prospectusUrl?: string;
  showSocietyBanner?: boolean;
  societyBannerLabel?: string;
}

export function Sponsors({
  sponsors = SPONSORS,
  title = "Sponsors & Supporting Societies",
  subtitle = "IEEE societies and institutional partners supporting IEEE SMC 2027",
  prospectusLabel = "Sponsorship Inquiry",
  prospectusUrl = `mailto:${CONFERENCE_INFO.contactEmail}`,
  showSocietyBanner = true,
  societyBannerLabel = "Official IEEE Society Sponsorship & Affiliation",
}: SponsorsProps) {
  const safeSponsors = Array.isArray(sponsors) ? sponsors : SPONSORS;
  const displayTitle =
    title === "Sponsors & Partners & Supporting Societies"
      ? "Sponsors, Partners & Supporting Societies"
      : title;

  return (
    <SectionContainer id="sponsors" fullWidthBg="bg-[#F4F8FD]">
      <div className="py-7 sm:py-9">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] leading-tight text-[#004B87]">
              {displayTitle}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {prospectusLabel && (
            <a
              href={prospectusUrl || `mailto:${CONFERENCE_INFO.contactEmail}`}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-4 bg-[#00629B] hover:bg-[#004F7C] text-white font-semibold text-xs sm:text-sm rounded-md transition-colors self-start md:self-auto shrink-0"
            >
              <span>{prospectusLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="border border-[#D4E4F2] rounded-lg overflow-hidden bg-white">
          {showSocietyBanner && (
            <div className="w-full px-5 py-6 bg-white border-b border-[#D4E4F2] flex flex-col items-center justify-center text-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#52739C] mb-3">
                {societyBannerLabel}
              </span>
              <IeeeSmc2027LogoGroup
                variant="transparent"
                height={60}
                priority
              />
            </div>
          )}

          {safeSponsors.length === 0 ? (
            <p className="py-7 text-center text-sm text-[#52739C]">
              No sponsors listed yet.
            </p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-[#E6F0FA]">
              {safeSponsors.map((s, index) => {
                const useCustomLogo =
                  s.logo && !s.logo.includes("square-logo") && !s.logo.includes("tagline");
                const cardContent = (
                  <>
                    <div className="mb-3 flex items-center justify-center">
                      {useCustomLogo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={s.logo}
                          alt={s.name || s.shortName}
                          className="h-10 w-full object-contain"
                        />
                      ) : (
                        <SponsorLogoBadge type={s.logoType || "ieee"} />
                      )}
                    </div>

                    <div className="w-full pt-2.5 border-t border-[#EBF4FB]">
                      <div className="text-xs sm:text-sm font-bold text-[#004B87] group-hover:text-[#00629B] transition-colors leading-snug">
                        {s.shortName || s.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#52739C] leading-snug">
                        {s.type}
                      </div>
                    </div>
                  </>
                );

                if (s.url) {
                  return (
                    <a
                      key={index}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={s.name || s.shortName}
                      {...subItemAttr(["sponsors", index])}
                      className="p-4 bg-white hover:bg-[#F4F8FD] text-center flex flex-col items-center justify-between min-h-[145px] transition-colors group"
                    >
                      {cardContent}
                    </a>
                  );
                }

                return (
                  <div
                    key={index}
                    title={s.name || s.shortName}
                    {...subItemAttr(["sponsors", index])}
                    className="p-4 bg-white hover:bg-[#F4F8FD] text-center flex flex-col items-center justify-between min-h-[145px] transition-colors group"
                  >
                    {cardContent}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </SectionContainer>
  );
}
