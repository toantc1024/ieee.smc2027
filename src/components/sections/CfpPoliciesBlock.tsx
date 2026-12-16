"use client";

import React from "react";
import Image from "next/image";
import { Clock, Database, ExternalLink, FileDown, ShieldCheck } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

export interface CfpPolicyCardItem {
  iconImage?: string;
  eyebrow: string;
  title: string;
  description: string;
  footerText: string;
  footerIcon?: "clock" | "database" | "shield";
}

export const DEFAULT_CFP_POLICIES: CfpPolicyCardItem[] = [
  {
    iconImage: "/assets/3d/announcement-3d.png",
    eyebrow: "Official Paper Submission Policy",
    title: "Submission Format & Language",
    description: CONFERENCE_INFO.submissionNotice,
    footerText: "Submission Deadline: April 08, 2027",
    footerIcon: "clock",
  },
  {
    iconImage: "/assets/3d/verified-badge-3d.png",
    eyebrow: "Proceedings & Copyright",
    title: "IEEE Xplore® Digital Library Publication",
    description: CONFERENCE_INFO.ieeeXploreNotice,
    footerText: "Indexed in Scopus, EI Compendex, and Web of Science",
    footerIcon: "database",
  },
];

export interface CfpPoliciesBlockProps {
  title?: string;
  subtitle?: string;
  introText?: string;
  cfpPdfUrl?: string;
  downloadButtonLabel?: string;
  policies?: CfpPolicyCardItem[];
}

export function CfpPoliciesBlock({
  title = "Call for Papers & Submission Policies",
  subtitle = "Author Guidelines & IEEE Xplore Publication Standards • IEEE SMC 2027",
  introText = "The 2027 IEEE International Conference on Systems, Man, and Cybernetics invites original research papers, special session papers, workshop proposals, and tutorial presentations across systems science, human-machine systems, and cybernetics.",
  cfpPdfUrl = CONFERENCE_INFO.cfpPdfUrl,
  downloadButtonLabel = "Download CFP PDF",
  policies = DEFAULT_CFP_POLICIES,
}: CfpPoliciesBlockProps) {
  const list = Array.isArray(policies) ? policies : [];

  return (
    <SectionContainer id="cfp-policies" fullWidthBg="bg-white">
      <div className="px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200/90">
          <div className="space-y-2.5 max-w-2xl">
            <div className="w-8 h-[2px] bg-[#115eff]" />
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#115eff]">
              Editorial Policies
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

          {downloadButtonLabel && cfpPdfUrl && (
            <div className="shrink-0">
              <a
                href={cfpPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2.5 bg-white hover:bg-[#115eff] text-[#003359] hover:text-white border border-slate-300 hover:border-[#115eff] font-semibold text-sm rounded-[4px] transition-colors"
              >
                <FileDown className="w-4 h-4" />
                <span>{downloadButtonLabel}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-65" />
              </a>
            </div>
          )}
        </div>

        {introText && (
          <div className="pt-7 max-w-[72ch]">
            <p className="text-[15.5px] sm:text-base text-slate-700 leading-[1.75]">
              {introText}
            </p>
          </div>
        )}

        {list.length === 0 ? (
          <div className="mt-8 rounded-[4px] border border-dashed border-slate-300 bg-slate-50/50 p-8 text-center text-sm text-slate-500">
            No submission policies added yet.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-5">
            {list.map((policy, idx) => {
              const legacy = policy as CfpPolicyCardItem & {
                badge?: string;
                linkLabel?: string;
              };
              const eyebrow = policy.eyebrow || legacy.badge || "";
              const footerText = policy.footerText || legacy.linkLabel || "";
              const FooterIcon =
                policy.footerIcon === "database"
                  ? Database
                  : policy.footerIcon === "shield"
                    ? ShieldCheck
                    : Clock;
              const showCustomImage =
                policy.iconImage && !policy.iconImage.startsWith("/assets/3d/");

              return (
                <div
                  key={idx}
                  {...subItemAttr(["policies", idx])}
                  className="p-6 sm:p-7 border border-slate-200/90 bg-[#F8FAFC] rounded-[4px] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2.5 mb-3">
                      {showCustomImage ? (
                        <Image
                          src={policy.iconImage!}
                          alt={eyebrow || policy.title}
                          width={28}
                          height={28}
                          unoptimized
                          className="w-7 h-7 object-contain shrink-0"
                        />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-[#115eff] shrink-0" />
                      )}
                      {eyebrow && (
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#115eff]">
                          {eyebrow}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg sm:text-[19px] font-bold text-[#003359] tracking-tight mb-2.5">
                      {policy.title}
                    </h3>
                    <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                      {policy.description}
                    </p>
                  </div>

                  {footerText && (
                    <div className="mt-6 pt-4 border-t border-slate-200/90 flex items-center gap-2 font-mono text-xs font-semibold text-[#003359] tabular-nums">
                      <FooterIcon className="w-4 h-4 text-[#115eff] shrink-0" />
                      <span>{footerText}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
