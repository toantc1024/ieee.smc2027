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
  Terminal,
  ShieldCheck,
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
    name: "IEEE LaTeX Starter Kit",
    format: ".zip Package",
    description:
      "Official IEEEtran two-column conference LaTeX kit pre-configured for 6-page IEEE SMC 2027 PDF compilation.",
    fileSize: "ZIP Archive",
    downloadUrl: "/templates/IEEE-SMC-2027-LaTeX-Template.zip",
    fileName: "IEEE-SMC-2027-LaTeX-Template.zip",
    badgeLabel: ".zip",
    buttonLabel: "Download LaTeX .zip",
    instructions: "Compile with pdfLaTeX using \\documentclass[conference]{IEEEtran}.",
  },
  {
    name: "IEEE Word Template",
    format: ".docx Document",
    description:
      "Pre-styled two-column Microsoft Word template with official IEEE margins, headings, figures, and bibliography styles.",
    fileSize: "DOCX Document",
    downloadUrl: "/templates/IEEE-SMC-2027-Word-Template.docx",
    fileName: "IEEE-SMC-2027-Word-Template.docx",
    badgeLabel: ".docx",
    buttonLabel: "Download Word .docx",
    instructions: "Export directly to PDF with all fonts embedded.",
  },
];

export const PAPER_GUIDELINES = [
  {
    label: "Regular & Special Session",
    limit: "6 Pages Base • +2 Extra Max",
    detail:
      "6 pages standard in two-column IEEE PDF; up to 2 extra pages permitted with overlength fee.",
  },
  {
    label: "Workshop & Industry Papers",
    limit: "4–6 Pages • 2-Column PDF",
    detail:
      "Peer-reviewed manuscripts formatted in standard IEEE two-column layout.",
  },
  {
    label: "Session & Workshop Proposals",
    limit: "Due Feb 15, 2027",
    detail:
      "Concise proposal detailing session title, organizers, scope, and invited papers.",
  },
];

export const DEFAULT_PRE_SUBMISSION_CHECKLIST = [
  { text: "US Letter or A4 margins matching standard IEEE two-column geometry." },
  { text: "IEEEtran two-column conference class up to 6 pages, plus max 2 paid extra pages." },
  { text: "All Type 1 / TrueType fonts embedded and vector or 300+ DPI figures." },
  { text: "No page numbers, headers, footers, or copyright text in initial review PDF." },
  { text: "Verified for post-acceptance IEEE PDF eXpress camera-ready compatibility." },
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
  title = "IEEE Manuscript Templates & Pre-Flight Check",
  subtitle = "Download official LaTeX or Word starter kits, compile on Overleaf, and verify compliance before Papercept upload.",
  downloadButtonLabel = "Download Template",
  checklistHeading = "Pre-Flight Compliance Checklist",
  checklistItems = DEFAULT_PRE_SUBMISSION_CHECKLIST,
  complianceTitle = "IEEE PDF eXpress Readiness",
  complianceMessage = "IEEE PDF eXpress validation and Electronic Copyright transfer open after May 30 acceptance for final July 15 camera-ready upload.",
  showComplianceNotice = true,
  showAuthorCenter = true,
  authorCenterLabel = "IEEE Template Center",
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
  const totalCount = safeChecklist.length;
  const progressPct =
    totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;
  const allChecked = totalCount > 0 && checkedCount === totalCount;

  const handleToggleAll = () => {
    if (allChecked) {
      setCheckedIndices([]);
    } else {
      setCheckedIndices(safeChecklist.map((_, idx) => idx));
    }
  };

  return (
    <SectionContainer id="templates" fullWidthBg="bg-[#F4F8FF]">
      <ViewportReveal className="py-6 sm:py-9 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="space-y-1 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-[#0066FF]/20 text-[#0066FF] text-[11px] font-bold uppercase tracking-wider">
              IEEEtran Two-Column Standard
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

          {showAuthorCenter && authorCenterUrl && (
            <a
              href={authorCenterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white hover:bg-[#EBF3FF] border border-slate-200 hover:border-[#0066FF]/40 text-slate-800 text-xs font-semibold shadow-2xs transition-colors self-start md:self-auto shrink-0"
            >
              <span>{authorCenterLabel}</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#0066FF]" />
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left 7 Cols: Crisp White LaTeX & Word Cards + Overleaf Instructions + Page Specs */}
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
                    className="rounded-2xl bg-white border border-slate-200/90 hover:border-[#0066FF] p-4 sm:p-5 shadow-2xs hover:shadow-md hover:shadow-[#0066FF]/10 transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-9 h-9 rounded-xl bg-[#EBF3FF] text-[#0066FF] flex items-center justify-center">
                          <Icon className="w-4.5 h-4.5" />
                        </div>
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#F4F8FF] border border-[#0066FF]/20 text-[11px] font-mono font-bold text-[#0066FF]">
                          {tpl.badgeLabel || tpl.format}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                          {tpl.name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                          {tpl.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10.5px] font-mono font-semibold text-slate-700">
                          IEEEtran 2-Col
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#EBF3FF] text-[10.5px] font-mono font-semibold text-[#0066FF]">
                          6 Pages + 2 Max
                        </span>
                      </div>
                    </div>

                    <a
                      href={url}
                      download={tpl.fileName || true}
                      className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-xs shadow-[#0066FF]/25 transition-colors w-full"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{tpl.buttonLabel || downloadButtonLabel}</span>
                    </a>
                  </motion.div>
                );
              })}
            </div>

            {/* Overleaf Cloud Compilation Quick-Start Strip */}
            <div className="rounded-2xl bg-white border border-[#0066FF]/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#0066FF] text-white flex items-center justify-center shrink-0 shadow-xs shadow-[#0066FF]/25">
                  <Terminal className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-xs sm:text-[13.5px] font-extrabold text-slate-900">
                      Overleaf Quick Setup
                    </h4>
                    <code className="px-1.5 py-0.5 rounded bg-[#F4F8FF] border border-[#0066FF]/15 text-[10.5px] font-mono text-[#0066FF]">
                      \documentclass[conference]&#123;IEEEtran&#125;
                    </code>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Download the LaTeX .zip above, choose{" "}
                    <strong className="text-slate-800">New Project → Upload Project</strong>{" "}
                    in Overleaf, and compile with <strong className="text-slate-800">pdfLaTeX</strong>.
                  </p>
                </div>
              </div>

              <a
                href="https://www.overleaf.com/gallery/tagged/ieee-official"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg bg-[#EBF3FF] hover:bg-[#0066FF] text-[#0066FF] hover:text-white text-xs font-bold transition-colors shrink-0 self-start sm:self-center"
              >
                <span>Overleaf Gallery</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Compact 3-Column Page Budget & Category Rules Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {safeGuidelines.slice(0, 3).map((g, gIdx) => (
                <div
                  key={gIdx}
                  {...subItemAttr(["guidelines", gIdx])}
                  className="rounded-xl bg-white border border-slate-200/80 px-3.5 py-2.5 space-y-0.5 shadow-2xs"
                >
                  <div className="text-[11px] font-semibold text-slate-500 truncate">
                    {g.label}
                  </div>
                  <div className="text-xs font-extrabold font-mono text-[#0066FF] tracking-tight">
                    {g.limit}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right 5 Cols: Interactive Pre-Flight Compliance Checklist with #0066FF Progress Counter */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-2xs flex flex-col justify-between gap-3.5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0066FF]">
                  {checklistHeading}
                </span>
                <div className="flex items-center gap-2">
                  <span
                    className={
                      allChecked
                        ? "px-2.5 py-0.5 rounded-full bg-[#0066FF] text-white text-[11px] font-mono font-bold shadow-2xs"
                        : "px-2.5 py-0.5 rounded-full bg-[#EBF3FF] border border-[#0066FF]/20 text-[#0066FF] text-[11px] font-mono font-bold"
                    }
                  >
                    {checkedCount}/{totalCount} Ready
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleAll}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0066FF] hover:text-[#0052CC] cursor-pointer transition-colors"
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

              {/* Active Blue Progress Bar */}
              <div className="h-1.5 w-full rounded-full bg-[#EBF3FF] overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="h-full rounded-full bg-[#0066FF]"
                />
              </div>

              <ul className="space-y-1.5">
                {safeChecklist.map((item, idx) => {
                  const isChecked = checkedIndices.includes(idx);
                  return (
                    <li key={idx} {...subItemAttr(["checklistItems", idx])}>
                      <button
                        type="button"
                        onClick={() => toggleIndex(idx)}
                        aria-pressed={isChecked}
                        className={
                          isChecked
                            ? "w-full flex items-start gap-2.5 rounded-xl bg-[#EBF3FF]/70 border border-[#0066FF]/35 px-3 py-2 text-left text-xs text-slate-900 font-semibold transition-colors cursor-pointer group"
                            : "w-full flex items-start gap-2.5 rounded-xl bg-[#F4F8FF]/70 hover:bg-[#EBF3FF]/50 border border-slate-200/80 hover:border-[#0066FF]/30 px-3 py-2 text-left text-xs text-slate-700 transition-colors cursor-pointer group"
                        }
                      >
                        <span
                          className={
                            isChecked
                              ? "w-4 h-4 rounded bg-[#0066FF] border border-[#0066FF] text-white flex items-center justify-center mt-0.5 shrink-0 transition-colors"
                              : "w-4 h-4 rounded bg-white border border-slate-300 group-hover:border-[#0066FF] text-transparent flex items-center justify-center mt-0.5 shrink-0 transition-colors"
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
              <div className="rounded-xl bg-[#F4F8FF] border border-[#0066FF]/15 px-3 py-2.5 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                <div className="text-[11px] text-slate-600 leading-snug">
                  <strong className="text-slate-900 font-bold">
                    {complianceTitle}:
                  </strong>{" "}
                  {complianceMessage}
                </div>
              </div>
            )}
          </div>
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default PaperTemplates;
