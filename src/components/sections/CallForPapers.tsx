"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";
import {
  FileDown,
  FileArchive,
  Check,
  ExternalLink,
  FileText,
  Layers,
  BookOpen,
  Briefcase,
  CalendarPlus,
  ArrowUpRight,
  ChevronDown,
  Send,
  ShieldCheck,
  Eye,
  Bell,
  Clock,
  Database,
  Compass,
  Award,
} from "lucide-react";
import { CONFERENCE_INFO } from "@/data/conference";
import { SectionContainer } from "@/components/layout/SectionContainer";
import {
  DEFAULT_CFP_POLICIES,
  type CfpPolicyCardItem,
} from "@/components/sections/CfpPoliciesBlock";
import { type SubmissionCategoryItem } from "@/components/sections/SubmissionCategoriesBlock";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { downloadIcsFile } from "@/lib/calendar-export";
import {
  ViewportReveal,
  BorderBeam,
  SPRING_LIFT,
  SPRING_PILL,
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

const CFP_WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Pick Track",
    summary: "3 pillars & 69 technical topics",
    detail: "Match your manuscript to Systems Science, Cybernetics, Human-Machine Systems, or Industry.",
    href: "#tracks",
    cta: "Explore Topics",
    icon: Compass,
  },
  {
    step: "02",
    title: "Format 6-Page IEEE PDF",
    summary: "Two-column IEEEtran starter kits",
    detail: "6 pages standard plus up to 2 extra pages with overlength fee in LaTeX or Word.",
    href: "#templates",
    cta: "Get Templates",
    icon: FileText,
  },
  {
    step: "03",
    title: "Submit via PaperCept",
    summary: "Full PDF due Apr 08, 2027",
    detail: "Upload your complete English manuscript PDF electronically for peer review.",
    href: "#submission-portals",
    cta: "Open Portal",
    icon: Send,
  },
  {
    step: "04",
    title: "Present & Publish in IEEE Xplore",
    summary: "Oct 6–10 • Ho Chi Minh City",
    detail: "Present onsite at Sheraton Saigon for IEEE Xplore, Scopus, and Web of Science indexing.",
    href: "#cfp",
    cta: "View Rules",
    icon: Award,
  },
] as const;

const CFP_AUTHOR_CATEGORIES: SubmissionCategoryItem[] = [
  {
    badge: "Regular Papers",
    deadline: "Apr 08, 2027",
    title: "Regular Research Papers",
    description:
      "Original unpublished contributions in theory, algorithms, experiments, and systems engineering across SSE, CYB, and HMS.",
    checklist: [
      { text: "6 pages base • max +2 extra with fee" },
      { text: "Decision notice: May 30, 2027" },
      { text: "Camera-ready PDF: Jul 15, 2027" },
    ],
  },
  {
    badge: "Special Sessions",
    deadline: "Feb 15 / Apr 08",
    title: "Special Session Proposals & Papers",
    description:
      "Cohesive thematic sessions organized by 2–4 international experts addressing emerging research challenges.",
    checklist: [
      { text: "Proposal due: Feb 15, 2027" },
      { text: "Proposal notice: Mar 04, 2027" },
      { text: "Session papers due: Apr 08, 2027" },
    ],
  },
  {
    badge: "Workshops & Tutorials",
    deadline: "Feb 15 / Apr 08",
    title: "Workshops & Technical Tutorials",
    description:
      "Half-day or full-day interactive workshops and hands-on tutorials preceding the main technical program.",
    checklist: [
      { text: "Proposal due: Feb 15, 2027" },
      { text: "Acceptance notice: Mar 04, 2027" },
      { text: "Workshop papers: Apr 08, 2027" },
    ],
  },
  {
    badge: "Industry Track",
    deadline: "Apr 08, 2027",
    title: "Industrial & Applied Systems Track",
    description:
      "Real-world deployments, autonomous systems prototypes, smart manufacturing case studies, and R&D benchmarks.",
    checklist: [
      { text: "4–6 page IEEE two-column PDF" },
      { text: "Peer-reviewed industrial track" },
      { text: "Onsite demo & oral presentation" },
    ],
  },
];

const CONCISE_AUTHOR_RULES = [
  {
    label: "Page Budget",
    value: "6 pages standard • up to +2 extra pages with $150/page fee",
  },
  {
    label: "Review Standard",
    value: "Rigorous IEEE peer-review & originality compliance",
  },
  {
    label: "IEEE Xplore Indexing",
    value: "Author registration & onsite presentation required",
  },
] as const;

export function CallForPapers({
  title = "Call for Papers & Author Quick Apply",
  subtitle = "Submit original English manuscripts across Systems Science & Engineering, Cybernetics, and Human-Machine Systems.",
  introText,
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
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [activeCatIdx, setActiveCatIdx] = useState<string>("0");
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [showPortalDrawer, setShowPortalDrawer] = useState(false);

  const resolvedPdfUrl = (cfpPdfUrl ?? "").trim() || "/cfp-ieee-smc-2027.pdf";
  const resolvedTracks: SubmissionCategoryItem[] =
    Array.isArray(trackCards) && trackCards.length > 0
      ? trackCards
      : CFP_AUTHOR_CATEGORIES;
  const resolvedPolicies: CfpPolicyCardItem[] =
    Array.isArray(policyCards) && policyCards.length > 0
      ? policyCards
      : DEFAULT_CFP_POLICIES;

  const isLiveExternalPaperCept = Boolean(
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
  const categoryIcons = [FileText, Layers, BookOpen, Briefcase];
  const ActiveIcon = categoryIcons[Number(activeCatIdx) % categoryIcons.length];

  return (
    <SectionContainer id="cfp" fullWidthBg="bg-white">
      <ViewportReveal className="py-6 sm:py-9 space-y-5">
        {/* Top Header + 1-Click Author Workbench Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF3FF] border border-[#0066FF]/20 text-[#0066FF] text-xs font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0066FF] animate-pulse" />
              {onSubmissionsPage ? (
                <span>Author Journey • 3 Pillars • 69 Topics</span>
              ) : (
                <span>Paper Deadline: {submissionDeadline} • 23:59 AoE</span>
              )}
            </div>
            <h2 className="text-2xl sm:text-[30px] font-extrabold tracking-tight text-slate-900">
              {title}
            </h2>
            {(subtitle || introText) && (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {subtitle || introText}
              </p>
            )}
          </div>

          {/* 4 Tactile 1-Click Author Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="/templates/IEEE-SMC-2027-LaTeX-Template.zip"
              download
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-white hover:bg-[#F4F8FF] border border-slate-200 hover:border-[#0066FF]/40 text-slate-800 text-xs font-semibold shadow-2xs transition-colors"
            >
              <FileArchive className="w-3.5 h-3.5 text-[#0066FF]" />
              <span>LaTeX .zip</span>
            </a>

            <a
              href="/templates/IEEE-SMC-2027-Word-Template.docx"
              download
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-white hover:bg-[#F4F8FF] border border-slate-200 hover:border-[#0066FF]/40 text-slate-800 text-xs font-semibold shadow-2xs transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-[#0066FF]" />
              <span>Word .docx</span>
            </a>

            {resolvedPdfUrl && (
              <a
                href={resolvedPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-white hover:bg-[#F4F8FF] border border-slate-200 hover:border-[#0066FF]/40 text-slate-800 text-xs font-semibold shadow-2xs transition-colors"
              >
                <FileDown className="w-3.5 h-3.5 text-[#0066FF]" />
                <span>{compactPdfLabel}</span>
              </a>
            )}

            <motion.div
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={SPRING_LIFT}
            >
              {isLiveExternalPaperCept ? (
                <a
                  href={submissionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-sm shadow-[#0066FF]/25 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit via PaperCept</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPortalDrawer((v) => !v)}
                  aria-expanded={showPortalDrawer}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-sm shadow-[#0066FF]/25 transition-colors cursor-pointer"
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

        {/* PaperCept Portal Status Drawer — Crisp Active Blue & Soft Ice Surface */}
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
              <div className="relative rounded-2xl bg-gradient-to-r from-[#EBF3FF] via-[#F4F8FF] to-white p-4 sm:p-5 border-2 border-[#0066FF]/25 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <BorderBeam
                  size={85}
                  duration={8}
                  colorFrom="#38BDF8"
                  colorTo="#0066FF"
                />
                <div className="space-y-1 max-w-2xl">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0066FF] uppercase tracking-wider">
                    <Bell className="w-3.5 h-3.5" />
                    <span>PaperCept Submission Workspace</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    Official IEEE SMC 2027 PaperCept portal opens shortly
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Prepare your 6-page IEEE two-column PDF with our LaTeX or Word
                    starter kits. Save the{" "}
                    <strong className="text-slate-900">{submissionDeadline}</strong>{" "}
                    deadline or get an instant email alert when uploads open.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleSaveDeadlineIcs}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white hover:bg-[#F4F8FF] border border-[#0066FF]/25 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-[#0066FF]" />
                    <span>Save Apr 08 .ics</span>
                  </button>
                  <Link
                    href="/#subscribe"
                    onClick={() => setShowPortalDrawer(false)}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-xs shadow-[#0066FF]/25 transition-colors"
                  >
                    <span>Notify When Open</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 5-Second Scannable 4-Step Interactive CFP Apply Workflow */}
        <div className="rounded-2xl bg-[#F4F8FF] border border-[#0066FF]/15 p-3 sm:p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {CFP_WORKFLOW_STEPS.map((item, idx) => {
              const StepIcon = item.icon;
              const isActive = activeStepIdx === idx;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveStepIdx(idx)}
                  aria-pressed={isActive}
                  className={`relative rounded-xl p-3 text-left transition-colors cursor-pointer border flex flex-col justify-between gap-2 ${
                    isActive
                      ? "bg-white border-[#0066FF] shadow-sm shadow-[#0066FF]/10"
                      : "bg-white/80 hover:bg-white border-slate-200/80 hover:border-[#0066FF]/35"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="cfp-active-step-bar"
                      transition={SPRING_PILL}
                      className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-[#0066FF]"
                    />
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-mono font-extrabold ${
                        isActive
                          ? "bg-[#0066FF] text-white"
                          : "bg-[#EBF3FF] text-[#0066FF]"
                      }`}
                    >
                      Step {idx + 1}
                    </span>
                    <StepIcon
                      className={`w-4 h-4 ${
                        isActive ? "text-[#0066FF]" : "text-slate-400"
                      }`}
                    />
                  </div>
                  <div>
                    <div className="text-xs sm:text-[13.5px] font-extrabold text-slate-900 leading-snug">
                      {idx + 1}. {item.title}
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                      {item.summary}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeStepIdx}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="rounded-xl bg-white border border-[#0066FF]/15 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs text-slate-700 min-w-0">
                <div className="inline-flex items-center gap-2 shrink-0 whitespace-nowrap">
                  <span className="w-2 h-2 rounded-full bg-[#0066FF] shrink-0" />
                  <span className="font-bold text-slate-900 shrink-0 whitespace-nowrap">
                    {activeStepIdx + 1}. {CFP_WORKFLOW_STEPS[activeStepIdx].title}:
                  </span>
                </div>
                <span className="leading-relaxed">
                  {CFP_WORKFLOW_STEPS[activeStepIdx].detail}
                </span>
              </div>
              <Link
                href={CFP_WORKFLOW_STEPS[activeStepIdx].href}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0066FF] hover:text-[#0052CC] shrink-0 whitespace-nowrap transition-colors"
              >
                <span>{CFP_WORKFLOW_STEPS[activeStepIdx].cta}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Main 12-Column Interactive Bento */}
        {(showTrackCards || showPolicyCards || showBrochureBanner) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Left 7 Cols: Interactive 4-Category Switcher */}
            {showTrackCards && (
              <div
                className={
                  showPolicyCards || showBrochureBanner
                    ? "lg:col-span-7 rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-2xs flex flex-col justify-between gap-4"
                    : "lg:col-span-12 rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-2xs flex flex-col justify-between gap-4"
                }
              >
                <div className="space-y-3.5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#0066FF]">
                        Submission Categories
                      </span>
                    </div>
                    <LayoutGroup id="cfp-category-tabs">
                      <div
                        role="tablist"
                        className="grid grid-cols-2 sm:flex sm:flex-nowrap sm:items-center gap-1 p-1 rounded-xl bg-[#F4F8FF] border border-[#0066FF]/15"
                      >
                        {resolvedTracks.map((cat, idx) => {
                          const tabId = String(idx);
                          const isActive = tabId === activeCatIdx;
                          return (
                            <button
                              key={tabId}
                              type="button"
                              role="tab"
                              aria-selected={isActive}
                              onClick={() => setActiveCatIdx(tabId)}
                              className={`relative z-10 inline-flex items-center justify-center sm:flex-1 px-2.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer select-none ${
                                isActive
                                  ? "text-white"
                                  : "text-slate-600 hover:text-slate-900"
                              }`}
                            >
                              {isActive && (
                                <motion.span
                                  layoutId="cfp-category-tabs-active-pill"
                                  transition={SPRING_PILL}
                                  className="absolute inset-0 -z-10 rounded-lg bg-[#0066FF] shadow-md shadow-[#0066FF]/25"
                                />
                              )}
                              <span>{cat.badge || cat.title}</span>
                            </button>
                          );
                        })}
                      </div>
                    </LayoutGroup>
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
                        className="rounded-xl bg-[#F4F8FF] border border-[#0066FF]/15 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-[#0066FF] text-white flex items-center justify-center shrink-0 shadow-xs shadow-[#0066FF]/25">
                              <ActiveIcon className="w-4.5 h-4.5" />
                            </div>
                            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight">
                              {selectedTrack.title}
                            </h3>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-white text-[#0066FF] border border-[#0066FF]/25 text-xs font-mono font-bold">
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
                              className="flex items-center gap-1.5 rounded-lg bg-white border border-slate-200/80 px-2.5 py-2 text-[11.5px] font-semibold text-slate-700"
                            >
                              <Check className="w-3.5 h-3.5 text-[#0066FF] shrink-0" />
                              <span className="leading-snug">{item.text}</span>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Concise Bullet Rules Strip */}
                <div className="space-y-2.5 pt-3 border-t border-slate-100">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {CONCISE_AUTHOR_RULES.map((rule) => (
                      <div
                        key={rule.label}
                        className="rounded-xl bg-[#F4F8FF]/80 border border-slate-200/70 px-3 py-2"
                      >
                        <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#0066FF]">
                          {rule.label}
                        </div>
                        <div className="text-[11.5px] font-semibold text-slate-700 leading-snug mt-0.5">
                          {rule.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
                    <span className="text-slate-500 font-medium">
                      69 peer-reviewed research domains across SSE, CYB &amp; HMS
                    </span>
                    <Link
                      href={onSubmissionsPage ? "#tracks" : "/submissions#tracks"}
                      className="inline-flex items-center gap-1 font-bold text-[#0066FF] hover:text-[#0052CC] transition-colors"
                    >
                      <span>Browse 69 Topics</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Right 5 Cols: Official CFP Policies & Bright Active Blue Brochure Card */}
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
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0066FF]">
                      <ShieldCheck className="w-4 h-4" />
                      <span>IEEE Publication Compliance</span>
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
                            className="p-3 rounded-xl bg-[#F4F8FF] border border-[#0066FF]/15 space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs sm:text-[13px] font-bold text-slate-900">
                                {policy.title}
                              </span>
                              <span className="text-[10.5px] font-bold text-[#0066FF] uppercase tracking-wide shrink-0">
                                {policy.eyebrow}
                              </span>
                            </div>
                            <p className="text-[11.5px] text-slate-600 leading-snug">
                              {policy.description}
                            </p>
                            {policy.footerText && (
                              <div className="pt-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
                                <PolicyIcon className="w-3.5 h-3.5 text-[#0066FF] shrink-0" />
                                <span>{policy.footerText}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Bright Active Blue CFP PDF Brochure & Direct Apply Card */}
                {showBrochureBanner && resolvedPdfUrl && (
                  <div className="rounded-2xl bg-gradient-to-br from-[#EBF3FF] via-[#F4F8FF] to-white p-4 border-2 border-[#0066FF]/25 shadow-xs space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#0066FF] text-white flex items-center justify-center shrink-0 shadow-xs shadow-[#0066FF]/25">
                          <FileDown className="w-4.5 h-4.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                            {brochureBanner?.title &&
                            brochureBanner.title !==
                              "Complete IEEE SMC 2027 Call for Papers Brochure"
                              ? brochureBanner.title
                              : "Official CFP PDF Brochure & Apply"}
                          </div>
                          <div className="text-[11.5px] text-slate-600 leading-snug">
                            {brochureBanner?.description ||
                              "All 69 topics, key deadlines & organizing chairs in 2 pages"}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowPdfViewer((v) => !v)}
                        className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg bg-white hover:bg-[#EBF3FF] border border-[#0066FF]/30 text-xs font-bold text-[#0066FF] whitespace-nowrap transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>
                          {showPdfViewer
                            ? brochureBanner?.hidePreviewButtonLabel &&
                              brochureBanner.hidePreviewButtonLabel !==
                                "Hide PDF Preview"
                              ? brochureBanner.hidePreviewButtonLabel
                              : "Hide PDF"
                            : brochureBanner?.previewButtonLabel &&
                                brochureBanner.previewButtonLabel !==
                                  "Preview PDF Specification"
                              ? brochureBanner.previewButtonLabel
                              : "Preview PDF"}
                        </span>
                      </button>

                      <a
                        href={resolvedPdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1 h-8 px-3 rounded-lg bg-white hover:bg-[#EBF3FF] border border-slate-200 hover:border-[#0066FF]/30 text-xs font-semibold text-slate-800 whitespace-nowrap transition-colors"
                      >
                        <span>
                          {brochureBanner?.openButtonLabel &&
                          brochureBanner.openButtonLabel !== "Open PDF Document"
                            ? brochureBanner.openButtonLabel
                            : "Open PDF"}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#0066FF]" />
                      </a>

                      <Link
                        href={
                          onSubmissionsPage ? "#submission-portals" : "/submissions"
                        }
                        className="inline-flex items-center justify-center gap-1 h-8 px-3.5 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-xs shadow-[#0066FF]/20 whitespace-nowrap transition-colors"
                      >
                        <span>Submit Paper</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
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
              <div className="border border-[#0066FF]/20 rounded-2xl overflow-hidden bg-[#F4F8FF] shadow-md">
                <div className="px-4 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between text-xs font-semibold text-slate-800">
                  <span>Official IEEE SMC 2027 Call for Papers Brochure</span>
                  <a
                    href={resolvedPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0066FF] hover:text-[#0052CC] hover:underline inline-flex items-center gap-1 font-bold"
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
