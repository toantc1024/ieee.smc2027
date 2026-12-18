"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Send, ShieldCheck, FileCheck2 } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { ViewportReveal, BorderBeam } from "@/components/motion/motion-primitives";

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
      "Official electronic PDF submission system for Regular, Special Session, and Workshop manuscripts. IEEE SMC 2027 portal link opens shortly.",
    url: "/#subscribe",
    buttonLabel: "Get Portal Open Alert",
    primary: true,
  },
  {
    name: "IEEE PDF eXpress Verification",
    system: "Phase 2 • Due Jul 15, 2027",
    badge: "After Acceptance Only",
    description:
      "Used only after May 30 acceptance notification to verify IEEE Xplore PDF font and layout compliance.",
    url: "https://ieee-pdf-express.org",
    buttonLabel: "IEEE PDF eXpress Info",
    primary: false,
  },
  {
    name: "IEEE Electronic Copyright Form",
    system: "Phase 2 • Due Jul 15, 2027",
    badge: "After Acceptance Only",
    description:
      "Completed inside your PaperCept author workspace during final camera-ready upload.",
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
  title = "Submission & Publication Workflow",
  subtitle = "Phase 1 requires only your formatted PDF manuscript on PaperCept. Phase 2 tools apply after paper acceptance.",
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
            badge: "After Acceptance Only",
            url: "https://www.ieee.org/publications/rights/copyright-main.html",
            buttonLabel: "IEEE Copyright Info",
          };
    }
    return p;
  });

  const icons = [Send, ShieldCheck, FileCheck2];

  return (
    <SectionContainer id="submission-portals" fullWidthBg="bg-white">
      <ViewportReveal className="py-7 sm:py-9 space-y-5">
        <div className="space-y-1 max-w-3xl">
          <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {list.map((portal, idx) => {
            const Icon = icons[idx % icons.length];
            const isPrimary = Boolean(portal.primary || idx === 0);
            const isExternal = portal.url?.startsWith("http");

            return (
              <div
                key={idx}
                {...subItemAttr(["portals", idx])}
                className={
                  isPrimary
                    ? "relative rounded-2xl bg-[#07192F] text-white p-5 sm:p-6 border border-slate-800 shadow-lg flex flex-col justify-between gap-5 overflow-hidden"
                    : "rounded-2xl bg-slate-50/90 border border-slate-200/90 p-5 sm:p-6 flex flex-col justify-between gap-5"
                }
              >
                {isPrimary && (
                  <BorderBeam size={80} duration={8} colorFrom="#38bdf8" colorTo="#0284c7" />
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={
                        isPrimary
                          ? "w-9 h-9 rounded-xl bg-white/10 text-sky-300 flex items-center justify-center"
                          : "w-9 h-9 rounded-xl bg-slate-200/80 text-slate-700 flex items-center justify-center"
                      }
                    >
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <span
                      className={
                        isPrimary
                          ? "px-2.5 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-300 text-[11px] font-bold"
                          : "px-2.5 py-0.5 rounded-full bg-slate-200/70 text-slate-600 text-[11px] font-semibold"
                      }
                    >
                      {portal.badge}
                    </span>
                  </div>

                  <div>
                    <div
                      className={
                        isPrimary
                          ? "text-[11px] font-mono font-semibold text-sky-300"
                          : "text-[11px] font-mono font-semibold text-slate-500"
                      }
                    >
                      {portal.system}
                    </div>
                    <h3
                      className={
                        isPrimary
                          ? "text-base font-extrabold text-white mt-0.5"
                          : "text-base font-extrabold text-slate-900 mt-0.5"
                      }
                    >
                      {portal.name}
                    </h3>
                    <p
                      className={
                        isPrimary
                          ? "mt-1.5 text-xs text-slate-300 leading-relaxed"
                          : "mt-1.5 text-xs text-slate-600 leading-relaxed"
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
                        ? "inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-white hover:bg-sky-50 text-[#07192F] text-xs font-bold transition-colors"
                        : "inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold transition-colors"
                    }
                  >
                    <span>{portal.buttonLabel || "Open"}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <Link
                    href={portal.url || "/#subscribe"}
                    className={
                      isPrimary
                        ? "inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-white hover:bg-sky-50 text-[#07192F] text-xs font-bold transition-colors"
                        : "inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold transition-colors"
                    }
                  >
                    <span>{portal.buttonLabel || "Learn More"}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default SubmissionPortalsBlock;
