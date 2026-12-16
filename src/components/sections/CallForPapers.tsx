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
  const openPdfLabel = brochureBanner?.openButtonLabel || "Open CFP PDF";

  const categoryFallbackIcons = [FileText, Layers, BookOpen];

  return (
    <SectionContainer id="cfp" fullWidthBg="bg-white">
      <div className="px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
        {/* Swiss Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200/90">
          <div className="space-y-2.5 max-w-2xl">
            <div className="w-8 h-[2px] bg-[#115eff]" />
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#115eff]">
              Call for Papers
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

          {downloadButtonLabel && resolvedPdfUrl && (
            <div className="shrink-0">
              <a
                href={resolvedPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2.5 bg-white hover:bg-[#115eff] text-[#003359] hover:text-white border border-slate-300 hover:border-[#115eff] font-semibold text-sm rounded-[4px] transition-colors"
              >
                <FileDown className="w-4 h-4" />
                <span>{downloadButtonLabel}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-65" />
              </a>
            </div>
          )}
        </div>

        {/* Lead Paragraph */}
        {introText && (
          <div className="pt-7 max-w-[72ch]">
            <p className="text-[15.5px] sm:text-base text-slate-700 leading-[1.75]">
              {introText}
            </p>
          </div>
        )}

        {/* 2-Column Editorial Policy Ledger */}
        {showPolicyCards && resolvedPolicies.length > 0 && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-5">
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
                  className="p-6 sm:p-7 border border-slate-200/90 bg-[#F8FAFC] rounded-[4px] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2.5 mb-3">
                      {showCustomImage ? (
                        <Image
                          src={policy.iconImage!}
                          alt={eyebrow || policy.title}
                          width={28}
                          height={28}
                          unoptimized
                          className="w-7 h-7 object-contain shrink-0"
                        />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-[#115eff] shrink-0" />
                      )}
                      {eyebrow && (
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#115eff]">
                          {eyebrow}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg sm:text-[19px] font-bold text-[#003359] tracking-tight mb-2.5">
                      {policy.title}
                    </h3>
                    <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                      {policy.description}
                    </p>
                  </div>

                  {footerText && (
                    <div className="mt-6 pt-4 border-t border-slate-200/90 flex items-center gap-2 font-mono text-xs font-semibold text-[#003359] tabular-nums">
                      <FooterIcon className="w-4 h-4 text-[#115eff] shrink-0" />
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
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            {resolvedTracks.map((cat, idx) => {
              const FallbackIcon =
                categoryFallbackIcons[idx % categoryFallbackIcons.length];
              const showCustomImage =
                cat.image && !isDefault3dAsset(cat.image);

              return (
                <div
                  key={idx}
                  {...subItemAttr(["trackCards", idx])}
                  className="p-6 sm:p-7 border border-slate-200/90 hover:border-[#115eff] bg-white rounded-[4px] transition-colors flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <div className="w-10 h-10 rounded-[4px] bg-[#F4F7FB] border border-slate-200/90 text-[#115eff] group-hover:bg-[#115eff] group-hover:text-white group-hover:border-[#115eff] transition-colors flex items-center justify-center shrink-0">
                        {showCustomImage ? (
                          <Image
                            src={cat.image!}
                            alt={cat.title}
                            width={28}
                            height={28}
                            unoptimized
                            className="w-7 h-7 object-contain"
                          />
                        ) : (
                          <FallbackIcon className="w-5 h-5" />
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1 text-right">
                        {cat.badge && (
                          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#115eff]">
                            {cat.badge}
                          </span>
                        )}
                        {cat.deadline && (
                          <span className="font-mono tabular-nums text-xs font-semibold px-2 py-0.5 bg-slate-100 text-[#003359] rounded-[3px] border border-slate-200/80">
                            {cat.deadline}
                          </span>
                        )}
                      </div>
                    </div>

                    <h3 className="text-lg sm:text-[19px] font-bold text-[#003359] tracking-tight">
                      {cat.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>

                  {Array.isArray(cat.checklist) && cat.checklist.length > 0 && (
                    <div className="mt-6 pt-4 border-t border-slate-200/85 text-xs sm:text-[13px] text-slate-700 space-y-2">
                      {cat.checklist.map((item, cIdx) => (
                        <div
                          key={cIdx}
                          {...subItemAttr([
                            "trackCards",
                            idx,
                            "checklist",
                            cIdx,
                          ])}
                          className="flex items-start gap-2"
                        >
                          <Check className="w-4 h-4 text-[#115eff] shrink-0 mt-0.5" />
                          {item.url ? (
                            <a
                              href={item.url}
                              className="text-[#003359] font-medium hover:text-[#115eff] underline underline-offset-3"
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
            <div className="mt-6 p-5 sm:p-6 bg-[#F8FAFC] border border-slate-200/90 rounded-[4px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="w-10 h-10 rounded-[4px] bg-white border border-slate-200/90 flex items-center justify-center text-[#115eff] shrink-0">
                  <FileDown className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-[15px] sm:text-base font-bold text-[#003359]">
                    {bannerTitle}
                  </h4>
                  <p className="text-xs sm:text-[13px] text-slate-600 mt-0.5">
                    {bannerDesc}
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
                  <span>{showPdfViewer ? hidePreviewLabel : previewLabel}</span>
                </button>

                <a
                  href={resolvedPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4.5 py-2 bg-[#115eff] hover:bg-[#0b4be0] text-white font-semibold text-sm rounded-[4px] transition-colors"
                >
                  <span>{openPdfLabel}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            {showPdfViewer && (
              <div className="mt-3 border border-slate-200/90 rounded-[4px] overflow-hidden bg-slate-50">
                <div className="px-4 py-2.5 bg-white border-b border-slate-200/90 flex items-center justify-between text-xs font-semibold text-[#003359]">
                  <span>{bannerTitle}</span>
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
                  title={bannerTitle}
                  className="w-full h-[640px] border-0"
                />
              </div>
            )}
          </>
        )}
      </div>
    </SectionContainer>
  );
}
