"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FileDown,
  FileArchive,
  Check,
  ExternalLink,
  FileText,
  Layers,
  BookOpen,
  CalendarPlus,
  ArrowUpRight,
  ChevronDown,
  Send,
  ShieldCheck,
  Eye,
  Bell,
  Clock,
  Database,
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
import {
  MotionPillTabs,
  ViewportReveal,
  BorderBeam,
  SPRING_LIFT,
  ACCORDION_TRANSITION,
} from "@/components/motion/motion-primitives";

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

const QUICK_CFP_SPECS = [
  { label: "Standard Length", value: "4–6 Pages · US Letter" },
  { label: "Overlength Limit", value: "Max +2 Pages · $150/pg" },
  { label: "Review Policy", value: "Single-Blind Peer Review" },
  { label: "Proceedings", value: "IEEE Xplore • Scopus" },
] as const;

export function CallForPapers({
  title = "Call for Papers & Quick Apply",
  subtitle = "Original English manuscripts across Systems Science & Engineering, Cybernetics, and Human-Machine Systems.",
  downloadButtonLabel = "CFP PDF",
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
  const pathname = usePathname();
  const onSubmissionsPage = pathname === "/submissions";
  const [activeCatIdx, setActiveCatIdx] = useState<string>("0");
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [showPortalDrawer, setShowPortalDrawer] = useState(false);

  const resolvedPdfUrl = (cfpPdfUrl ?? "").trim() || "/cfp-ieee-smc-2027.pdf";
  const resolvedTracks: SubmissionCategoryItem[] =
    Array.isArray(trackCards) && trackCards.length > 0
      ? trackCards
      : DEFAULT_SUBMISSION_CATEGORIES;
  const resolvedPolicies: CfpPolicyCardItem[] =
    Array.isArray(policyCards) && policyCards.length > 0
      ? policyCards
      : DEFAULT_CFP_POLICIES;

  const isLiveExternalPapercept = Boolean(
    submissionUrl &&
      submissionUrl.startsWith("http") &&
      !submissionUrl.includes("ras.papercept.net")
  );

  const compactPdfLabel =
    downloadButtonLabel === "Download Official CFP Brochure"
      ? "CFP PDF"
      : downloadButtonLabel;

  const handleSaveDeadlineIcs = () => {
    downloadIcsFile(
      [
        {
          title: "IEEE SMC 2027 Paper Submission Deadline",
          dateText: submissionDeadline,
          description: "Full manuscript submission deadline for IEEE SMC 2027.",
          location: `${CONFERENCE_INFO.venue}, ${CONFERENCE_INFO.address}`,
          url: CONFERENCE_INFO.website,
        },
      ],
      "ieee-smc-2027-cfp-deadline.ics"
    );
  };

  const selectedTrack =
    resolvedTracks[Number(activeCatIdx)] || resolvedTracks[0];
  const categoryIcons = [FileText, Layers, BookOpen];
  const ActiveIcon = categoryIcons[Number(activeCatIdx) % categoryIcons.length];

  return (
    <SectionContainer id="cfp" fullWidthBg="bg-white">
      <ViewportReveal className="py-6 sm:py-8 space-y-4">
        {/* Top Header + 1-Click Author Workbench Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3.5">
          <div className="space-y-1 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#115EFF]/10 border border-[#115EFF]/20 text-[#115EFF] text-[11.5px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#115EFF]" />
              {onSubmissionsPage ? (
                <span>Author Guidelines • 3 Pillars • 69 Topics</span>
              ) : (
                <span>Paper Deadline: {submissionDeadline} • 23:59 AoE</span>
              )}
            </div>
            <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-[13.5px] text-slate-600 leading-snug">
                {subtitle}
              </p>
            )}
          </div>

          {/* 4 Tactile 1-Click Author Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="/templates/IEEE-SMC-2027-LaTeX-Template.zip"
              download
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white hover:bg-[#115EFF]/5 border border-slate-200 hover:border-[#115EFF]/40 text-slate-800 text-xs font-semibold shadow-2xs transition-colors"
            >
              <FileArchive className="w-3.5 h-3.5 text-[#115EFF]" />
              <span>LaTeX .zip</span>
            </a>

            <a
              href="/templates/IEEE-SMC-2027-Word-Template.docx"
              download
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white hover:bg-[#115EFF]/5 border border-slate-200 hover:border-[#115EFF]/40 text-slate-800 text-xs font-semibold shadow-2xs transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-[#115EFF]" />
              <span>Word .docx</span>
            </a>

            {resolvedPdfUrl && (
              <a
                href={resolvedPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white hover:bg-[#115EFF]/5 border border-slate-200 hover:border-[#115EFF]/40 text-slate-800 text-xs font-semibold shadow-2xs transition-colors"
              >
                <FileDown className="w-3.5 h-3.5 text-[#115EFF]" />
                <span>{compactPdfLabel}</span>
              </a>
            )}

            <motion.div
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={SPRING_LIFT}
            >
              {isLiveExternalPapercept ? (
                <a
                  href={submissionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#115EFF] hover:bg-[#0B4BE0] text-white text-xs font-bold shadow-sm shadow-[#115EFF]/25 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit on PaperCept</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPortalDrawer((v) => !v)}
                  aria-expanded={showPortalDrawer}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#115EFF] hover:bg-[#0B4BE0] text-white text-xs font-bold shadow-sm shadow-[#115EFF]/25 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit via PaperCept</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      showPortalDrawer ? "rotate-180" : ""
                    }`}
                  />
                </button>
              )}
            </motion.div>
          </div>
        </div>

        {/* 2-Second Scannable CFP Specification Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {QUICK_CFP_SPECS.map((spec) => (
            <div
              key={spec.label}
              className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 flex flex-col justify-center"
            >
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 leading-tight">
                {spec.label}
              </span>
              <span className="text-xs sm:text-[13px] font-extrabold text-slate-900 font-mono tracking-tight mt-0.5">
                {spec.value}
              </span>
            </div>
          ))}
        </div>

        {/* PaperCept Portal Status Drawer */}
        <AnimatePresence initial={false}>
          {showPortalDrawer && (
            <motion.div
              key="papercept-drawer"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={ACCORDION_TRANSITION}
              className="overflow-hidden"
            >
              <div className="relative rounded-2xl bg-[#07192F] text-white p-4 sm:p-5 border border-slate-800 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
                <BorderBeam
                  size={85}
                  duration={8}
                  colorFrom="#60A5FA"
                  colorTo="#115EFF"
                />
                <div className="space-y-1 max-w-2xl">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#60A5FA] uppercase tracking-wider">
                    <Bell className="w-3.5 h-3.5" />
                    <span>PaperCept Submission Workspace</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    Official IEEE SMC 2027 PaperCept portal opens shortly
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Format your 4–6 page US Letter two-column PDF using the LaTeX
                    or Word templates above. Save the{" "}
                    <strong className="text-white">{submissionDeadline}</strong>{" "}
                    deadline or request an instant portal-open alert.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleSaveDeadlineIcs}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-[#60A5FA]" />
                    <span>Save Apr 08 .ics</span>
                  </button>
                  <Link
                    href="/#subscribe"
                    onClick={() => setShowPortalDrawer(false)}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#115EFF] hover:bg-[#0B4BE0] text-white text-xs font-bold shadow-xs shadow-[#115EFF]/30 transition-colors"
                  >
                    <span>Notify When Open</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main 12-Column Interactive Bento */}
        {(showTrackCards || showPolicyCards || showBrochureBanner) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Left 7 Cols: Interactive 3-Track Category Switcher */}
            {showTrackCards && (
              <div
                className={
                  showPolicyCards || showBrochureBanner
                    ? "lg:col-span-7 rounded-2xl bg-slate-50/90 border border-slate-200/90 p-4 sm:p-5 flex flex-col justify-between gap-4"
                    : "lg:col-span-12 rounded-2xl bg-slate-50/90 border border-slate-200/90 p-4 sm:p-5 flex flex-col justify-between gap-4"
                }
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      1. Select Submission Track
                    </span>
                    <MotionPillTabs
                      groupId="cfp-category-tabs"
                      tabs={resolvedTracks.map((cat, idx) => ({
                        id: String(idx),
                        label: cat.badge || cat.title,
                      }))}
                      activeId={activeCatIdx}
                      onChange={setActiveCatIdx}
                    />
                  </div>

                  <AnimatePresence mode="wait">
                    {selectedTrack && (
                      <motion.div
                        key={activeCatIdx}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.16 }}
                        {...subItemAttr(["trackCards", Number(activeCatIdx)])}
                        className="rounded-xl bg-white border border-slate-200/90 p-4 shadow-2xs space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-lg bg-[#115EFF]/10 text-[#115EFF] flex items-center justify-center shrink-0">
                              <ActiveIcon className="w-4.5 h-4.5" />
                            </div>
                            <div>
                              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight">
                                {selectedTrack.title}
                              </h3>
                              <span className="text-[11.5px] text-slate-500 font-medium">
                                {selectedTrack.badge}
                              </span>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-md bg-[#115EFF]/10 text-[#115EFF] border border-[#115EFF]/20 text-xs font-mono font-bold">
                            Due {selectedTrack.deadline}
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed">
                          {selectedTrack.description}
                        </p>

                        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {(selectedTrack.checklist || []).map((item, cIdx) => (
                            <li
                              key={cIdx}
                              className="flex items-center gap-1.5 rounded-lg bg-slate-50 border border-slate-200/70 px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-700"
                            >
                              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span className="leading-snug">{item.text}</span>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70 text-xs">
                  <span className="text-slate-500 font-medium">
                    2. Match manuscript to one of 69 official CFP topics
                  </span>
                  <Link
                    href="#tracks"
                    className="inline-flex items-center gap-1 font-bold text-[#115EFF] hover:text-[#0B4BE0] transition-colors"
                  >
                    <span>Browse 69 Topics</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {/* Right 5 Cols: Official CFP Policies & Brochure Preview */}
            {(showPolicyCards || showBrochureBanner) && (
              <div
                className={
                  showTrackCards
                    ? "lg:col-span-5 flex flex-col justify-between gap-3.5"
                    : "lg:col-span-12 flex flex-col justify-between gap-3.5"
                }
              >
                {showPolicyCards && (
                  <div className="rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-3 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#115EFF]">
                      <ShieldCheck className="w-4 h-4" />
                      <span>IEEE Publication Rules</span>
                    </div>

                    <div className="space-y-2.5">
                      {resolvedPolicies.slice(0, 2).map((policy, idx) => {
                        const PolicyIcon =
                          policy.footerIcon === "database"
                            ? Database
                            : policy.footerIcon === "shield"
                              ? ShieldCheck
                              : Clock;
                        return (
                          <div
                            key={idx}
                            {...subItemAttr(["policyCards", idx])}
                            className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs sm:text-[13px] font-bold text-slate-900">
                                {policy.title}
                              </span>
                              <span className="text-[10.5px] font-semibold text-[#115EFF] uppercase tracking-wide shrink-0">
                                {policy.eyebrow}
                              </span>
                            </div>
                            <p className="text-[11.5px] text-slate-600 leading-snug">
                              {policy.description}
                            </p>
                            {policy.footerText && (
                              <div className="pt-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                                <PolicyIcon className="w-3 h-3 text-[#115EFF] shrink-0" />
                                <span>{policy.footerText}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {showBrochureBanner && resolvedPdfUrl && (
                  <div className="rounded-2xl bg-[#07192F] text-white px-4 py-3.5 flex items-center justify-between gap-3 border border-slate-800 shadow-xs">
                    <div className="min-w-0">
                      <div className="text-xs sm:text-[13px] font-bold text-white truncate">
                        {brochureBanner?.title &&
                        brochureBanner.title !==
                          "Complete IEEE SMC 2027 Call for Papers Brochure"
                          ? brochureBanner.title
                          : "2-Page Official CFP Brochure"}
                      </div>
                      <div className="text-[11px] text-slate-300 truncate">
                        All 69 topics, dates &amp; committees in PDF
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setShowPdfViewer((v) => !v)}
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-white/10 hover:bg-white/16 border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#60A5FA]" />
                        <span>{showPdfViewer ? "Hide" : "Preview"}</span>
                      </button>
                      <a
                        href={resolvedPdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-[#115EFF] hover:bg-[#0B4BE0] text-white text-xs font-bold transition-colors"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Smooth Animated Inline PDF Brochure Preview */}
        <AnimatePresence initial={false}>
          {showPdfViewer && resolvedPdfUrl && (
            <motion.div
              key="cfp-pdf-preview"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={ACCORDION_TRANSITION}
              className="overflow-hidden"
            >
              <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 shadow-md">
                <div className="px-4 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between text-xs font-semibold text-slate-800">
                  <span>Official IEEE SMC 2027 Call for Papers Brochure</span>
                  <a
                    href={resolvedPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#115EFF] hover:text-[#0B4BE0] hover:underline inline-flex items-center gap-1 font-bold"
                  >
                    <span>Open full screen</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <iframe
                  src={resolvedPdfUrl}
                  title="Official IEEE SMC 2027 Call for Papers PDF"
                  className="w-full h-[540px] bg-white"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default CallForPapers;
