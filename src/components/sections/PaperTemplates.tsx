"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import {
  FileText,
  FileArchive,
  Download,
  Check,
  ExternalLink,
  CheckCheck,
  RotateCcw,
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
      "IEEEtran conference LaTeX package configured for 4–6 page US Letter two-column PDF compilation.",
    fileSize: "ZIP Archive",
    downloadUrl: "/templates/IEEE-SMC-2027-LaTeX-Template.zip",
    fileName: "IEEE-SMC-2027-LaTeX-Template.zip",
  },
  {
    name: "IEEE Microsoft Word Template",
    format: "MS Word DOCX",
    description:
      "Pre-styled US Letter two-column Word template with IEEE heading, abstract, figure, and reference styles.",
    fileSize: "DOCX Document",
    downloadUrl: "/templates/IEEE-SMC-2027-Word-Template.docx",
    fileName: "IEEE-SMC-2027-Word-Template.docx",
  },
];

export const PAPER_GUIDELINES = [
  {
    label: "Regular & Special Session",
    limit: "4–6 Pages • +2 Extra Max",
    detail:
      "Standard 4–6 pages in US Letter 2-column PDF; up to 2 extra pages allowed with overlength fee.",
  },
  {
    label: "Workshop Manuscripts",
    limit: "4–6 Pages • 2-Column PDF",
    detail:
      "Peer-reviewed workshop papers formatted in standard IEEE US Letter two-column layout.",
  },
  {
    label: "Session & Workshop Proposals",
    limit: "Due Feb 15, 2027",
    detail:
      "Concise proposal outlining session title, organizers, scope, and invited topics.",
  },
];

export const DEFAULT_PRE_SUBMISSION_CHECKLIST = [
  { text: 'US Letter 8.5" × 11" two-column IEEE PDF layout.' },
  { text: "4–6 pages standard length; 2 extra pages max with overlength fee." },
  { text: "English manuscript with self-contained abstract and index terms." },
  { text: "All fonts embedded and figures legible at 300+ DPI." },
  { text: "No page numbers, headers, or footers in initial submission PDF." },
];

export interface PaperTemplatesProps {
  templates?: PaperTemplateItem[];
  guidelines?: typeof PAPER_GUIDELINES;
  guidelinesHeading?: string;
  title?: string;
  subtitle?: string;
  templatesHeading?: string;
  officialBadgeLabel?: string;
  usageNoteLabel?: string;
  downloadButtonLabel?: string;
  unavailableButtonLabel?: string;
  checklistHeading?: string;
  checklistItems?: Array<{ text: string }>;
  complianceTitle?: string;
  complianceMessage?: string;
  showComplianceNotice?: boolean;
  showAuthorCenter?: boolean;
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
  guidelines = PAPER_GUIDELINES,
  title = "IEEE Manuscript Templates & Formatting",
  subtitle = "Download starter LaTeX or Word packages and verify your PDF before uploading to PaperCept.",
  downloadButtonLabel = "Download Template",
  checklistHeading = "Pre-Submission PDF Checklist",
  checklistItems = DEFAULT_PRE_SUBMISSION_CHECKLIST,
  showComplianceNotice = true,
  showAuthorCenter = true,
  authorCenterLabel = "Official IEEE Template Center",
  authorCenterUrl = "https://www.ieee.org/conferences/publishing/templates.html",
}: PaperTemplatesProps) {
  const safeTemplates =
    Array.isArray(templates) && templates.length > 0
      ? templates
      : PAPER_TEMPLATE_ITEMS;
  const safeGuidelines =
    Array.isArray(guidelines) && guidelines.length > 0
      ? guidelines
      : PAPER_GUIDELINES;
  const safeChecklist =
    Array.isArray(checklistItems) && checklistItems.length > 0
      ? checklistItems
      : DEFAULT_PRE_SUBMISSION_CHECKLIST;

  const [checkedIndices, setCheckedIndices] = useState<number[]>([]);

  const toggleIndex = (idx: number) => {
    setCheckedIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const checkedCount = safeChecklist.filter((_, idx) =>
    checkedIndices.includes(idx)
  ).length;
  const allChecked =
    safeChecklist.length > 0 && checkedCount === safeChecklist.length;

  const handleToggleAll = () => {
    if (allChecked) {
      setCheckedIndices([]);
    } else {
      setCheckedIndices(safeChecklist.map((_, idx) => idx));
    }
  };

  return (
    <SectionContainer id="templates" fullWidthBg="bg-white">
      <ViewportReveal className="py-6 sm:py-8 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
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

          {showAuthorCenter && authorCenterUrl && (
            <a
              href={authorCenterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-white hover:bg-[#115EFF]/5 border border-slate-200 hover:border-[#115EFF]/40 text-slate-800 text-xs font-semibold shadow-2xs transition-colors self-start md:self-auto shrink-0"
            >
              <span>{authorCenterLabel}</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#115EFF]" />
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left 7 Cols: 1-Click LaTeX & Word Download Cards + Compact Page Specs */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {safeTemplates.map((tpl, idx) => {
                const url = resolveTemplateDownloadUrl(tpl);
                const isZip = url.endsWith(".zip");
                const Icon = isZip ? FileArchive : FileText;

                return (
                  <motion.div
                    key={idx}
                    {...subItemAttr(["templates", idx])}
                    whileHover={{ y: -2 }}
                    transition={SPRING_LIFT}
                    className="rounded-2xl bg-slate-50/90 hover:bg-white border border-slate-200/90 hover:border-[#115EFF]/40 p-4 sm:p-5 shadow-2xs hover:shadow-md transition-colors flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-9 h-9 rounded-lg bg-[#115EFF]/10 text-[#115EFF] flex items-center justify-center">
                          <Icon className="w-4.5 h-4.5" />
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-mono font-bold text-slate-700">
                          {tpl.badgeLabel || tpl.format}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                          {tpl.name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 leading-snug">
                          {tpl.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="px-2 py-0.5 rounded bg-slate-200/70 text-[10.5px] font-mono font-semibold text-slate-700">
                          US Letter 2-Col
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#115EFF]/10 text-[10.5px] font-mono font-semibold text-[#115EFF]">
                          4–6 Pages
                        </span>
                      </div>
                    </div>

                    <a
                      href={url}
                      download={tpl.fileName || true}
                      className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#115EFF] hover:bg-[#0B4BE0] text-white text-xs font-bold shadow-xs shadow-[#115EFF]/20 transition-colors w-full"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{tpl.buttonLabel || downloadButtonLabel}</span>
                    </a>
                  </motion.div>
                );
              })}
            </div>

            {/* Compact 3-Column Page Budget & Category Rules Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {safeGuidelines.slice(0, 3).map((g, gIdx) => (
                <div
                  key={gIdx}
                  {...subItemAttr(["guidelines", gIdx])}
                  className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2.5 space-y-0.5"
                >
                  <div className="text-[11px] font-semibold text-slate-500 truncate">
                    {g.label}
                  </div>
                  <div className="text-xs font-extrabold font-mono text-[#115EFF] tracking-tight">
                    {g.limit}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right 5 Cols: Interactive Tactile Pre-Submission PDF Checklist */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-2xs flex flex-col justify-between gap-3.5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#115EFF]">
                  {checklistHeading}
                </span>
                <div className="flex items-center gap-2">
                  <span
                    className={
                      allChecked
                        ? "px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-mono font-bold"
                        : "px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-mono font-semibold"
                    }
                  >
                    {checkedCount}/{safeChecklist.length} Ready
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleAll}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#115EFF] hover:text-[#0B4BE0] cursor-pointer transition-colors"
                  >
                    {allChecked ? (
                      <>
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </>
                    ) : (
                      <>
                        <CheckCheck className="w-3 h-3" />
                        <span>Check all</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <ul className="space-y-1.5">
                {safeChecklist.map((item, idx) => {
                  const isChecked = checkedIndices.includes(idx);
                  return (
                    <li
                      key={idx}
                      {...subItemAttr(["checklistItems", idx])}
                    >
                      <button
                        type="button"
                        onClick={() => toggleIndex(idx)}
                        aria-pressed={isChecked}
                        className={
                          isChecked
                            ? "w-full flex items-start gap-2.5 rounded-lg bg-[#115EFF]/[0.06] border border-[#115EFF]/25 px-2.5 py-2 text-left text-xs text-slate-900 font-medium transition-colors cursor-pointer group"
                            : "w-full flex items-start gap-2.5 rounded-lg bg-slate-50/70 hover:bg-slate-100/80 border border-slate-200/70 px-2.5 py-2 text-left text-xs text-slate-700 transition-colors cursor-pointer group"
                        }
                      >
                        <span
                          className={
                            isChecked
                              ? "w-4 h-4 rounded bg-[#115EFF] border border-[#115EFF] text-white flex items-center justify-center mt-0.5 shrink-0 transition-colors"
                              : "w-4 h-4 rounded bg-white border border-slate-300 group-hover:border-[#115EFF] text-transparent flex items-center justify-center mt-0.5 shrink-0 transition-colors"
                          }
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                        <span className="leading-snug">{item.text}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {showComplianceNotice && (
              <div className="pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 leading-snug">
                IEEE PDF eXpress validation and Electronic Copyright transfer
                apply only after May 30 acceptance for final July 15 upload.
              </div>
            )}
          </div>
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default PaperTemplates;
