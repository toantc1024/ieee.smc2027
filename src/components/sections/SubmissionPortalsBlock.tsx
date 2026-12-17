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
    <SectionContainer id="submission-portals" fullWidthBg="bg-[#F4F8FD]">
      <div className="py-7 sm:py-9">
        <div className="space-y-1 max-w-3xl pb-5">
          <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] leading-tight text-[#004B87]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {list.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#BFD5EA] bg-white p-6 text-center text-sm text-[#52739C]">
            No submission portals configured.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {list.map((portal, idx) => (
              <div
                key={idx}
                {...subItemAttr(["portals", idx])}
                className={`flex flex-col justify-between p-4 sm:p-5 rounded-lg bg-white transition-colors ${
                  portal.primary
                    ? "border border-[#00629B] ring-1 ring-[#00629B]/15"
                    : "border border-[#D4E4F2] hover:border-[#00629B]"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10.5px] font-bold uppercase tracking-wide px-2 py-0.5 rounded ${
                        portal.primary
                          ? "bg-[#00629B] text-white"
                          : "bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA]"
                      }`}
                    >
                      {portal.badge}
                    </span>
                    <span className="text-xs font-semibold text-[#52739C]">
                      {portal.system}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#004B87] tracking-tight">
                    {portal.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#2A4D77] leading-relaxed">
                    {portal.description}
                  </p>
                </div>

                <a
                  href={portal.url || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-5 inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-md text-xs sm:text-sm font-semibold transition-colors w-full ${
                    portal.primary
                      ? "bg-[#00629B] hover:bg-[#004F7C] text-white"
                      : "bg-[#F2F7FC] hover:bg-[#E2EFFA] text-[#004B87] border border-[#BFD5EA] hover:border-[#00629B]"
                  }`}
                >
                  <span>
                    {portal.buttonLabel || `Open ${portal.system || "Portal"}`}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
