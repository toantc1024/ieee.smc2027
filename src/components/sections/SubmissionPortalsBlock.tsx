"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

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
    name: "PaperCept Conference Management System",
    system: "PaperCept",
    badge: "Official Primary Portal",
    description:
      "Official manuscript submission system for IEEE SMC 2027. Submit Regular Papers, Special Session Papers, and Workshop Manuscripts, and obtain your PaperCept Paper ID for Author Registration.",
    url: "https://ras.papercept.net",
    buttonLabel: "Open PaperCept",
    primary: true,
  },
  {
    name: "IEEE PDF eXpress Verification",
    system: "PDF eXpress",
    badge: "Camera-Ready Check",
    description:
      "Mandatory IEEE Xplore compatibility verification tool for all accepted manuscripts prior to uploading the final camera-ready PDF to PaperCept.",
    url: "https://ieee-pdf-express.org",
    buttonLabel: "Open PDF eXpress",
    primary: false,
  },
  {
    name: "IEEE Electronic Copyright Form",
    system: "IEEE eCF",
    badge: "Copyright Transfer",
    description:
      "Completed directly through your PaperCept author workspace during final camera-ready manuscript submission.",
    url: "https://ras.papercept.net",
    buttonLabel: "Open IEEE eCF",
    primary: false,
  },
];

export interface SubmissionPortalsBlockProps {
  title?: string;
  subtitle?: string;
  portals?: SubmissionPortalItem[];
}

export function SubmissionPortalsBlock({
  title = "Official PaperCept Submission & Publication Workflow",
  subtitle = "All manuscripts submitted to IEEE SMC 2027 are managed via PaperCept. Accepted authors must reference their PaperCept Paper ID during conference registration.",
  portals = DEFAULT_SUBMISSION_PORTALS,
}: SubmissionPortalsBlockProps) {
  const list = Array.isArray(portals) ? portals : [];

  return (
    <SectionContainer id="submission-portals" fullWidthBg="bg-[#F8FAFC]">
      <div className="px-4 sm:px-6 py-12 sm:py-16">
        <div className="space-y-2.5 max-w-3xl pb-8">
          <div className="w-8 h-[2px] bg-[#115eff]" />
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#115eff]">
            Submission Portals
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

        {list.length === 0 ? (
          <div className="rounded-[4px] border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No submission portals configured.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {list.map((portal, idx) => (
              <div
                key={idx}
                {...subItemAttr(["portals", idx])}
                className={`flex flex-col justify-between p-6 sm:p-7 rounded-[4px] bg-white transition-colors ${
                  portal.primary
                    ? "border border-[#115eff] ring-1 ring-[#115eff]/20"
                    : "border border-slate-200/90 hover:border-[#115eff]"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded-[3px] ${
                        portal.primary
                          ? "bg-[#115eff] text-white"
                          : "bg-slate-100 text-[#003359] border border-slate-200/80"
                      }`}
                    >
                      {portal.badge}
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-400">
                      {portal.system}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#003359] tracking-tight">
                    {portal.name}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {portal.description}
                  </p>
                </div>

                <a
                  href={portal.url || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-6 inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 rounded-[4px] text-sm font-semibold transition-colors w-full ${
                    portal.primary
                      ? "bg-[#115eff] hover:bg-[#0b4be0] text-white"
                      : "bg-white hover:bg-[#115eff] text-[#003359] hover:text-white border border-slate-300 hover:border-[#115eff]"
                  }`}
                >
                  <span>
                    {portal.buttonLabel || `Open ${portal.system || "Portal"}`}
                  </span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
