"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import {
  FileText,
  FileArchive,
  Download,
  Check,
  Copy,
  ExternalLink,
  CheckCheck,
  RotateCcw,
  Terminal,
  ShieldCheck,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { buildDownloadUrl } from "@/lib/media-types";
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
    downloadUrl: "",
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
    downloadUrl: "",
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
  emptyGuidelinesText?: string;
  title?: string;
  subtitle?: string;
  templatesHeading?: string;
  emptyTemplatesText?: string;
  officialBadgeLabel?: string;
  usageNoteLabel?: string;
  downloadButtonLabel?: string;
  unavailableButtonLabel?: string;
  showCopyLink?: boolean;
  copyLinkLabel?: string;
  copiedLinkLabel?: string;
  showOverleaf?: boolean;
  overleafTitle?: string;
  overleafDescription?: string;
  overleafButtonLabel?: string;
  overleafUrl?: string;
  checklistHeading?: string;
  checklistItems?: Array<{ text: string }>;
  complianceTitle?: string;
  complianceMessage?: string;
  showComplianceNotice?: boolean;
  showAuthorCenter?: boolean;
  authorCenterLabel?: string;
  authorCenterUrl?: string;
}

export function PaperTemplates({
  templates,
  guidelines,
  guidelinesHeading = "Page Length & Type Limits",
  emptyGuidelinesText = "No page limits added yet.",
  title = "IEEE Manuscript Templates & Pre-Flight Check",
  subtitle = "Download official LaTeX or Word starter kits, compile on Overleaf, and verify compliance before Papercept upload.",
  templatesHeading,
  emptyTemplatesText = "No templates added yet.",
  officialBadgeLabel = "Official IEEE",
  usageNoteLabel = "Usage Note",
  downloadButtonLabel = "Download Template",
  unavailableButtonLabel = "File Pending Upload",
  showCopyLink = true,
  copyLinkLabel = "Copy Link",
  copiedLinkLabel = "Copied",
  showOverleaf = true,
  overleafTitle = "Overleaf Quick Setup",
  overleafDescription = "Download the LaTeX .zip above, choose New Project → Upload Project in Overleaf, and compile with pdfLaTeX.",
  overleafButtonLabel = "Overleaf Gallery",
  overleafUrl = "https://www.overleaf.com/gallery/tagged/ieee-official",
  checklistHeading = "Pre-Flight Compliance Checklist",
  checklistItems,
  complianceTitle = "IEEE PDF eXpress Readiness",
  complianceMessage = "IEEE PDF eXpress validation and Electronic Copyright transfer open after May 30 acceptance for final July 15 camera-ready upload.",
  showComplianceNotice = true,
  showAuthorCenter = true,
  authorCenterLabel = "IEEE Template Center",
  authorCenterUrl = "https://www.ieee.org/conferences/publishing/templates.html",
}: PaperTemplatesProps) {
  const safeTemplates = Array.isArray(templates)
    ? templates
    : PAPER_TEMPLATE_ITEMS;
  const safeGuidelines = Array.isArray(guidelines)
    ? guidelines
    : PAPER_GUIDELINES;
  const safeChecklist = Array.isArray(checklistItems)
    ? checklistItems
    : DEFAULT_PRE_SUBMISSION_CHECKLIST;

  const [checkedIndices, setCheckedIndices] = useState<number[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const toggleIndex = (idx: number) => {
    setCheckedIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleCopyUrl = (idx: number, rawUrl: string) => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      const fullUrl = rawUrl.startsWith("http")
        ? rawUrl
        : `${window.location.origin}${rawUrl}`;
      navigator.clipboard.writeText(fullUrl).catch(() => {});
    }
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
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
    <SectionContainer id="templates" fullWidthBg="bg-[#F8FAFC]">
      <ViewportReveal className="py-6 sm:py-9 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="space-y-1 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-[#023051]/20 text-[#023051] text-[11px] font-bold uppercase tracking-wider">
              {officialBadgeLabel || "IEEEtran Two-Column Standard"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#023051]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {showAuthorCenter && authorCenterUrl && (
            <a
              href={authorCenterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white hover:bg-[#E8EFF5] border border-slate-200 hover:border-[#023051]/40 text-[#023051] text-xs font-semibold shadow-2xs transition-colors self-start md:self-auto shrink-0"
            >
              <span>{authorCenterLabel}</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#023051]" />
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left 7 Cols: Crisp White LaTeX & Word Cards + Overleaf Instructions + Page Specs */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-3.5">
            <div className="space-y-2.5">
              {templatesHeading && (
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#023051]">
                  {templatesHeading}
                </h3>
              )}

              {safeTemplates.length === 0 ? (
                <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500">
                  {emptyTemplatesText}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {safeTemplates.map((tpl, idx) => {
                    const rawUrl = (tpl.downloadUrl || "").trim();
                    const resolvedHref = rawUrl
                      ? buildDownloadUrl(rawUrl, tpl.fileName)
                      : "";
                    const isZip =
                      rawUrl.toLowerCase().endsWith(".zip") ||
                      (tpl.format || "").toLowerCase().includes("zip") ||
                      (tpl.name || "").toLowerCase().includes("latex");
                    const Icon = isZip ? FileArchive : FileText;

                    return (
                      <motion.div
                        key={idx}
                        {...subItemAttr(["templates", idx])}
                        whileHover={{ y: -2 }}
                        transition={SPRING_LIFT}
                        className="rounded-2xl bg-white border border-slate-200/90 hover:border-[#023051] p-4 sm:p-5 shadow-2xs hover:shadow-md hover:shadow-[#023051]/10 transition-all flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="w-9 h-9 rounded-xl bg-[#023051] text-white shadow-2xs flex items-center justify-center">
                              <Icon className="w-4.5 h-4.5" />
                            </div>
                            <span className="px-2.5 py-0.5 rounded-lg bg-[#F8FAFC] border border-[#023051]/20 text-[11px] font-bold text-[#023051]">
                              {tpl.badgeLabel || tpl.format || officialBadgeLabel}
                            </span>
                          </div>

                          <div>
                            <h3 className="text-base sm:text-lg font-extrabold text-[#023051] leading-snug">
                              {tpl.name}
                            </h3>
                            <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                              {tpl.description}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            {tpl.fileSize && (
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-xs font-semibold text-[#023051]">
                                {tpl.fileSize}
                              </span>
                            )}
                            {tpl.format && (
                              <span className="px-2 py-0.5 rounded-md bg-[#E8EFF5] text-xs font-semibold text-[#023051]">
                                {tpl.format}
                              </span>
                            )}
                          </div>

                          {tpl.instructions && (
                            <div className="rounded-xl bg-[#F8FAFC] border border-[#023051]/15 px-3 py-2 text-xs sm:text-[13px] text-slate-600 leading-snug">
                              {usageNoteLabel && (
                                <strong className="font-bold text-[#023051] mr-1">
                                  {usageNoteLabel}:
                                </strong>
                              )}
                              <span>{tpl.instructions}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          {resolvedHref ? (
                            <>
                              <a
                                href={resolvedHref}
                                download={tpl.fileName || true}
                                className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white text-xs font-bold shadow-xs shadow-[#023051]/25 transition-colors flex-1"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>
                                  {tpl.buttonLabel || downloadButtonLabel}
                                </span>
                              </a>
                              {showCopyLink && (
                                <button
                                  type="button"
                                  onClick={() => handleCopyUrl(idx, resolvedHref)}
                                  className="inline-flex items-center justify-center gap-1 h-9 px-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#E8EFF5] border border-[#023051]/20 text-[#023051] text-[11px] font-bold transition-colors cursor-pointer shrink-0"
                                >
                                  {copiedIdx === idx ? (
                                    <>
                                      <Check className="w-3 h-3" />
                                      <span>{copiedLinkLabel}</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3" />
                                      <span>{copyLinkLabel}</span>
                                    </>
                                  )}
                                </button>
                              )}
                            </>
                          ) : (
                            <span className="inline-flex items-center justify-center h-9 px-4 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 text-xs font-semibold w-full">
                              {unavailableButtonLabel}
                            </span>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Overleaf Cloud Compilation Quick-Start Strip */}
            {showOverleaf && (
              <div className="rounded-2xl bg-white border border-[#023051]/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#023051] text-white flex items-center justify-center shrink-0 shadow-xs shadow-[#023051]/25">
                    <Terminal className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm sm:text-[15px] font-extrabold text-[#023051]">
                        {overleafTitle}
                      </h4>
                      <code className="px-1.5 py-0.5 rounded bg-[#F8FAFC] border border-[#023051]/15 text-xs text-[#023051]">
                        \documentclass[conference]&#123;IEEEtran&#125;
                      </code>
                    </div>
                    <p className="text-[13.5px] text-slate-600 leading-snug">
                      {overleafDescription}
                    </p>
                  </div>
                </div>

                {overleafUrl && (
                  <a
                    href={overleafUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg bg-[#E8EFF5] hover:bg-[#023051] text-[#023051] hover:text-white text-xs font-bold transition-colors shrink-0 self-start sm:self-center"
                  >
                    <span>{overleafButtonLabel}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}

            {/* Page Budget & Category Rules Strip */}
            <div className="space-y-2">
              {guidelinesHeading && (
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#023051]">
                  {guidelinesHeading}
                </h4>
              )}
              {safeGuidelines.length === 0 ? (
                <div className="rounded-xl bg-white border border-dashed border-slate-300 p-3 text-center text-xs text-slate-500">
                  {emptyGuidelinesText}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {safeGuidelines.map((g, gIdx) => (
                    <div
                      key={gIdx}
                      {...subItemAttr(["guidelines", gIdx])}
                      className="rounded-xl bg-white border border-slate-200/80 px-3.5 py-2.5 space-y-1 shadow-2xs"
                    >
                      <div className="text-xs font-bold text-[#023051]">
                        {g.label}
                      </div>
                      <div className="text-sm font-extrabold text-[#023051] tracking-tight">
                        {g.limit}
                      </div>
                      {g.detail && (
                        <div className="text-xs text-slate-500 leading-snug">
                          {g.detail}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right 5 Cols: Interactive Pre-Flight Compliance Checklist with #023051 Progress Counter */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-2xs flex flex-col justify-between gap-3.5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#023051]">
                  {checklistHeading}
                </span>
                <div className="flex items-center gap-2">
                  <span
                    className={
                      allChecked
                        ? "px-2.5 py-0.5 rounded-full bg-[#023051] text-white text-[11px] font-bold tabular-nums shadow-2xs"
                        : "px-2.5 py-0.5 rounded-full bg-[#E8EFF5] border border-[#023051]/20 text-[#023051] text-[11px] font-bold tabular-nums"
                    }
                  >
                    {checkedCount}/{totalCount} Ready
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleAll}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#023051] hover:text-[#03406B] cursor-pointer transition-colors"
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
              <div className="h-1.5 w-full rounded-full bg-[#E8EFF5] overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="h-full rounded-full bg-[#023051]"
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
                            ? "w-full flex items-start gap-2.5 rounded-xl bg-[#E8EFF5]/70 border border-[#023051]/35 px-3 py-2.5 text-left text-[13.5px] text-[#023051] font-semibold transition-colors cursor-pointer group"
                            : "w-full flex items-start gap-2.5 rounded-xl bg-[#F8FAFC]/70 hover:bg-[#E8EFF5]/50 border border-slate-200/80 hover:border-[#023051]/30 px-3 py-2.5 text-left text-[13.5px] text-[#023051]/85 transition-colors cursor-pointer group"
                        }
                      >
                        <span
                          className={
                            isChecked
                              ? "w-4 h-4 rounded bg-[#023051] border border-[#023051] text-white flex items-center justify-center mt-0.5 shrink-0 transition-colors"
                              : "w-4 h-4 rounded bg-white border border-slate-300 group-hover:border-[#023051] text-transparent flex items-center justify-center mt-0.5 shrink-0 transition-colors"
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
              <div className="rounded-xl bg-[#F8FAFC] border border-[#023051]/15 px-3 py-2.5 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#023051] shrink-0 mt-0.5" />
                <div className="text-xs sm:text-[13px] text-slate-600 leading-snug">
                  <strong className="text-[#023051] font-bold">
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
