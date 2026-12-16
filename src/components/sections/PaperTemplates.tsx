"use client";

import React, { useState } from "react";
import {
  FileText,
  FileArchive,
  Download,
  Check,
  FileCode,
  AlertCircle,
  ExternalLink,
  Copy,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { buildDownloadUrl, isArchiveFile } from "@/lib/media-types";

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
    name: "IEEE LaTeX Template Package",
    format: "LaTeX ZIP",
    description:
      "Complete IEEEtran class package including sample .tex, IEEEtran.cls, bibliography style, and build script for conference proceedings.",
    fileSize: "1.2 MB",
    downloadUrl: "",
    fileName: "ieee-smc-2027-latex-template.zip",
    instructions:
      "Compile using pdflatex or xelatex. Ensure all fonts are embedded and margins match standard US Letter format.",
  },
  {
    name: "IEEE Microsoft Word Template",
    format: "MS Word DOCX",
    description:
      "Pre-styled Microsoft Word template with built-in styles for title, author affiliations, abstract, headings, and equations.",
    fileSize: "480 KB",
    downloadUrl: "",
    fileName: "ieee-smc-2027-word-template.docx",
    instructions:
      "Replace the sample text directly. Do not modify page margins, font sizes, or column widths.",
  },
];

export const PAPER_GUIDELINES = [
  {
    label: "Regular & Special Session Papers",
    limit: "Up to 6 pages",
    detail:
      "Up to 2 additional overlength pages allowed at $100 per page upon acceptance.",
  },
  {
    label: "Work-in-Progress & Industry Papers",
    limit: "Up to 4 pages",
    detail: "Total length including all figures, tables, and references.",
  },
  {
    label: "Workshop Technical Papers",
    limit: "Up to 6 pages",
    detail: "Undergoes same rigorous peer-review standard as regular papers.",
  },
  {
    label: "Call for Two-Page Abstracts",
    limit: "Strictly 2 pages",
    detail:
      "Poster and rapid presentation format for cutting-edge emerging ideas.",
  },
];

export const DEFAULT_PRE_SUBMISSION_CHECKLIST = [
  { text: 'Document is strictly formatted in US Letter size 8.5" x 11".' },
  {
    text: "All author affiliations, names, and emails are correctly positioned.",
  },
  {
    text: "Abstract does not exceed 250 words and provides a self-contained summary.",
  },
  {
    text: "All figures, graphs, and schematics have a minimum resolution of 300 DPI.",
  },
  {
    text: "No page numbers, headers, or footers appear in the draft manuscript.",
  },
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
  showCopyLink?: boolean;
  copyLinkLabel?: string;
  copiedLinkLabel?: string;
  emptyTemplatesText?: string;
  emptyGuidelinesText?: string;
  showComplianceNotice?: boolean;
  complianceTitle?: string;
  complianceMessage?: string;
  guidelinesHeading?: string;
  checklistHeading?: string;
  checklistItems?: Array<{ text: string }>;
  showAuthorCenter?: boolean;
  authorCenterLabel?: string;
  authorCenterUrl?: string;
}

export function PaperTemplates({
  templates = PAPER_TEMPLATE_ITEMS,
  guidelines = PAPER_GUIDELINES,
  title = "Author Submission Templates & Formatting",
  subtitle = "Official IEEE manuscript specifications in LaTeX and Microsoft Word formats",
  templatesHeading = "Official Conference Templates",
  officialBadgeLabel = "Official IEEE",
  usageNoteLabel = "Specification Note",
  downloadButtonLabel = "Download Template",
  unavailableButtonLabel = "File Pending Upload",
  showCopyLink = true,
  copyLinkLabel = "Copy Link",
  copiedLinkLabel = "Copied",
  emptyTemplatesText = "No templates added yet.",
  emptyGuidelinesText = "No page limits added yet.",
  showComplianceNotice = true,
  complianceTitle = "IEEE PDF eXpress Compliance",
  complianceMessage = "All final camera-ready papers must be validated through IEEE PDF eXpress before final submission to ensure compatibility with the IEEE Xplore Digital Library. Detailed PDF eXpress conference credentials will be provided upon paper acceptance.",
  guidelinesHeading = "Page Length & Type Limits",
  checklistHeading = "Pre-Submission Checklist",
  checklistItems = DEFAULT_PRE_SUBMISSION_CHECKLIST,
  showAuthorCenter = true,
  authorCenterLabel = "Visit IEEE Official Author Center",
  authorCenterUrl = "https://www.ieee.org/conferences/publishing/templates.html",
}: PaperTemplatesProps) {
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const safeTemplates = Array.isArray(templates) ? templates : [];
  const safeGuidelines = Array.isArray(guidelines) ? guidelines : [];
  const safeChecklist = Array.isArray(checklistItems) ? checklistItems : [];

  const handleCopyLink = (name: string, url: string) => {
    if (!url) return;
    const absoluteUrl =
      typeof window !== "undefined" && url.startsWith("/")
        ? `${window.location.origin}${url}`
        : url;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(absoluteUrl);
    }
    setCopiedLink(name);
    setTimeout(() => setCopiedLink(null), 2000);
  };

  return (
    <SectionContainer id="templates" fullWidthBg="bg-[#F8FAFC]">
      <div className="px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
        {/* Swiss Editorial Header */}
        <div className="space-y-2.5 max-w-2xl pb-8 sm:pb-10">
          <div className="w-8 h-[2px] bg-[#115eff]" />
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#115eff]">
            Manuscript Specifications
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left 7 Cols: Official LaTeX & Word Packages */}
          <div className="lg:col-span-7 space-y-5">
            {templatesHeading && (
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
                {templatesHeading}
              </h3>
            )}

            {safeTemplates.length === 0 ? (
              <div className="rounded-[4px] border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                {emptyTemplatesText}
              </div>
            ) : (
              <div className="space-y-4">
                {safeTemplates.map((tpl, idx) => {
                  const isZip =
                    isArchiveFile(tpl.downloadUrl || tpl.fileName || "") ||
                    (tpl.format || "").toLowerCase().includes("zip");
                  const isLatex = (tpl.format || "")
                    .toLowerCase()
                    .includes("latex");
                  const Icon = isZip
                    ? FileArchive
                    : isLatex
                      ? FileCode
                      : FileText;
                  const downloadHref = buildDownloadUrl(
                    tpl.downloadUrl,
                    tpl.fileName
                  );
                  const hasFile = Boolean(downloadHref);
                  const isInternalDownload = downloadHref.startsWith("/");
                  const itemBadge = tpl.badgeLabel?.trim() || officialBadgeLabel;
                  const itemButtonLabel =
                    tpl.buttonLabel?.trim() || downloadButtonLabel;

                  return (
                    <div
                      key={`${tpl.name}-${idx}`}
                      {...subItemAttr(["templates", idx])}
                      className="p-6 sm:p-7 bg-white border border-slate-200/90 hover:border-[#115eff] rounded-[4px] transition-colors group"
                    >
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex items-center gap-3.5">
                          <div className="w-10 h-10 bg-[#F4F7FB] border border-slate-200/90 text-[#115eff] rounded-[4px] flex items-center justify-center shrink-0 group-hover:bg-[#115eff] group-hover:text-white group-hover:border-[#115eff] transition-colors">
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-base sm:text-lg font-bold text-[#003359] tracking-tight">
                              {tpl.name}
                            </h4>
                            <span className="font-mono tabular-nums text-xs text-slate-500">
                              {tpl.format}
                              {tpl.fileSize ? ` · ${tpl.fileSize}` : ""}
                            </span>
                          </div>
                        </div>

                        {itemBadge && (
                          <span className="px-2 py-0.5 bg-slate-100 border border-slate-200/80 rounded-[3px] font-mono text-[11px] font-semibold text-[#003359] shrink-0">
                            {itemBadge}
                          </span>
                        )}
                      </div>

                      {tpl.description && (
                        <p className="text-sm text-slate-600 leading-relaxed mb-4">
                          {tpl.description}
                        </p>
                      )}

                      {tpl.instructions && (
                        <div className="p-3.5 bg-[#F8FAFC] border-l-2 border-[#115eff] text-xs sm:text-[13px] text-slate-600 mb-5 leading-relaxed">
                          {usageNoteLabel && (
                            <strong className="text-[#003359] font-semibold">
                              {usageNoteLabel}:{" "}
                            </strong>
                          )}
                          {tpl.instructions}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2.5">
                        {hasFile ? (
                          <a
                            href={downloadHref}
                            download={tpl.fileName || true}
                            target={isInternalDownload ? undefined : "_blank"}
                            rel={
                              isInternalDownload
                                ? undefined
                                : "noopener noreferrer"
                            }
                            className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 bg-[#115eff] hover:bg-[#0b4be0] text-white font-semibold text-sm rounded-[4px] transition-colors"
                          >
                            <Download className="w-4 h-4" />
                            <span>{itemButtonLabel}</span>
                          </a>
                        ) : (
                          <span
                            aria-disabled="true"
                            className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 bg-slate-100 border border-slate-200/90 text-slate-500 font-medium text-sm rounded-[4px] cursor-not-allowed"
                          >
                            <Download className="w-4 h-4" />
                            <span>{unavailableButtonLabel}</span>
                          </span>
                        )}

                        {showCopyLink && hasFile && (
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyLink(tpl.name, downloadHref)
                            }
                            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 bg-white hover:bg-[#115eff] text-[#003359] hover:text-white border border-slate-300 hover:border-[#115eff] font-semibold text-sm rounded-[4px] transition-colors cursor-pointer"
                          >
                            {copiedLink === tpl.name ? (
                              <>
                                <Check className="w-4 h-4 text-emerald-600" />
                                <span className="text-emerald-700">
                                  {copiedLinkLabel}
                                </span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4" />
                                <span>{copyLinkLabel}</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {showComplianceNotice && complianceMessage && (
              <div className="p-4.5 bg-white border border-slate-200/90 border-l-[3px] border-l-amber-500 rounded-[4px] flex items-start gap-3 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                <AlertCircle className="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  {complianceTitle && (
                    <strong className="font-bold text-[#003359]">
                      {complianceTitle}:{" "}
                    </strong>
                  )}
                  {complianceMessage}
                </div>
              </div>
            )}
          </div>

          {/* Right 5 Cols: Page Length Ledger & Pre-Submission Checklist */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-slate-200/90 rounded-[4px] overflow-hidden">
              <div className="px-5 py-3.5 bg-slate-50/90 border-b border-slate-200/90">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#003359]">
                  {guidelinesHeading}
                </h3>
              </div>

              {safeGuidelines.length === 0 ? (
                <p className="p-5 text-sm text-slate-500">
                  {emptyGuidelinesText}
                </p>
              ) : (
                <div className="divide-y divide-slate-200/85">
                  {safeGuidelines.map((g, idx) => (
                    <div
                      key={`${g.label}-${idx}`}
                      {...subItemAttr(["guidelines", idx])}
                      className="px-5 py-4"
                    >
                      <div className="flex items-baseline justify-between gap-3 mb-1">
                        <span className="font-semibold text-[#003359] text-sm">
                          {g.label}
                        </span>
                        <span className="font-mono tabular-nums px-2 py-0.5 bg-blue-50 text-[#115eff] font-semibold text-xs rounded-[3px] border border-blue-100 shrink-0">
                          {g.limit}
                        </span>
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed">
                        {g.detail}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-5 sm:p-6 bg-white border border-slate-200/90 rounded-[4px] space-y-4">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#003359] border-b border-slate-200/85 pb-3">
                {checklistHeading}
              </h3>

              <ul className="space-y-2.5 text-xs sm:text-[13.5px] text-slate-700">
                {safeChecklist.map((item, idx) => (
                  <li
                    key={idx}
                    {...subItemAttr(["checklistItems", idx])}
                    className="flex items-start gap-2.5 leading-relaxed"
                  >
                    <Check className="w-4 h-4 text-[#115eff] shrink-0 mt-0.5" />
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>

              {showAuthorCenter && authorCenterLabel && authorCenterUrl && (
                <div className="pt-3 border-t border-slate-200/85">
                  <a
                    href={authorCenterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#115eff] hover:underline"
                  >
                    <span>{authorCenterLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}
