"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Send, ShieldCheck, FileCheck2 } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import {
  ViewportReveal,
  BorderBeam,
  SPRING_LIFT,
} from "@/components/motion/motion-primitives";

export interface SubmissionPortalItem {
  name: string;
  system: string;
  badge: string;
  description: string;
  url: string;
  buttonLabel?: string;
  primary?: boolean;
}

export const DEFAULT_SUBMISSION_PORTALS: SubmissionPortalItem[] = [
  {
    name: "PaperCept Manuscript Submission",
    system: "Phase 1 • Due Apr 08, 2027",
    badge: "Initial Submission",
    description:
      "Upload your 4–6 page US Letter two-column English PDF. Official IEEE SMC 2027 PaperCept portal opens shortly.",
    url: "/#subscribe",
    buttonLabel: "Get Portal Open Alert",
    primary: true,
  },
  {
    name: "IEEE PDF eXpress Verification",
    system: "Phase 2 • Due Jul 15, 2027",
    badge: "Post-Acceptance",
    description:
      "Verify IEEE Xplore font embedding and PDF layout compliance after May 30 acceptance notice.",
    url: "https://ieee-pdf-express.org",
    buttonLabel: "IEEE PDF eXpress Info",
    primary: false,
  },
  {
    name: "IEEE Electronic Copyright Form",
    system: "Phase 2 • Due Jul 15, 2027",
    badge: "Post-Acceptance",
    description:
      "Complete digital IEEE copyright transfer inside PaperCept during final camera-ready upload.",
    url: "https://www.ieee.org/publications/rights/copyright-main.html",
    buttonLabel: "IEEE Copyright Policy",
    primary: false,
  },
];

export interface SubmissionPortalsBlockProps {
  title?: string;
  subtitle?: string;
  portals?: SubmissionPortalItem[];
}

export function SubmissionPortalsBlock({
  title = "Two-Phase Submission Workflow",
  subtitle = "Phase 1 requires only your 4–6 page PDF on PaperCept. Phase 2 tools apply after May 30 acceptance.",
  portals = DEFAULT_SUBMISSION_PORTALS,
}: SubmissionPortalsBlockProps) {
  const rawList =
    Array.isArray(portals) && portals.length > 0
      ? portals
      : DEFAULT_SUBMISSION_PORTALS;

  // Sanitize legacy ras.papercept.net links stored in DB so authors never land on IEEE RAS instead of SMC
  const list = rawList.map((p, idx) => {
    if (p.url?.includes("ras.papercept.net")) {
      return idx === 0
        ? {
            ...p,
            badge: "Portal Opens Shortly",
            url: "/#subscribe",
            buttonLabel: "Notify When PaperCept Opens",
          }
        : {
            ...p,
            badge: "Post-Acceptance",
            url: "https://www.ieee.org/publications/rights/copyright-main.html",
            buttonLabel: "IEEE Copyright Info",
          };
    }
    return p;
  });

  const icons = [Send, ShieldCheck, FileCheck2];

  return (
    <SectionContainer id="submission-portals" fullWidthBg="bg-white">
      <ViewportReveal className="py-6 sm:py-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-[13.5px] text-slate-600">
                {subtitle}
              </p>
            )}
          </div>
          <span className="inline-flex items-center self-start sm:self-auto px-2.5 py-1 rounded-full bg-[#115EFF]/10 border border-[#115EFF]/20 text-[#115EFF] text-[11px] font-mono font-bold shrink-0">
            Phase 1: Apr 08 • Phase 2: Jul 15
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {list.map((portal, idx) => {
            const Icon = icons[idx % icons.length];
            const isPrimary = Boolean(portal.primary || idx === 0);
            const isExternal = portal.url?.startsWith("http");

            return (
              <motion.div
                key={idx}
                {...subItemAttr(["portals", idx])}
                whileHover={{ y: -2 }}
                transition={SPRING_LIFT}
                className={
                  isPrimary
                    ? "relative rounded-2xl bg-[#07192F] text-white p-4 sm:p-5 border border-slate-800 shadow-lg flex flex-col justify-between gap-4 overflow-hidden"
                    : "rounded-2xl bg-slate-50/90 hover:bg-white border border-slate-200/90 hover:border-[#115EFF]/40 p-4 sm:p-5 shadow-2xs hover:shadow-sm transition-colors flex flex-col justify-between gap-4"
                }
              >
                {isPrimary && (
                  <BorderBeam
                    size={80}
                    duration={8}
                    colorFrom="#60A5FA"
                    colorTo="#115EFF"
                  />
                )}

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={
                        isPrimary
                          ? "w-8 h-8 rounded-lg bg-[#115EFF]/25 border border-[#115EFF]/40 text-[#60A5FA] flex items-center justify-center"
                          : "w-8 h-8 rounded-lg bg-[#115EFF]/10 text-[#115EFF] flex items-center justify-center"
                      }
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span
                      className={
                        isPrimary
                          ? "px-2.5 py-0.5 rounded-full bg-[#115EFF]/25 border border-[#115EFF]/45 text-sky-200 text-[11px] font-bold"
                          : "px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600 text-[11px] font-semibold"
                      }
                    >
                      {portal.badge}
                    </span>
                  </div>

                  <div>
                    <div
                      className={
                        isPrimary
                          ? "text-[11px] font-mono font-bold text-[#60A5FA]"
                          : "text-[11px] font-mono font-bold text-[#115EFF]"
                      }
                    >
                      {portal.system}
                    </div>
                    <h3
                      className={
                        isPrimary
                          ? "text-sm sm:text-base font-extrabold text-white mt-0.5 leading-snug"
                          : "text-sm sm:text-base font-extrabold text-slate-900 mt-0.5 leading-snug"
                      }
                    >
                      {portal.name}
                    </h3>
                    <p
                      className={
                        isPrimary
                          ? "mt-1 text-xs text-slate-300 leading-snug"
                          : "mt-1 text-xs text-slate-600 leading-snug"
                      }
                    >
                      {portal.description}
                    </p>
                  </div>
                </div>

                {isExternal ? (
                  <a
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={
                      isPrimary
                        ? "inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#115EFF] hover:bg-[#0B4BE0] text-white text-xs font-bold shadow-xs shadow-[#115EFF]/30 transition-colors"
                        : "inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-white hover:bg-[#115EFF]/5 border border-slate-200 hover:border-[#115EFF]/40 text-slate-800 hover:text-[#115EFF] text-xs font-semibold transition-colors"
                    }
                  >
                    <span>{portal.buttonLabel || "Open"}</span>
                    <ArrowUpRight
                      className={
                        isPrimary
                          ? "w-3.5 h-3.5 text-white"
                          : "w-3.5 h-3.5 text-[#115EFF]"
                      }
                    />
                  </a>
                ) : (
                  <Link
                    href={portal.url || "/#subscribe"}
                    className={
                      isPrimary
                        ? "inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#115EFF] hover:bg-[#0B4BE0] text-white text-xs font-bold shadow-xs shadow-[#115EFF]/30 transition-colors"
                        : "inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-white hover:bg-[#115EFF]/5 border border-slate-200 hover:border-[#115EFF]/40 text-slate-800 hover:text-[#115EFF] text-xs font-semibold transition-colors"
                    }
                  >
                    <span>{portal.buttonLabel || "Learn More"}</span>
                    <ArrowUpRight
                      className={
                        isPrimary
                          ? "w-3.5 h-3.5 text-white"
                          : "w-3.5 h-3.5 text-[#115EFF]"
                      }
                    />
                  </Link>
                )}
              </motion.div>
            );
          })}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default SubmissionPortalsBlock;
