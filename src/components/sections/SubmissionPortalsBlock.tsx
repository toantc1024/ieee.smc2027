"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Send, Layers, ShieldCheck } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { ViewportReveal, SPRING_LIFT } from "@/components/motion/motion-primitives";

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
    name: "Papercept Manuscript Portal",
    system: "Phase 1 • Due Apr 08, 2027",
    badge: "Primary Portal",
    description:
      "Upload your 6-page IEEE two-column English PDF for Regular, Special Session, Workshop, or Industry review.",
    url: "/#subscribe",
    buttonLabel: "Get Papercept Open Alert",
    primary: true,
  },
  {
    name: "Special Session & Workshop Proposals",
    system: "Phase 2 • Due Feb 15, 2027",
    badge: "Session Proposals",
    description:
      "Submit organized Special Session, Workshop, or Tutorial proposals with organizer bios and thematic scope.",
    url: "mailto:ieeesmc2027@hcmute.edu.vn?subject=IEEE%20SMC%202027%20Special%20Session%20Proposal",
    buttonLabel: "Submit Session Proposal",
    primary: false,
  },
  {
    name: "Camera-Ready & IEEE PDF eXpress",
    system: "Phase 3 • Due Jul 15, 2027",
    badge: "Camera-Ready",
    description:
      "Validate IEEE Xplore font embedding via PDF eXpress and sign Electronic Copyright after May 30 acceptance.",
    url: "https://ieee-pdf-express.org",
    buttonLabel: "Open IEEE PDF eXpress",
    primary: false,
  },
];

export interface SubmissionPortalsBlockProps {
  title?: string;
  subtitle?: string;
  portals?: SubmissionPortalItem[];
}

export function SubmissionPortalsBlock({
  title = "Submission Portals & Electronic Workflow",
  subtitle = "Upload manuscripts via Papercept, submit organized session proposals, and validate camera-ready IEEE Xplore PDFs.",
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
            badge: "Primary Portal",
            url: "/#subscribe",
            buttonLabel: "Notify When Papercept Opens",
          }
        : {
            ...p,
            badge: "Camera-Ready",
            url: "https://ieee-pdf-express.org",
            buttonLabel: "Open IEEE PDF eXpress",
          };
    }
    return p;
  });

  const icons = [Send, Layers, ShieldCheck];

  return (
    <SectionContainer id="submission-portals" fullWidthBg="bg-white">
      <ViewportReveal className="py-6 sm:py-9 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div className="space-y-1 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EBF3FF] border border-[#0066FF]/20 text-[#0066FF] text-[11px] font-bold uppercase tracking-wider">
              Electronic Portals
            </span>
            <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
          <span className="inline-flex items-center self-start sm:self-auto px-3 py-1 rounded-full bg-[#F4F8FF] border border-[#0066FF]/20 text-[#0066FF] text-[11px] font-mono font-bold shrink-0">
            Feb 15 Proposals • Apr 08 Papers • Jul 15 Final
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {list.map((portal, idx) => {
            const Icon = icons[idx % icons.length];
            const isPrimary = Boolean(portal.primary || idx === 0);
            const isExternal =
              portal.url?.startsWith("http") || portal.url?.startsWith("mailto:");

            const ctaClassName = isPrimary
              ? "inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-white hover:bg-[#F4F8FF] text-[#0066FF] text-xs font-extrabold shadow-sm transition-colors"
              : "inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-[#F4F8FF] hover:bg-[#0066FF] border border-[#0066FF]/20 hover:border-[#0066FF] text-[#0066FF] hover:text-white text-xs font-bold transition-colors";

            return (
              <motion.div
                key={idx}
                {...subItemAttr(["portals", idx])}
                whileHover={{ y: -2 }}
                transition={SPRING_LIFT}
                className={
                  isPrimary
                    ? "relative rounded-2xl bg-gradient-to-br from-[#0066FF] to-[#0052CC] text-white p-5 border border-[#0066FF] shadow-lg shadow-[#0066FF]/20 flex flex-col justify-between gap-5 overflow-hidden"
                    : "rounded-2xl bg-white border border-slate-200/90 hover:border-[#0066FF] p-5 shadow-2xs hover:shadow-md hover:shadow-[#0066FF]/10 transition-all flex flex-col justify-between gap-5"
                }
              >
                {isPrimary && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full bg-white/15 blur-2xl"
                  />
                )}

                <div className="relative z-10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={
                        isPrimary
                          ? "w-9 h-9 rounded-xl bg-white/15 border border-white/25 text-white flex items-center justify-center"
                          : "w-9 h-9 rounded-xl bg-[#EBF3FF] text-[#0066FF] flex items-center justify-center"
                      }
                    >
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <span
                      className={
                        isPrimary
                          ? "px-2.5 py-0.5 rounded-full bg-white/15 border border-white/30 text-white text-[11px] font-bold"
                          : "px-2.5 py-0.5 rounded-full bg-[#F4F8FF] border border-[#0066FF]/20 text-[#0066FF] text-[11px] font-bold"
                      }
                    >
                      {portal.badge}
                    </span>
                  </div>

                  <div>
                    <div
                      className={
                        isPrimary
                          ? "text-[11px] font-mono font-bold text-white/85"
                          : "text-[11px] font-mono font-bold text-[#0066FF]"
                      }
                    >
                      {portal.system}
                    </div>
                    <h3
                      className={
                        isPrimary
                          ? "text-base font-extrabold text-white mt-0.5 leading-snug"
                          : "text-base font-extrabold text-slate-900 mt-0.5 leading-snug"
                      }
                    >
                      {portal.name}
                    </h3>
                    <p
                      className={
                        isPrimary
                          ? "mt-1.5 text-xs text-white/90 leading-relaxed"
                          : "mt-1.5 text-xs text-slate-600 leading-relaxed"
                      }
                    >
                      {portal.description}
                    </p>
                  </div>
                </div>

                <div className="relative z-10">
                  {isExternal ? (
                    <a
                      href={portal.url}
                      target={portal.url?.startsWith("http") ? "_blank" : undefined}
                      rel={
                        portal.url?.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className={`${ctaClassName} w-full`}
                    >
                      <span>{portal.buttonLabel || "Open Portal"}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <Link
                      href={portal.url || "/#subscribe"}
                      className={`${ctaClassName} w-full`}
                    >
                      <span>{portal.buttonLabel || "Learn More"}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default SubmissionPortalsBlock;
