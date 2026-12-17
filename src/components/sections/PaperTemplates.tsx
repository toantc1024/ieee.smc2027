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
    <SectionContainer id="templates" fullWidthBg="bg-[#F4F8FD]">
      <div className="py-7 sm:py-9">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-5">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] leading-tight text-[#004B87]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {showAuthorCenter && authorCenterLabel && authorCenterUrl && (
            <a
              href={authorCenterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-md bg-[#00629B] hover:bg-[#004F7C] text-white text-xs font-semibold transition-colors shrink-0 self-start md:self-auto"
            >
              <span>{authorCenterLabel}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Left 7 Cols: Official LaTeX & Word Packages */}
          <div className="lg:col-span-7 space-y-3.5">
            {templatesHeading && (
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#00629B]">
                {templatesHeading}
              </h3>
            )}

            {safeTemplates.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#BFD5EA] bg-white p-6 text-center text-sm text-[#52739C]">
                {emptyTemplatesText}
              </div>
            ) : (
              <div className="space-y-3.5">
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
                      className="p-4 sm:p-5 bg-white border border-[#D4E4F2] hover:border-[#00629B] rounded-lg transition-colors group"
                    >
                      <div className="flex items-start justify-between gap-3 mb-2.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA] rounded-md flex items-center justify-center shrink-0 group-hover:bg-[#00629B] group-hover:text-white transition-colors">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-sm sm:text-base font-bold text-[#004B87] tracking-tight">
                              {tpl.name}
                            </h4>
                            <span className="tabular-nums text-xs text-[#52739C]">
                              {tpl.format}
                              {tpl.fileSize ? ` · ${tpl.fileSize}` : ""}
                            </span>
                          </div>
                        </div>

                        {itemBadge && (
                          <span className="px-2 py-0.5 bg-[#EBF4FB] border border-[#BFD5EA] rounded text-[10.5px] font-bold text-[#00629B] shrink-0">
                            {itemBadge}
                          </span>
                        )}
                      </div>

                      {tpl.description && (
                        <p className="text-xs sm:text-sm text-[#2A4D77] leading-relaxed mb-3">
                          {tpl.description}
                        </p>
                      )}

                      {tpl.instructions && (
                        <div className="p-2.5 bg-[#F4F8FD] border-l-2 border-[#00629B] text-xs text-[#3B5F8A] mb-3.5 leading-relaxed">
                          {usageNoteLabel && (
                            <strong className="text-[#004B87] font-semibold">
                              {usageNoteLabel}:{" "}
                            </strong>
                          )}
                          {tpl.instructions}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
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
                            className="inline-flex items-center gap-1.5 h-8.5 px-4 bg-[#00629B] hover:bg-[#004F7C] text-white font-semibold text-xs sm:text-sm rounded-md transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>{itemButtonLabel}</span>
                          </a>
                        ) : (
                          <>
                            <span
                              aria-disabled="true"
                              className="inline-flex items-center gap-1.5 h-8.5 px-3.5 bg-[#EEF5FC] border border-[#D4E4F2] text-[#52739C] font-medium text-xs rounded-md"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>{unavailableButtonLabel}</span>
                            </span>
                            {showAuthorCenter && authorCenterUrl && (
                              <a
                                href={authorCenterUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 h-8.5 px-3.5 bg-white hover:bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA] hover:border-[#00629B] font-semibold text-xs rounded-md transition-colors"
                              >
                                <span>IEEE Template Portal</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </>
                        )}

                        {showCopyLink && hasFile && (
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyLink(tpl.name, downloadHref)
                            }
                            className="inline-flex items-center gap-1.5 h-8.5 px-3.5 bg-white hover:bg-[#00629B] text-[#004B87] hover:text-white border border-[#BFD5EA] hover:border-[#00629B] font-semibold text-xs sm:text-sm rounded-md transition-colors cursor-pointer"
                          >
                            {copiedLink === tpl.name ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>{copiedLinkLabel}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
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
              <div className="p-3.5 bg-white border border-[#D4E4F2] border-l-[3px] border-l-[#00629B] rounded-md flex items-start gap-2.5 text-xs text-[#2A4D77] leading-relaxed">
                <AlertCircle className="w-4 h-4 text-[#00629B] shrink-0 mt-0.5" />
                <div>
                  {complianceTitle && (
                    <strong className="font-bold text-[#004B87]">
                      {complianceTitle}:{" "}
                    </strong>
                  )}
                  {complianceMessage}
                </div>
              </div>
            )}
          </div>

          {/* Right 5 Cols: Page Length Ledger & Pre-Submission Checklist */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-[#D4E4F2] rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 bg-[#EBF4FB] border-b border-[#D4E4F2]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#004B87]">
                  {guidelinesHeading}
                </h3>
              </div>

              {safeGuidelines.length === 0 ? (
                <p className="p-4 text-sm text-[#52739C]">
                  {emptyGuidelinesText}
                </p>
              ) : (
                <div className="divide-y divide-[#E6F0FA]">
                  {safeGuidelines.map((g, idx) => (
                    <div
                      key={`${g.label}-${idx}`}
                      {...subItemAttr(["guidelines", idx])}
                      className="px-4 py-3"
                    >
                      <div className="flex items-baseline justify-between gap-2 mb-0.5">
                        <span className="font-semibold text-[#004B87] text-xs sm:text-sm">
                          {g.label}
                        </span>
                        <span className="tabular-nums px-2 py-0.5 bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA] font-bold text-[11px] rounded shrink-0">
                          {g.limit}
                        </span>
                      </div>
                      <p className="text-xs text-[#52739C] leading-relaxed">
                        {g.detail}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 bg-white border border-[#D4E4F2] rounded-lg space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#004B87] border-b border-[#E6F0FA] pb-2">
                {checklistHeading}
              </h3>

              <ul className="space-y-2 text-xs text-[#2A4D77]">
                {safeChecklist.map((item, idx) => (
                  <li
                    key={idx}
                    {...subItemAttr(["checklistItems", idx])}
                    className="flex items-start gap-2 leading-relaxed"
                  >
                    <Check className="w-3.5 h-3.5 text-[#00629B] shrink-0 mt-0.5" />
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>

              {showAuthorCenter && authorCenterLabel && authorCenterUrl && (
                <div className="pt-2.5 border-t border-[#E6F0FA]">
                  <a
                    href={authorCenterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00629B] hover:underline"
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
