"use client";

import React from "react";
import { Clock, Database, ExternalLink, FileDown, ShieldCheck } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { ViewportReveal } from "@/components/motion/motion-primitives";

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
    eyebrow: "Submission Format",
    title: "English PDF via PaperCept",
    description: CONFERENCE_INFO.submissionNotice,
    footerText: "Full Paper Deadline: April 08, 2027",
    footerIcon: "clock",
  },
  {
    eyebrow: "Proceedings & Indexing",
    title: "IEEE Xplore® Digital Library",
    description: CONFERENCE_INFO.ieeeXploreNotice,
    footerText: "Indexed in Scopus, EI Compendex & Web of Science",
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
  title = "Official Submission & Publication Policies",
  subtitle = "IEEE peer-review and proceedings indexing standards for IEEE SMC 2027.",
  introText,
  cfpPdfUrl = CONFERENCE_INFO.cfpPdfUrl,
  downloadButtonLabel = "Download CFP PDF",
  policies,
}: CfpPoliciesBlockProps) {
  const list = Array.isArray(policies) ? policies : DEFAULT_CFP_POLICIES;

  return (
    <SectionContainer id="cfp-policies" fullWidthBg="bg-white">
      <ViewportReveal className="py-7 sm:py-9 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#004776]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
            )}
            {introText && (
              <p className="text-xs text-slate-600 leading-relaxed">
                {introText}
              </p>
            )}
          </div>

          {downloadButtonLabel && cfpPdfUrl && (
            <a
              href={cfpPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-10 px-4 bg-[#0066FF] hover:bg-[#0052CC] text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors shrink-0 self-start md:self-auto"
            >
              <FileDown className="w-4 h-4" />
              <span>{downloadButtonLabel}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list.map((item, idx) => {
            const Icon =
              item.footerIcon === "database"
                ? Database
                : item.footerIcon === "shield"
                  ? ShieldCheck
                  : Clock;
            return (
              <div
                key={idx}
                {...subItemAttr(["policies", idx])}
                className="rounded-2xl bg-[#F5F9FF] border border-[#0066FF]/15 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0066FF]">
                      {item.eyebrow}
                    </span>
                    {item.iconImage && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.iconImage}
                        alt={item.title}
                        className="w-7 h-7 rounded-lg object-contain"
                      />
                    )}
                  </div>
                  <h3 className="text-lg font-extrabold text-[#004776]">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {item.footerText && (
                  <div className="pt-3 border-t border-slate-200/70 flex items-center gap-2 text-[13.5px] font-semibold text-[#004776]">
                    <Icon className="w-3.5 h-3.5 text-[#0066FF] shrink-0" />
                    <span>{item.footerText}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default CfpPoliciesBlock;
