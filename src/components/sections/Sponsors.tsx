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
    name: "Ho Chi Minh City University of Technology and Engineering-Vietnam",
    shortName: "HCM-UTE",
    type: "Host Institution & Co-Organizer",
    logoType: "hcmute",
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
    name: "Ministry of Science and Technology, Vietnam",
    shortName: "MOST Vietnam",
    type: "Institutional Patron",
    logoType: "most",
  },
];

function SponsorLogoBadge({ type }: { type: SponsorItem["logoType"] }) {
  if (type === "hcmute") {
    return (
      <div className="w-11 h-11 relative flex items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo/square-logo.png"
          alt="HCM-UTE Emblem"
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  if (type === "ieee" || type === "ieee-smc") {
    return (
      <div className="w-11 h-11 rounded-[4px] bg-[#F4F7FB] border border-slate-200/90 flex items-center justify-center text-[#115eff] group-hover:bg-[#115eff] group-hover:text-white group-hover:border-[#115eff] transition-colors">
        <IeeeIcon className="w-6 h-6" />
      </div>
    );
  }

  if (type === "ieee-cis" || type === "ieee-ras") {
    return (
      <div className="w-11 h-11 rounded-[4px] bg-[#F4F7FB] border border-slate-200/90 flex items-center justify-center text-[#115eff] group-hover:bg-[#115eff] group-hover:text-white group-hover:border-[#115eff] transition-colors">
        <Award className="w-5 h-5" />
      </div>
    );
  }

  return (
    <div className="w-11 h-11 rounded-[4px] bg-[#F4F7FB] border border-slate-200/90 flex items-center justify-center text-[#003359] group-hover:bg-[#115eff] group-hover:text-white group-hover:border-[#115eff] transition-colors">
      <Building2 className="w-5 h-5" />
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
  title = "Sponsors, Partners & Supporting Societies",
  subtitle = "Organizing institutions and technical co-sponsors supporting IEEE SMC 2027",
  prospectusLabel = "Sponsorship Prospectus",
  prospectusUrl = `mailto:${CONFERENCE_INFO.contactEmail}`,
  showSocietyBanner = true,
  societyBannerLabel = "Official Technical Co-Sponsorship & Society Affiliation",
}: SponsorsProps) {
  const safeSponsors = Array.isArray(sponsors) ? sponsors : SPONSORS;
  const displayTitle =
    title === "Sponsors & Partners & Supporting Societies"
      ? "Sponsors, Partners & Supporting Societies"
      : title;

  return (
    <SectionContainer id="sponsors" fullWidthBg="bg-[#F8FAFC]">
      <div className="px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
        {/* Swiss Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 sm:pb-10">
          <div className="space-y-2.5 max-w-2xl">
            <div className="w-8 h-[2px] bg-[#115eff]" />
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#115eff]">
              Institutional Partners
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.025em] leading-[1.15] text-[#003359]">
              {displayTitle}
            </h2>
            {subtitle && (
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {prospectusLabel && (
            <a
              href={prospectusUrl || `mailto:${CONFERENCE_INFO.contactEmail}`}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2.5 bg-[#115eff] hover:bg-[#0b4be0] text-white font-semibold text-sm rounded-[4px] transition-colors self-start md:self-auto shrink-0"
            >
              <span>{prospectusLabel}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          )}
        </div>

        {/* Official Society Co-Sponsorship Lockup + Architectural Partner Matrix */}
        <div className="border border-slate-200/90 rounded-[4px] overflow-hidden bg-white">
          {showSocietyBanner && (
            <div className="w-full px-6 py-8 sm:py-9 bg-white border-b border-slate-200/90 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400 mb-4">
                {societyBannerLabel}
              </span>
              <IeeeSmc2027LogoGroup
                variant="transparent"
                height={72}
                priority
              />
            </div>
          )}

          {safeSponsors.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No sponsors listed yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/90">
              {safeSponsors.map((s, index) => {
                const cardContent = (
                  <>
                    <div className="mb-4 flex items-center justify-center">
                      {s.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={s.logo}
                          alt={s.name || s.shortName}
                          className="h-11 w-full object-contain"
                        />
                      ) : (
                        <SponsorLogoBadge type={s.logoType || "ieee"} />
                      )}
                    </div>

                    <div className="w-full pt-3 border-t border-slate-100">
                      <div className="text-sm font-bold text-[#003359] group-hover:text-[#115eff] transition-colors leading-snug">
                        {s.shortName || s.name}
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-slate-500 leading-relaxed">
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
                      className="p-5 sm:p-6 bg-white hover:bg-[#F8FAFC] text-center flex flex-col items-center justify-between min-h-[175px] transition-colors group"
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
                    className="p-5 sm:p-6 bg-white hover:bg-[#F8FAFC] text-center flex flex-col items-center justify-between min-h-[175px] transition-colors group"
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
