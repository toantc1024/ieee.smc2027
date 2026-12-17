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
      <div className="py-7 sm:py-9">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#D4E4F2]">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] leading-tight text-[#004B87]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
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
                className="inline-flex items-center gap-1.5 h-9 px-4 bg-[#00629B] hover:bg-[#004F7C] text-white font-semibold text-xs sm:text-sm rounded-md transition-colors"
              >
                <FileDown className="w-4 h-4" />
                <span>{downloadButtonLabel}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            </div>
          )}
        </div>

        {introText && (
          <div className="pt-4 max-w-[76ch]">
            <p className="text-sm sm:text-[15px] text-[#2A4D77] leading-relaxed">
              {introText}
            </p>
          </div>
        )}

        {list.length === 0 ? (
          <div className="mt-5 rounded-lg border border-dashed border-[#BFD5EA] bg-[#F4F8FD] p-6 text-center text-sm text-[#52739C]">
            No submission policies added yet.
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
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
                  className="p-4 sm:p-5 border border-[#D4E4F2] bg-[#F4F8FD] rounded-lg flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      {showCustomImage ? (
                        <Image
                          src={policy.iconImage!}
                          alt={eyebrow || policy.title}
                          width={24}
                          height={24}
                          unoptimized
                          className="w-6 h-6 object-contain shrink-0"
                        />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-[#00629B] shrink-0" />
                      )}
                      {eyebrow && (
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#00629B]">
                          {eyebrow}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base sm:text-[17px] font-bold text-[#004B87] tracking-tight mb-1.5">
                      {policy.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#2A4D77] leading-relaxed">
                      {policy.description}
                    </p>
                  </div>

                  {footerText && (
                    <div className="mt-4 pt-3 border-t border-[#D4E4F2] flex items-center gap-2 text-xs font-semibold text-[#004B87] tabular-nums">
                      <FooterIcon className="w-3.5 h-3.5 text-[#00629B] shrink-0" />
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
