"use client";

import React from "react";
import Image from "next/image";
import { ArrowUpRight, Award, Building2, ShieldCheck } from "lucide-react";
import { IeeeIcon } from "@/components/common/ProviderIcons";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";
import { IeeeSmc2027LogoGroup } from "@/components/common/IeeeSmc2027LogoGroup";
import {
  StaggerGroup,
  StaggerItem,
  ViewportReveal,
} from "@/components/motion/motion-primitives";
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
    type: "Lead Financial Sponsor",
    logoType: "ieee-smc",
    url: "https://www.ieeesmc.org",
  },
  {
    name: "Ho Chi Minh City University of Technology and Engineering",
    shortName: "HCM-UTE",
    type: "Host University",
    logoType: "hcmute",
    url: "https://hcmute.edu.vn",
  },
  {
    name: "IEEE Vietnam Section",
    shortName: "IEEE Vietnam",
    type: "Section Partner",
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
      <div className="size-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-1.5">
        <Image
          src="/logo/square-logo-clean.png"
          alt="HCM-UTE"
          width={36}
          height={36}
          unoptimized
          className="object-contain"
        />
      </div>
    );
  }

  if (type === "ieee" || type === "ieee-smc") {
    return (
      <div className="size-12 rounded-xl bg-[#023051]/10 border border-[#023051]/20 flex items-center justify-center text-[#023051] group-hover:bg-[#023051] group-hover:text-white transition-colors">
        <IeeeIcon className="w-6 h-6" />
      </div>
    );
  }

  if (type === "ieee-cis" || type === "ieee-ras") {
    return (
      <div className="size-12 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-700 group-hover:bg-amber-600 group-hover:text-white transition-colors">
        <Award className="w-5 h-5" />
      </div>
    );
  }

  return (
    <div className="size-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 group-hover:bg-slate-800 group-hover:text-white transition-colors">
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
  sponsors,
  title = "Organizers & Supporting Societies",
  subtitle = "IEEE societies and institutional partners behind IEEE SMC 2027 in Ho Chi Minh City.",
  prospectusLabel = "Become a Sponsor",
  prospectusUrl = `mailto:${CONFERENCE_INFO.contactEmail}`,
  showSocietyBanner = true,
  societyBannerLabel = "Official IEEE Society Sponsorship & Host Institution",
}: SponsorsProps) {
  const safeSponsors = Array.isArray(sponsors) ? sponsors : SPONSORS;
  const displayTitle =
    title === "Sponsors & Partners & Supporting Societies"
      ? "Sponsors, Partners & Supporting Societies"
      : title;

  return (
    <SectionContainer id="sponsors" fullWidthBg="bg-white">
      <div className="py-10 sm:py-14 space-y-6">
        <ViewportReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8EFF5] text-[#023051] text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="size-3.5" />
              Institutional Backing
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold tracking-tight text-[#023051]">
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
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 bg-[#023051] hover:bg-[#03406B] text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition-colors self-start md:self-auto shrink-0"
            >
              <span>{prospectusLabel}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          )}
        </ViewportReveal>

        {showSocietyBanner && (
          <div className="w-full px-6 py-6 rounded-2xl bg-slate-50 border border-slate-200/90 flex flex-col items-center justify-center text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              {societyBannerLabel}
            </span>
            <IeeeSmc2027LogoGroup
              variant="transparent"
              height={62}
              priority
            />
          </div>
        )}

        {safeSponsors.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
            No sponsors listed yet.
          </div>
        ) : (
          <StaggerGroup className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {safeSponsors.map((s, index) => {
              const normalizedShortName =
                s.shortName === "Host University"
                  ? "HCM-UTE"
                  : s.shortName || s.name;
              const useCustomLogo = Boolean(s.logo && s.logo.trim());

              const cardInner = (
                <>
                  <div className="mb-3 flex items-center justify-center">
                    {useCustomLogo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={s.logo}
                        alt={s.name || normalizedShortName}
                        className="h-11 w-full object-contain"
                      />
                    ) : (
                      <SponsorLogoBadge type={s.logoType || "ieee"} />
                    )}
                  </div>

                  <div className="w-full pt-3 border-t border-slate-100">
                    <div className="text-sm font-bold text-[#023051] group-hover:text-[#023051] transition-colors leading-snug">
                      {normalizedShortName}
                    </div>
                    {s.name && s.name !== normalizedShortName && (
                      <div className="sr-only">{s.name}</div>
                    )}
                    <div className="mt-0.5 text-xs text-slate-500 leading-snug">
                      {s.type}
                    </div>
                  </div>
                </>
              );

              return (
                <StaggerItem key={index} {...subItemAttr(["sponsors", index])}>
                  {s.url ? (
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={s.name || normalizedShortName}
                      className="h-full p-4 rounded-2xl bg-white border border-slate-200 hover:border-[#023051]/40 hover:shadow-md text-center flex flex-col items-center justify-between min-h-[158px] transition-all group"
                    >
                      {cardInner}
                    </a>
                  ) : (
                    <div
                      title={s.name || normalizedShortName}
                      className="h-full p-4 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 text-center flex flex-col items-center justify-between min-h-[158px] transition-all group"
                    >
                      {cardInner}
                    </div>
                  )}
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        )}
      </div>
    </SectionContainer>
  );
}
