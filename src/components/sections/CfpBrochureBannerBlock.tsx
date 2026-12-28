"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ExternalLink, FileDown, Eye } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";
import { ACCORDION_TRANSITION } from "@/components/motion/motion-primitives";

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
  title = "Official 2-Page Call for Papers Brochure",
  description = "Complete 69 technical topics, submission dates, and organizing committee directory in printable PDF.",
  cfpPdfUrl = CONFERENCE_INFO.cfpPdfUrl,
  previewButtonLabel = "Preview PDF",
  hidePreviewButtonLabel = "Hide Preview",
  openButtonLabel = "Download CFP PDF",
  viewerHeading = "Official IEEE SMC 2027 Call for Papers Brochure",
  defaultExpanded = false,
}: CfpBrochureBannerBlockProps) {
  const [showPdfViewer, setShowPdfViewer] = useState(defaultExpanded);
  useEffect(() => {
    setShowPdfViewer(Boolean(defaultExpanded));
  }, [defaultExpanded]);
  const resolvedPdfUrl = (cfpPdfUrl ?? "").trim() || "/cfp-ieee-smc-2027.pdf";

  return (
    <SectionContainer id="cfp-brochure" fullWidthBg="bg-white">
      <div className="py-5 sm:py-6">
        <div className="p-5 rounded-2xl bg-gradient-to-r from-[#03406B] via-[#023051] to-[#023051] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md shadow-[#023051]/15">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-white shrink-0">
              <FileDown className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-bold text-white">
                {title}
              </h4>
              <p className="text-xs text-white/90 mt-0.5">{description}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowPdfViewer(!showPdfViewer)}
              className="inline-flex items-center justify-center gap-1.5 h-9.5 px-3.5 font-semibold text-xs rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-white" />
              <span>
                {showPdfViewer ? hidePreviewButtonLabel : previewButtonLabel}
              </span>
            </button>

            {resolvedPdfUrl && (
              <a
                href={resolvedPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 h-9.5 px-4 bg-white hover:bg-[#E8EFF5] text-[#023051] font-bold text-xs rounded-xl shadow-xs transition-colors"
              >
                <span>{openButtonLabel}</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#023051]" />
              </a>
            )}
          </div>
        </div>

        <AnimatePresence initial={false}>
          {showPdfViewer && resolvedPdfUrl && (
            <motion.div
              key="brochure-pdf-frame"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={ACCORDION_TRANSITION}
              className="overflow-hidden"
            >
              <div className="mt-3 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 shadow-sm">
                <div className="px-4 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between text-xs font-semibold text-[#023051]">
                  <span>{viewerHeading}</span>
                  <a
                    href={resolvedPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#023051] hover:underline flex items-center gap-1"
                  >
                    <span>Open in full tab</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <iframe
                  src={resolvedPdfUrl}
                  title="Official IEEE SMC 2027 CFP Brochure"
                  className="w-full h-[560px] bg-white"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SectionContainer>
  );
}

export default CfpBrochureBannerBlock;
