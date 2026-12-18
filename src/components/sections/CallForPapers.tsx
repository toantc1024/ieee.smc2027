"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  FileDown,
  Check,
  ExternalLink,
  FileText,
  Layers,
  BookOpen,
  CalendarPlus,
  ArrowUpRight,
  Send,
  ShieldCheck,
  Eye,
  Bell,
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

export function CallForPapers({
  title = "Call for Papers & Quick Apply",
  subtitle = "Submit original English PDF manuscripts across Systems Science & Engineering, Cybernetics, and Human-Machine Systems.",
  downloadButtonLabel = "CFP PDF",
  cfpPdfUrl = CONFERENCE_INFO.cfpPdfUrl,
  submissionDeadline = "April 08, 2027",
  submissionUrl = CONFERENCE_INFO.submissionPortal,
  trackCards,
  showBrochureBanner = true,
}: CallForPapersProps) {
  const [activeCatIdx, setActiveCatIdx] = useState<string>("0");
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [showPortalDrawer, setShowPortalDrawer] = useState(false);

  const resolvedPdfUrl = (cfpPdfUrl ?? "").trim() || "/cfp-ieee-smc-2027.pdf";
  const resolvedTracks: SubmissionCategoryItem[] =
    Array.isArray(trackCards) && trackCards.length > 0
      ? trackCards
      : DEFAULT_SUBMISSION_CATEGORIES;

  const isLiveExternalPapercept = Boolean(
    submissionUrl &&
      submissionUrl.startsWith("http") &&
      !submissionUrl.includes("ras.papercept.net")
  );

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
      <ViewportReveal className="py-8 sm:py-11 space-y-6">
        {/* Top Header + 1-Click Author Workbench Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#00629B]/10 text-[#00629B] text-xs font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Paper Deadline: {submissionDeadline} • 23:59 AoE</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {/* 4 Working 1-Click Author Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="/templates/IEEE-SMC-2027-LaTeX-Template.zip"
              download
              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-semibold transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-[#00629B]" />
              <span>LaTeX .zip</span>
            </a>

            <a
              href="/templates/IEEE-SMC-2027-Word-Template.docx"
              download
              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-semibold transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-[#00629B]" />
              <span>Word .docx</span>
            </a>

            {resolvedPdfUrl && (
              <a
                href={resolvedPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold shadow-2xs transition-colors"
              >
                <FileDown className="w-3.5 h-3.5 text-[#00629B]" />
                <span>{downloadButtonLabel}</span>
              </a>
            )}

            <motion.div whileHover={{ y: -1.5 }} whileTap={{ scale: 0.98 }} transition={SPRING_LIFT}>
              {isLiveExternalPapercept ? (
                <a
                  href={submissionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#115eff] hover:bg-[#0b4be0] text-white text-xs sm:text-sm font-bold shadow-sm shadow-[#115eff]/25 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit on PaperCept</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPortalDrawer((v) => !v)}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#115eff] hover:bg-[#0b4be0] text-white text-xs sm:text-sm font-bold shadow-sm shadow-[#115eff]/25 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit via PaperCept</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              )}
            </motion.div>
          </div>
        </div>

        {/* PaperCept Portal Status Drawer (Eliminates broken #cfp loops & clarifies official CFP notice) */}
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
              <div className="relative rounded-2xl bg-[#07192F] text-white p-5 sm:p-6 border border-slate-800 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
                <BorderBeam size={85} duration={8} colorFrom="#38bdf8" colorTo="#0284c7" />
                <div className="space-y-1 max-w-2xl">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 uppercase tracking-wider">
                    <Bell className="w-3.5 h-3.5" />
                    <span>PaperCept Submission Workspace</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    Official IEEE SMC 2027 PaperCept submission link opens shortly
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300">
                    Prepare your English PDF manuscript now using the IEEE two-column LaTeX or Word templates above. Save the{" "}
                    <strong className="text-white">{submissionDeadline}</strong> deadline or subscribe for an instant portal-open alert.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleSaveDeadlineIcs}
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white/10 hover:bg-white/18 border border-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-sky-300" />
                    <span>Save Apr 08 .ics</span>
                  </button>
                  <Link
                    href="/#subscribe"
                    onClick={() => setShowPortalDrawer(false)}
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white hover:bg-sky-50 text-[#07192F] text-xs font-bold transition-colors"
                  >
                    <span>Notify When Open</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#00629B]" />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main 12-Column Interactive Bento: Left 7 Cols Category Switcher + Right 5 Cols Official IEEE Policies */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left 7 Cols: Interactive 3-Track Category Switcher */}
          <div className="lg:col-span-7 rounded-2xl bg-slate-50/80 border border-slate-200/90 p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  1. Choose Submission Track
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
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    {...subItemAttr(["trackCards", Number(activeCatIdx)])}
                    className="rounded-xl bg-white border border-slate-200/90 p-5 shadow-2xs space-y-3.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#00629B]/10 text-[#00629B] flex items-center justify-center shrink-0">
                          <ActiveIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                            {selectedTrack.title}
                          </h3>
                          <span className="text-xs text-slate-500 font-medium">
                            {selectedTrack.badge}
                          </span>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-lg bg-sky-50 text-[#00629B] border border-sky-200 text-xs font-mono font-bold">
                        Due {selectedTrack.deadline}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {selectedTrack.description}
                    </p>

                    <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                      {(selectedTrack.checklist || []).map((item, cIdx) => (
                        <li
                          key={cIdx}
                          className="flex items-start gap-2 rounded-lg bg-slate-50 border border-slate-200/70 px-3 py-2 text-xs font-medium text-slate-700"
                        >
                          <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                          <span>{item.text}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70 text-xs">
              <span className="text-slate-500 font-medium">
                Step 2: Match your paper with one of 69 official CFP topics
              </span>
              <Link
                href="#tracks"
                className="inline-flex items-center gap-1 font-bold text-[#00629B] hover:text-[#004B87] transition-colors"
              >
                <span>Browse 69 Topics</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right 5 Cols: Official CFP Policies & Brochure Preview */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-2xs space-y-3.5 flex-1">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00629B]">
                <ShieldCheck className="w-4 h-4" />
                <span>Official IEEE Publication Standards</span>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
                  <div className="text-xs sm:text-sm font-bold text-slate-900">
                    English PDF via PaperCept
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Full manuscripts in standard IEEE two-column US Letter PDF format submitted electronically via PaperCept.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
                  <div className="text-xs sm:text-sm font-bold text-slate-900">
                    IEEE Xplore® Digital Library
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Accepted and presented papers are copyrighted to IEEE and eligible for IEEE Xplore®, Scopus, EI Compendex, and Web of Science.
                  </p>
                </div>
              </div>
            </div>

            {showBrochureBanner && resolvedPdfUrl && (
              <div className="rounded-2xl bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between gap-3 shadow-sm">
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-white truncate">
                    2-Page Official CFP Brochure
                  </div>
                  <div className="text-[11.5px] text-slate-300 truncate">
                    All 69 topics, dates &amp; committees in PDF
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowPdfViewer((v) => !v)}
                    className="inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-white/10 hover:bg-white/18 border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-sky-300" />
                    <span>{showPdfViewer ? "Hide" : "Preview"}</span>
                  </button>
                  <a
                    href={resolvedPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-white hover:bg-sky-50 text-slate-900 text-xs font-bold transition-colors"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-3 h-3 text-[#00629B]" />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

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
                    className="text-[#00629B] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Open full screen</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <iframe
                  src={resolvedPdfUrl}
                  title="Official IEEE SMC 2027 Call for Papers PDF"
                  className="w-full h-[560px] bg-white"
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
