"use client";

import React from "react";
import { motion } from "motion/react";
import {
  FileText,
  FileArchive,
  Download,
  Check,
  ExternalLink,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { ViewportReveal, SPRING_LIFT } from "@/components/motion/motion-primitives";

export interface PaperTemplateItem {
  name: string;
  format: string;
  description: string;
  fileSize?: string;
  downloadUrl: string;
  fileName?: string;
  badgeLabel?: string;
  buttonLabel?: string;
  instructions?: string;
}

export const PAPER_TEMPLATE_ITEMS: PaperTemplateItem[] = [
  {
    name: "IEEE LaTeX Conference Package",
    format: "LaTeX ZIP",
    description:
      "Starter IEEEtran conference LaTeX manuscript template configured for US Letter two-column PDF compilation.",
    fileSize: "ZIP Archive",
    downloadUrl: "/templates/IEEE-SMC-2027-LaTeX-Template.zip",
    fileName: "IEEE-SMC-2027-LaTeX-Template.zip",
  },
  {
    name: "IEEE Microsoft Word Template",
    format: "MS Word DOCX",
    description:
      "Pre-styled US Letter two-column Word manuscript template with IEEE title, affiliation, abstract, and reference styles.",
    fileSize: "DOCX Document",
    downloadUrl: "/templates/IEEE-SMC-2027-Word-Template.docx",
    fileName: "IEEE-SMC-2027-Word-Template.docx",
  },
];

export const PAPER_GUIDELINES = [
  {
    label: "Regular Research Papers",
    limit: "Standard IEEE 2-Column PDF",
    detail: "Original theoretical, experimental, or systems engineering contributions across SSE, CYB, and HMS.",
  },
  {
    label: "Special Session Papers",
    limit: "Standard IEEE 2-Column PDF",
    detail: "Submitted to approved Special Sessions and peer-reviewed to the same standard as Regular Papers.",
  },
  {
    label: "Workshop Manuscripts",
    limit: "Standard IEEE 2-Column PDF",
    detail: "Contributed papers for accepted IEEE SMC 2027 technical workshops.",
  },
];

export const DEFAULT_PRE_SUBMISSION_CHECKLIST = [
  { text: 'Formatted strictly in US Letter size 8.5" × 11" two-column layout.' },
  { text: "Written in English with self-contained abstract and index terms." },
  { text: "All fonts embedded in the exported PDF file." },
  { text: "Figures, plots, and schematics legible at 300+ DPI." },
  { text: "No page numbers, headers, or footers in the initial submission PDF." },
];

export interface PaperTemplatesProps {
  templates?: PaperTemplateItem[];
  guidelines?: typeof PAPER_GUIDELINES;
  title?: string;
  subtitle?: string;
  templatesHeading?: string;
  officialBadgeLabel?: string;
  usageNoteLabel?: string;
  downloadButtonLabel?: string;
  unavailableButtonLabel?: string;
  checklistItems?: Array<{ text: string }>;
  complianceTitle?: string;
  complianceMessage?: string;
  showComplianceNotice?: boolean;
  authorCenterLabel?: string;
  authorCenterUrl?: string;
}

function resolveTemplateDownloadUrl(tpl: PaperTemplateItem): string {
  if (tpl.downloadUrl && tpl.downloadUrl.trim()) return tpl.downloadUrl.trim();
  const fmt = `${tpl.format} ${tpl.name}`.toLowerCase();
  if (fmt.includes("latex") || fmt.includes("zip") || fmt.includes("tex")) {
    return "/templates/IEEE-SMC-2027-LaTeX-Template.zip";
  }
  return "/templates/IEEE-SMC-2027-Word-Template.docx";
}

export function PaperTemplates({
  templates = PAPER_TEMPLATE_ITEMS,
  title = "IEEE Manuscript Templates & Formatting",
  subtitle = "Download starter LaTeX or Microsoft Word packages and verify pre-submission formatting.",
  downloadButtonLabel = "Download Template",
  checklistItems = DEFAULT_PRE_SUBMISSION_CHECKLIST,
  authorCenterLabel = "Official IEEE Template Center",
  authorCenterUrl = "https://www.ieee.org/conferences/publishing/templates.html",
}: PaperTemplatesProps) {
  const safeTemplates =
    Array.isArray(templates) && templates.length > 0
      ? templates
      : PAPER_TEMPLATE_ITEMS;
  const safeChecklist =
    Array.isArray(checklistItems) && checklistItems.length > 0
      ? checklistItems
      : DEFAULT_PRE_SUBMISSION_CHECKLIST;

  return (
    <SectionContainer id="templates" fullWidthBg="bg-white">
      <ViewportReveal className="py-8 sm:py-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-600">
                {subtitle}
              </p>
            )}
          </div>

          <a
            href={authorCenterUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-semibold transition-colors self-start md:self-auto shrink-0"
          >
            <span>{authorCenterLabel}</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#00629B]" />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left 7 Cols: 1-Click LaTeX & Word Download Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {safeTemplates.map((tpl, idx) => {
              const url = resolveTemplateDownloadUrl(tpl);
              const isZip = url.endsWith(".zip");
              const Icon = isZip ? FileArchive : FileText;

              return (
                <motion.div
                  key={idx}
                  {...subItemAttr(["templates", idx])}
                  whileHover={{ y: -3 }}
                  transition={SPRING_LIFT}
                  className="rounded-2xl bg-slate-50/90 hover:bg-white border border-slate-200/90 hover:border-[#00629B]/40 p-5 shadow-2xs hover:shadow-md transition-colors flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-10 h-10 rounded-xl bg-[#00629B]/10 text-[#00629B] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-mono font-bold text-slate-700">
                        {tpl.format}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                        {tpl.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        {tpl.description}
                      </p>
                    </div>
                  </div>

                  <a
                    href={url}
                    download={tpl.fileName || true}
                    className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-[#00629B] hover:bg-[#004B87] text-white text-xs font-bold shadow-xs transition-colors w-full"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{tpl.buttonLabel || downloadButtonLabel}</span>
                  </a>
                </motion.div>
              );
            })}
          </div>

          {/* Right 5 Cols: Pre-Submission PDF Checklist */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/90 p-5 shadow-2xs flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#00629B]">
                Pre-Submission PDF Checklist
              </div>
              <ul className="space-y-2">
                {safeChecklist.map((item, idx) => (
                  <li
                    key={idx}
                    {...subItemAttr(["checklistItems", idx])}
                    className="flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-700 leading-snug"
                  >
                    <span className="w-4 h-4 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mt-0.5 shrink-0">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-100 text-[11.5px] text-slate-500">
              IEEE PDF eXpress verification and Electronic Copyright transfer are required only after paper acceptance in July 2027.
            </div>
          </div>
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default PaperTemplates;
