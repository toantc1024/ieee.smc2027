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
  openButtonLabel = "Download CFP PDF",
  viewerHeading = "Official 2-Page Brochure",
  defaultExpanded = false,
}: CfpBrochureBannerBlockProps) {
  const [showPdfViewer, setShowPdfViewer] = useState(defaultExpanded);
  const resolvedPdfUrl = (cfpPdfUrl ?? "").trim();

  return (
    <SectionContainer id="cfp-brochure" fullWidthBg="bg-white">
      <div className="py-5 sm:py-6">
        <div className="p-4 sm:p-5 bg-[#F4F8FD] border border-[#D4E4F2] rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-white border border-[#BFD5EA] flex items-center justify-center text-[#00629B] shrink-0">
              <FileDown className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm sm:text-[15px] font-bold text-[#004B87]">
                {title}
              </h4>
              <p className="text-xs text-[#3B5F8A] mt-0.5">
                {description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowPdfViewer(!showPdfViewer)}
              className={`inline-flex items-center justify-center gap-1.5 h-8.5 px-3.5 font-semibold text-xs sm:text-sm rounded-md transition-colors cursor-pointer ${
                showPdfViewer
                  ? "bg-[#E2EFFA] text-[#004B87] border border-[#00629B]"
                  : "bg-white hover:bg-[#EBF4FB] text-[#004B87] border border-[#BFD5EA] hover:border-[#00629B]"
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
                className="inline-flex items-center justify-center gap-1.5 h-8.5 px-3.5 bg-[#00629B] hover:bg-[#004F7C] text-white font-semibold text-xs sm:text-sm rounded-md transition-colors"
              >
                <span>{openButtonLabel}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {showPdfViewer && resolvedPdfUrl && (
          <div className="mt-3 border border-[#D4E4F2] rounded-lg overflow-hidden bg-[#F4F8FD]">
            <div className="px-4 py-2 bg-white border-b border-[#D4E4F2] flex items-center justify-between text-xs font-semibold text-[#004B87]">
              <span>{viewerHeading}</span>
              <a
                href={resolvedPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#00629B] hover:underline flex items-center gap-1"
              >
                <span>Open in full tab</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <iframe
              src={resolvedPdfUrl}
              title={title}
              className="w-full h-[600px] border-0"
            />
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
