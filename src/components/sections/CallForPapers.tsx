"use client";

import React from "react";
import Image from "next/image";
import {
  FileDown,
  Check,
  ExternalLink,
  Clock,
  Database,
  ShieldCheck,
  FileText,
  Layers,
  BookOpen,
  CalendarPlus,
  ArrowUpRight,
} from "lucide-react";
import { CONFERENCE_INFO } from "@/data/conference";
import { SectionContainer } from "@/components/layout/SectionContainer";
import {
  DEFAULT_CFP_POLICIES,
  type CfpPolicyCardItem,
} from "@/components/sections/CfpPoliciesBlock";
import {
  DEFAULT_SUBMISSION_CATEGORIES,
  type SubmissionCategoryItem,
} from "@/components/sections/SubmissionCategoriesBlock";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { downloadIcsFile } from "@/lib/calendar-export";

export interface CallForPapersProps {
  title?: string;
  subtitle?: string;
  introText?: string;
  downloadButtonLabel?: string;
  cfpPdfUrl?: string;
  submissionUrl?: string;
  submissionDeadline?: string;
  showPolicyCards?: boolean;
  policyCards?: CfpPolicyCardItem[];
  showTrackCards?: boolean;
  trackCards?: SubmissionCategoryItem[];
  showBrochureBanner?: boolean;
  brochureBanner?: {
    title?: string;
    description?: string;
    previewButtonLabel?: string;
    hidePreviewButtonLabel?: string;
    openButtonLabel?: string;
  };
}

function isDefault3dAsset(src?: string): boolean {
  return Boolean(src && src.startsWith("/assets/3d/"));
}

export function CallForPapers({
  title = "Call for Papers & Submission Guidelines",
  subtitle = "Submission Categories & Technical Scope • IEEE SMC 2027",
  introText = "The 2027 IEEE International Conference on Systems, Man, and Cybernetics invites original research papers, special session papers, workshop proposals, and tutorial presentations across systems science and engineering, human-machine systems, and cybernetics.",
  downloadButtonLabel = "Download CFP PDF",
  cfpPdfUrl = CONFERENCE_INFO.cfpPdfUrl,
  submissionDeadline = "April 08, 2027",
  submissionUrl = CONFERENCE_INFO.submissionPortal,
  showPolicyCards = true,
  policyCards,
  showTrackCards = true,
  trackCards,
  showBrochureBanner = true,
  brochureBanner,
}: CallForPapersProps) {
  const [showPdfViewer, setShowPdfViewer] = React.useState(false);
  const resolvedPdfUrl = (cfpPdfUrl ?? "").trim();

  const resolvedPolicies: CfpPolicyCardItem[] = Array.isArray(policyCards)
    ? policyCards
    : DEFAULT_CFP_POLICIES.map((p, idx) =>
        idx === 0
          ? { ...p, footerText: `Submission Deadline: ${submissionDeadline}` }
          : p
      );

  const resolvedTracks: SubmissionCategoryItem[] = Array.isArray(trackCards)
    ? trackCards
    : DEFAULT_SUBMISSION_CATEGORIES.map((cat, idx) =>
        idx < 2
          ? {
              ...cat,
              deadline: submissionDeadline,
              checklist:
                idx === 0
                  ? cat.checklist.map((item, cIdx) =>
                      cIdx === 1 ? { ...item, url: submissionUrl } : item
                    )
                  : cat.checklist,
            }
          : cat
      );

  const bannerTitle =
    brochureBanner?.title || "Official Call for Papers PDF Document";
  const bannerDesc =
    brochureBanner?.description ||
    "Official 2-page CFP brochure with complete track topics, submission dates, and committee directory.";
  const previewLabel = brochureBanner?.previewButtonLabel || "Preview PDF";
  const hidePreviewLabel =
    brochureBanner?.hidePreviewButtonLabel || "Hide PDF Preview";
  const openPdfLabel = brochureBanner?.openButtonLabel || "Download PDF";

  const categoryFallbackIcons = [FileText, Layers, BookOpen];

  const handleSaveDeadlineIcs = () => {
    downloadIcsFile(
      [
        {
          title: "IEEE SMC 2027 Paper Submission Deadline",
          dateText: submissionDeadline,
          description: `Paper submission deadline for IEEE SMC 2027 via PaperCept (${submissionUrl}).`,
          location: `${CONFERENCE_INFO.venue}, ${CONFERENCE_INFO.address}`,
          url: submissionUrl,
        },
      ],
      "ieee-smc-2027-cfp-deadline.ics"
    );
  };

  return (
    <SectionContainer id="cfp" fullWidthBg="bg-white">
      <div className="py-7 sm:py-9">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#D4E4F2]">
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

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={submissionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#00629B] hover:bg-[#004F7C] text-white font-semibold text-xs sm:text-sm rounded-md transition-colors"
            >
              <span>PaperCept Portal</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            {downloadButtonLabel && resolvedPdfUrl && (
              <a
                href={resolvedPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#F2F7FC] hover:bg-[#E2EFFA] text-[#004B87] border border-[#BFD5EA] hover:border-[#00629B] font-semibold text-xs sm:text-sm rounded-md transition-colors"
              >
                <FileDown className="w-3.5 h-3.5 text-[#00629B]" />
                <span>{downloadButtonLabel}</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleSaveDeadlineIcs}
              className="inline-flex items-center gap-1.5 h-9 px-3 bg-white hover:bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA] hover:border-[#00629B] font-semibold text-xs sm:text-sm rounded-md transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>Deadline .ics</span>
            </button>
          </div>
        </div>

        {introText && (
          <div className="pt-4 max-w-[78ch]">
            <p className="text-sm sm:text-[15px] text-[#2A4D77] leading-relaxed">
              {introText}
            </p>
          </div>
        )}

        {/* 2-Column Compact Policy Cards */}
        {showPolicyCards && resolvedPolicies.length > 0 && (
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
            {resolvedPolicies.map((policy, idx) => {
              const legacy = policy as CfpPolicyCardItem & {
                badge?: string;
                linkLabel?: string;
              };
              const eyebrow = policy.eyebrow || legacy.badge || "";
              const footerText = policy.footerText || legacy.linkLabel || "";
              const FooterIcon =
                policy.footerIcon === "database"
                  ? Database
                  : policy.footerIcon === "shield"
                    ? ShieldCheck
                    : Clock;
              const showCustomImage =
                policy.iconImage && !isDefault3dAsset(policy.iconImage);

              return (
                <div
                  key={idx}
                  {...subItemAttr(["policyCards", idx])}
                  className="p-4 sm:p-5 border border-[#D4E4F2] bg-[#F4F8FD] rounded-lg flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      {showCustomImage ? (
                        <Image
                          src={policy.iconImage!}
                          alt={eyebrow || policy.title}
                          width={24}
                          height={24}
                          unoptimized
                          className="w-6 h-6 object-contain shrink-0"
                        />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-[#00629B] shrink-0" />
                      )}
                      {eyebrow && (
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#00629B]">
                          {eyebrow}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base sm:text-[17px] font-bold text-[#004B87] tracking-tight mb-1.5">
                      {policy.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#2A4D77] leading-relaxed">
                      {policy.description}
                    </p>
                  </div>

                  {footerText && (
                    <div className="mt-4 pt-3 border-t border-[#D4E4F2] flex items-center gap-2 text-xs font-semibold text-[#004B87] tabular-nums">
                      <FooterIcon className="w-3.5 h-3.5 text-[#00629B] shrink-0" />
                      <span>{footerText}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* 3-Column Submission Categories Matrix */}
        {showTrackCards && resolvedTracks.length > 0 && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            {resolvedTracks.map((cat, idx) => {
              const FallbackIcon =
                categoryFallbackIcons[idx % categoryFallbackIcons.length];
              const showCustomImage =
                cat.image && !isDefault3dAsset(cat.image);

              return (
                <div
                  key={idx}
                  {...subItemAttr(["trackCards", idx])}
                  className="p-4 sm:p-5 border border-[#D4E4F2] hover:border-[#00629B] bg-white rounded-lg transition-colors flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3.5">
                      <div className="w-9 h-9 rounded-md bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA] group-hover:bg-[#00629B] group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                        {showCustomImage ? (
                          <Image
                            src={cat.image!}
                            alt={cat.title}
                            width={24}
                            height={24}
                            unoptimized
                            className="w-6 h-6 object-contain"
                          />
                        ) : (
                          <FallbackIcon className="w-4 h-4" />
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1 text-right">
                        {cat.badge && (
                          <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#00629B]">
                            {cat.badge}
                          </span>
                        )}
                        {cat.deadline && (
                          <span className="tabular-nums text-[11px] font-semibold px-2 py-0.5 bg-[#F2F7FC] text-[#004B87] rounded border border-[#D4E4F2]">
                            {cat.deadline}
                          </span>
                        )}
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-[#004B87] tracking-tight">
                      {cat.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#2A4D77] leading-relaxed">
                      {cat.description}
                    </p>
                  </div>

                  {Array.isArray(cat.checklist) && cat.checklist.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-[#E6F0FA] text-xs text-[#2A4D77] space-y-1.5">
                      {cat.checklist.map((item, cIdx) => (
                        <div
                          key={cIdx}
                          {...subItemAttr([
                            "trackCards",
                            idx,
                            "checklist",
                            cIdx,
                          ])}
                          className="flex items-start gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5 text-[#00629B] shrink-0 mt-0.5" />
                          {item.url ? (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#004B87] font-semibold hover:text-[#00629B] underline underline-offset-2"
                            >
                              {item.text}
                            </a>
                          ) : (
                            <span>{item.text}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Official CFP PDF Brochure Bar */}
        {showBrochureBanner && resolvedPdfUrl && (
          <>
            <div className="mt-4 p-4 bg-[#F4F8FD] border border-[#D4E4F2] rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-white border border-[#BFD5EA] flex items-center justify-center text-[#00629B] shrink-0">
                  <FileDown className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-[15px] font-bold text-[#004B87]">
                    {bannerTitle}
                  </h4>
                  <p className="text-xs text-[#3B5F8A] mt-0.5">
                    {bannerDesc}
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
                  <span>{showPdfViewer ? hidePreviewLabel : previewLabel}</span>
                </button>

                <a
                  href={resolvedPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 h-8.5 px-3.5 bg-[#00629B] hover:bg-[#004F7C] text-white font-semibold text-xs sm:text-sm rounded-md transition-colors"
                >
                  <span>{openPdfLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {showPdfViewer && (
              <div className="mt-3 border border-[#D4E4F2] rounded-lg overflow-hidden bg-[#F4F8FD]">
                <div className="px-4 py-2 bg-white border-b border-[#D4E4F2] flex items-center justify-between text-xs font-semibold text-[#004B87]">
                  <span>{bannerTitle}</span>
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
                  title={bannerTitle}
                  className="w-full h-[600px] border-0"
                />
              </div>
            )}
          </>
        )}
      </div>
    </SectionContainer>
  );
}
