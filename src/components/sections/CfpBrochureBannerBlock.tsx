"use client";

import React, { useState } from "react";
import { ExternalLink, FileDown } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";

export interface CfpBrochureBannerBlockProps {
  title?: string;
  description?: string;
  cfpPdfUrl?: string;
  previewButtonLabel?: string;
  hidePreviewButtonLabel?: string;
  openButtonLabel?: string;
  viewerHeading?: string;
  defaultExpanded?: boolean;
}

export function CfpBrochureBannerBlock({
  title = "Official Call for Papers PDF Brochure",
  description = "Official 2-page CFP brochure with complete track topics, submission dates, and committee directory.",
  cfpPdfUrl = CONFERENCE_INFO.cfpPdfUrl,
  previewButtonLabel = "Preview PDF",
  hidePreviewButtonLabel = "Hide PDF Preview",
  openButtonLabel = "Open CFP PDF",
  viewerHeading = "Official 2-Page Brochure",
  defaultExpanded = false,
}: CfpBrochureBannerBlockProps) {
  const [showPdfViewer, setShowPdfViewer] = useState(defaultExpanded);
  const resolvedPdfUrl = (cfpPdfUrl ?? "").trim();

  return (
    <SectionContainer id="cfp-brochure" fullWidthBg="bg-white">
      <div className="px-4 sm:px-6 py-8">
        <div className="p-5 sm:p-6 bg-[#F8FAFC] border border-slate-200/90 rounded-[4px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-10 h-10 rounded-[4px] bg-white border border-slate-200/90 flex items-center justify-center text-[#115eff] shrink-0">
              <FileDown className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-[15px] sm:text-base font-bold text-[#003359]">
                {title}
              </h4>
              <p className="text-xs sm:text-[13px] text-slate-600 mt-0.5">
                {description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowPdfViewer(!showPdfViewer)}
              className={`inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 font-semibold text-sm rounded-[4px] transition-colors cursor-pointer ${
                showPdfViewer
                  ? "bg-[#003359] text-white border border-[#003359]"
                  : "bg-white hover:bg-[#115eff] text-[#003359] hover:text-white border border-slate-300 hover:border-[#115eff]"
              }`}
            >
              <span>
                {showPdfViewer ? hidePreviewButtonLabel : previewButtonLabel}
              </span>
            </button>

            {resolvedPdfUrl && (
              <a
                href={resolvedPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4.5 py-2 bg-[#115eff] hover:bg-[#0b4be0] text-white font-semibold text-sm rounded-[4px] transition-colors"
              >
                <span>{openButtonLabel}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        {showPdfViewer && resolvedPdfUrl && (
          <div className="mt-3 border border-slate-200/90 rounded-[4px] overflow-hidden bg-slate-50">
            <div className="px-4 py-2.5 bg-white border-b border-slate-200/90 flex items-center justify-between text-xs font-semibold text-[#003359]">
              <span>{viewerHeading}</span>
              <a
                href={resolvedPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#115eff] hover:underline flex items-center gap-1"
              >
                <span>Open in full tab</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <iframe
              src={resolvedPdfUrl}
              title={title}
              className="w-full h-[640px] border-0"
            />
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
