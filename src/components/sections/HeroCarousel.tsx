"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";
import {
  ArrowUpRight,
  FileDown,
  CalendarPlus,
  MapPin,
  Calendar,
  FileText,
  Layers,
  Cpu,
  Users,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CONFERENCE_INFO } from "@/data/conference";
import { downloadIcsFile } from "@/lib/calendar-export";
import {
  subItemAttr,
  useActiveBuilderSubIndex,
} from "@/modules/website-builder/utils/sub-item-path";
import {
  BorderBeam,
  SPRING_PILL,
  SPRING_LIFT,
  useMotionSafe,
} from "@/components/motion/motion-primitives";

export interface CarouselSlide {
  id: number | string;
  title: string;
  subtitle?: string;
  highlight?: string;
  badge?: string;
  image: string;
  mobileImage?: string;
  primaryAction?: {
    label: string;
    href: string;
  };
  secondaryAction?: {
    label: string;
    href: string;
  };
}

export const DEFAULT_CAROUSEL_SLIDES: CarouselSlide[] = [
  {
    id: 1,
    badge: "IEEE SMC Society Flagship • Hosted by HCM-UTE",
    title: "IEEE SMC 2027",
    highlight: "Systems, Man, and Cybernetics",
    subtitle:
      "Human-AI Symbiosis: Engineering Intelligent, Autonomous, and Sustainable Futures",
    image: "/images/hcmc_skyline.jpg",
    mobileImage: "/images/hcmc_skyline.jpg",
    primaryAction: {
      label: "Submit Paper",
      href: "/submissions",
    },
    secondaryAction: {
      label: "Download CFP PDF",
      href: "/cfp-ieee-smc-2027.pdf",
    },
  },
  {
    id: 2,
    badge: "Call for Papers • 69 Research Topics",
    title: "Three Core Pillars",
    highlight: "SSE • CYB • HMS",
    subtitle:
      "Full English PDF papers submitted via PaperCept and eligible for IEEE Xplore®, Scopus, EI Compendex, and Web of Science.",
    image: "/images/cybernetics_ai.jpg",
    mobileImage: "/images/cybernetics_ai.jpg",
    primaryAction: {
      label: "Explore 69 Topics",
      href: "/submissions#tracks",
    },
    secondaryAction: {
      label: "LaTeX & Word Templates",
      href: "/submissions#templates",
    },
  },
  {
    id: 3,
    badge: "October 6–10, 2027 • District 1, Ho Chi Minh City",
    title: "Sheraton Saigon",
    highlight: "Grand Opera Hotel",
    subtitle:
      "No. 88 Dong Khoi, Saigon Ward, Ho Chi Minh City, Vietnam • 7 km from Tan Son Nhat International Airport • 90-Day Vietnam e-Visa.",
    image: "/images/sheraton-saigon-card.jpg",
    mobileImage: "/images/sheraton-saigon-card.jpg",
    primaryAction: {
      label: "Venue & e-Visa Guide",
      href: "/travel",
    },
    secondaryAction: {
      label: "Download CFP PDF",
      href: "/cfp-ieee-smc-2027.pdf",
    },
  },
];

export interface HeroCarouselProps {
  slides?: CarouselSlide[];
  autoplayDuration?: number;
  showOverlayText?: boolean;
  showIndicators?: boolean;
  className?: string;
}

const CHAPTER_LABELS = ["01 Ho Chi Minh City", "02 CFP & Pillars", "03 Sheraton Venue"];

const PILLAR_LINKS = [
  {
    code: "SSE",
    name: "Systems Science & Engineering",
    count: 27,
    icon: Layers,
    badgeBg: "bg-sky-500/20 text-sky-300 border-sky-400/30",
    href: "/submissions?pillar=systems#tracks",
  },
  {
    code: "CYB",
    name: "Cybernetics",
    count: 28,
    icon: Cpu,
    badgeBg: "bg-amber-500/20 text-amber-300 border-amber-400/30",
    href: "/submissions?pillar=cybernetics#tracks",
  },
  {
    code: "HMS",
    name: "Human-Machine Systems",
    count: 14,
    icon: Users,
    badgeBg: "bg-teal-500/20 text-teal-300 border-teal-400/30",
    href: "/submissions?pillar=humans#tracks",
  },
] as const;

function normalizeHeroSlides(raw?: CarouselSlide[]): CarouselSlide[] {
  if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_CAROUSEL_SLIDES;
  // Upgrade legacy single static raster-text PNG slide into the 3-chapter editorial hero while preserving custom slides
  if (
    raw.length === 1 &&
    (raw[0]?.image?.includes("hero-desktop-smc2027") ||
      raw[0]?.image?.includes("Bìa Web IEEE SMC 2027"))
  ) {
    return DEFAULT_CAROUSEL_SLIDES;
  }
  return raw.map((s, idx) => ({
    ...s,
    image:
      s.image?.includes("hero-desktop-smc2027") || s.image?.includes("Bìa Web")
        ? DEFAULT_CAROUSEL_SLIDES[idx % DEFAULT_CAROUSEL_SLIDES.length].image
        : s.image || "/images/hcmc_skyline.jpg",
    primaryAction: s.primaryAction
      ? {
          label: s.primaryAction.label || "Submit Paper",
          href:
            s.primaryAction.href === "#cfp" || s.primaryAction.href === "/#cfp"
              ? "/submissions"
              : s.primaryAction.href,
        }
      : { label: "Submit Paper", href: "/submissions" },
    secondaryAction: s.secondaryAction
      ? {
          label: s.secondaryAction.label || "Download CFP PDF",
          href: s.secondaryAction.href?.includes("CFP - IEEE SMC 2027.pdf")
            ? "/cfp-ieee-smc-2027.pdf"
            : s.secondaryAction.href,
        }
      : { label: "Download CFP PDF", href: "/cfp-ieee-smc-2027.pdf" },
  }));
}

export function HeroCarousel({
  slides: slidesProp,
  autoplayDuration = 8,
  className,
}: HeroCarouselProps = {}) {
  const slides = normalizeHeroSlides(slidesProp);
  const { prefersReduced, inBuilder } = useMotionSafe();

  const [requestedSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const builderSlideIdx = useActiveBuilderSubIndex("slides", slides.length);

  const activeIdx =
    builderSlideIdx !== null
      ? builderSlideIdx
      : Math.max(0, Math.min(requestedSlide, slides.length - 1));
  const activeSlide = slides[activeIdx] || DEFAULT_CAROUSEL_SLIDES[0];

  // Live countdown to April 8, 2027 23:59 AoE (UTC-12 -> April 9 11:59:59 UTC)
  const [countdown, setCountdown] = useState<{
    days: number;
    hours: number;
    mins: number;
    secs: number;
  } | null>(null);

  useEffect(() => {
    const targetUtc = Date.UTC(2027, 3, 9, 11, 59, 59);
    const tick = () => {
      const diff = Math.max(0, targetUtc - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setCountdown({ days, hours, mins, secs });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (slides.length <= 1 || isPaused || prefersReduced || inBuilder) return;
    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, Math.max(4, autoplayDuration) * 1000);
    return () => window.clearInterval(timer);
  }, [slides.length, isPaused, autoplayDuration, prefersReduced, inBuilder]);

  const handleSaveDeadlineIcs = () => {
    downloadIcsFile(
      [
        {
          title: "IEEE SMC 2027 Full Paper Submission Deadline",
          dateText: "April 08, 2027",
          description:
            "Full manuscript submission deadline for IEEE SMC 2027 in Ho Chi Minh City, Vietnam.",
          location: `${CONFERENCE_INFO.venue}, ${CONFERENCE_INFO.address}`,
          url: CONFERENCE_INFO.website,
        },
      ],
      "ieee-smc-2027-paper-deadline.ics"
    );
  };

  const primaryHref = activeSlide.primaryAction?.href || "/submissions";
  const primaryLabel = activeSlide.primaryAction?.label || "Submit Paper";
  const secondaryHref = activeSlide.secondaryAction?.href || "/cfp-ieee-smc-2027.pdf";
  const secondaryLabel = activeSlide.secondaryAction?.label || "Download CFP PDF";
  const isSecondaryExternal =
    secondaryHref.endsWith(".pdf") || secondaryHref.startsWith("http");

  return (
    <section
      aria-label="IEEE SMC 2027 Conference Hero"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={cn(
        "relative w-full overflow-hidden bg-[#051324] text-white border-b border-slate-800",
        className
      )}
    >
      {/* Background Stage Photography with Crossfade */}
      <div className="absolute inset-0 pointer-events-none">
        <AnimatePresence mode="sync">
          <motion.div
            key={activeSlide.image}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={activeSlide.image}
              alt={activeSlide.title}
              fill
              priority
              sizes="100vw"
              className="object-cover object-center opacity-60"
            />
          </motion.div>
        </AnimatePresence>

        {/* High-Contrast Directional Scrim (Rich photo visibility + >14:1 text contrast) */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#051326]/92 via-[#071A34]/78 to-[#061830]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#051326]/95 via-transparent to-[#051326]/35" />
        <div className="absolute inset-0 bg-grid-dark opacity-35" />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)] pt-8 pb-7 sm:pt-12 sm:pb-10 lg:pt-14 lg:pb-11">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-center">
          {/* LEFT 7 COLUMNS: Flagship Identity & Immediate Conversion CTAs */}
          <div
            {...subItemAttr(["slides", activeIdx])}
            className="lg:col-span-7 space-y-5"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={`hero-copy-${activeIdx}`}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-4"
              >
                {/* Status Chip */}
                <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-xs font-semibold text-sky-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>
                    {activeSlide.badge || "IEEE SMC Society Flagship • Hosted by HCM-UTE"}
                  </span>
                </div>

                {/* Display Heading */}
                <div className="space-y-1.5">
                  <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-sky-300">
                    The 2027 IEEE International Conference on
                  </p>
                  <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-[-0.03em] leading-[1.06] text-white">
                    {activeSlide.title}
                    {activeSlide.highlight && (
                      <span className="block text-xl sm:text-2xl lg:text-[28px] font-bold text-sky-300 mt-1.5 tracking-[-0.015em]">
                        {activeSlide.highlight}
                      </span>
                    )}
                  </h1>
                </div>

                {/* Date & Venue Fact Strip */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-200 font-medium pt-0.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-sky-400 shrink-0" />
                    <strong className="text-white font-semibold">October 6–10, 2027</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                    <span>Sheraton Saigon Grand Opera Hotel • Ho Chi Minh City</span>
                  </span>
                </div>

                {/* Theme / Slide Subtitle */}
                {activeSlide.subtitle && (
                  <p className="text-sm sm:text-[15.5px] text-slate-200/95 leading-relaxed max-w-2xl border-l-2 border-sky-400 pl-3.5 py-0.5">
                    {activeSlide.subtitle}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Persistent High-Contrast CTA Bar (Active Blue #115EFF Primary CTA) */}
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} transition={SPRING_LIFT}>
                <Link
                  href={primaryHref}
                  className="inline-flex items-center justify-center gap-2 h-11 sm:h-12 px-6 rounded-xl bg-[#115eff] hover:bg-[#0b4be0] text-white font-bold text-sm shadow-lg shadow-[#115eff]/30 transition-colors"
                >
                  <span>{primaryLabel}</span>
                  <ArrowUpRight className="w-4 h-4 text-white" />
                </Link>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} transition={SPRING_LIFT}>
                {isSecondaryExternal ? (
                  <a
                    href={secondaryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 h-11 sm:h-12 px-5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm backdrop-blur-md transition-colors"
                  >
                    <FileDown className="w-4 h-4 text-sky-300" />
                    <span>{secondaryLabel}</span>
                  </a>
                ) : (
                  <Link
                    href={secondaryHref}
                    className="inline-flex items-center justify-center gap-2 h-11 sm:h-12 px-5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm backdrop-blur-md transition-colors"
                  >
                    <FileText className="w-4 h-4 text-sky-300" />
                    <span>{secondaryLabel}</span>
                  </Link>
                )}
              </motion.div>

              {!secondaryHref.includes("#templates") && (
                <Link
                  href="/submissions#templates"
                  className="inline-flex items-center gap-1 px-2 py-2 text-xs sm:text-sm font-semibold text-sky-300 hover:text-white transition-colors group"
                >
                  <span>LaTeX &amp; Word Templates</span>
                  <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              )}
            </div>
          </div>

          {/* RIGHT 5 COLUMNS: Interactive CFP Quick-Apply & Live Deadline Card */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl bg-[#091E36]/90 border border-white/15 backdrop-blur-xl p-5 sm:p-6 shadow-2xl overflow-hidden">
              <BorderBeam size={110} duration={9} colorFrom="#38bdf8" colorTo="#0284c7" />

              {/* Top Deadline Header */}
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300 block">
                    Full Paper Submission
                  </span>
                  <div className="text-lg sm:text-xl font-extrabold text-white mt-0.5 font-mono">
                    April 08, 2027
                  </div>
                  <span className="text-[11.5px] text-slate-300">
                    Proposals due Feb 15, 2027 • 23:59 AoE
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleSaveDeadlineIcs}
                  title="Add deadline to calendar"
                  className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-lg bg-white/10 hover:bg-white/18 border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer shrink-0"
                >
                  <CalendarPlus className="w-3.5 h-3.5 text-sky-300" />
                  <span>Save .ics</span>
                </button>
              </div>

              {/* Live Digital Odometer Readout */}
              <div className="grid grid-cols-4 gap-2 py-4 border-b border-white/10">
                {[
                  { label: "Days", val: countdown ? String(countdown.days) : "—" },
                  {
                    label: "Hours",
                    val: countdown ? String(countdown.hours).padStart(2, "0") : "—",
                  },
                  {
                    label: "Mins",
                    val: countdown ? String(countdown.mins).padStart(2, "0") : "—",
                  },
                  {
                    label: "Secs",
                    val: countdown ? String(countdown.secs).padStart(2, "0") : "—",
                  },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-xl bg-[#051324]/85 border border-white/10 py-2.5 px-2 text-center"
                  >
                    <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-white leading-none">
                      {unit.val}
                    </div>
                    <div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* 3 Clickable CFP Pillars (Matching Official CFP PDF Page 1) */}
              <div className="pt-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300">
                    Select a Technical Pillar to Explore Topics
                  </span>
                  <span className="font-mono text-sky-300 font-bold">69 Topics</span>
                </div>

                <div className="space-y-1.5">
                  {PILLAR_LINKS.map((p) => {
                    const Icon = p.icon;
                    return (
                      <Link
                        key={p.code}
                        href={p.href}
                        className="group flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.11] border border-white/10 hover:border-white/25 transition-all"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border shrink-0",
                              p.badgeBg
                            )}
                          >
                            {p.code}
                          </span>
                          <Icon className="w-3.5 h-3.5 text-slate-300 shrink-0 hidden sm:block" />
                          <span className="text-xs sm:text-[13px] font-semibold text-white truncate">
                            {p.name}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11.5px] font-mono text-slate-300 group-hover:text-white shrink-0">
                          <span>{p.count}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-sky-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Chapter Switcher (layoutId Spring Tabs) */}
        {slides.length > 1 && (
          <div className="mt-7 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <LayoutGroup id="hero-chapters">
              <div className="inline-flex flex-wrap items-center gap-1.5">
                {slides.map((s, idx) => {
                  const isActive = idx === activeIdx;
                  const label = CHAPTER_LABELS[idx] || `0${idx + 1} ${s.title}`;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setCurrentSlide(idx)}
                      className={cn(
                        "relative z-10 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer",
                        isActive ? "text-white" : "text-slate-300 hover:text-white"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="hero-active-chapter"
                          transition={SPRING_PILL}
                          className="absolute inset-0 -z-10 rounded-lg bg-[#115eff] shadow-sm shadow-[#115eff]/35"
                        />
                      )}
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            <div className="hidden sm:flex items-center gap-3 text-xs text-slate-300">
              <span>Proceedings Indexed:</span>
              <span className="font-semibold text-white">IEEE Xplore®</span>
              <span className="text-white/30">•</span>
              <span className="font-semibold text-white">Scopus</span>
              <span className="text-white/30">•</span>
              <span className="font-semibold text-white">EI Compendex</span>
              <span className="text-white/30">•</span>
              <span className="font-semibold text-white">Web of Science</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default HeroCarousel;
