"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, LayoutGroup } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  FileDown,
  FileText,
  CalendarClock,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  subItemAttr,
  useActiveBuilderSubIndex,
} from "@/modules/website-builder/utils/sub-item-path";
import {
  SPRING_PILL,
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

export interface HeroQuickLinkItem {
  label: string;
  mobileLabel?: string;
  href: string;
  iconType?: "layers" | "file" | "download";
  highlight?: boolean;
}

export const DEFAULT_HERO_QUICK_LINKS: HeroQuickLinkItem[] = [
  {
    label: "69 CFP Topics",
    mobileLabel: "69 Topics",
    href: "#tracks",
    iconType: "layers",
    highlight: false,
  },
  {
    label: "LaTeX & Word Templates",
    mobileLabel: "Templates",
    href: "#templates",
    iconType: "file",
    highlight: false,
  },
  {
    label: "Official CFP PDF",
    mobileLabel: "CFP PDF",
    href: "/cfp-ieee-smc-2027.pdf",
    iconType: "download",
    highlight: true,
  },
];

export const DEFAULT_CAROUSEL_SLIDES: CarouselSlide[] = [
  {
    id: 1,
    badge: "Flagship IEEE Global Conference",
    title: "IEEE SMC 2027",
    highlight: "Human-AI Symbiosis",
    subtitle:
      "2027 IEEE International Conference on Systems, Man, and Cybernetics • October 6–10, 2027",
    image: "/carousel/hero-desktop-smc2027.png",
    mobileImage: "/carousel/hero-mobile-smc2027.jpg",
    primaryAction: {
      label: "Submit Paper",
      href: "/submissions",
    },
    secondaryAction: {
      label: "Official CFP PDF",
      href: "/cfp-ieee-smc-2027.pdf",
    },
  },
];

const DEFAULT_AUTOPLAY_DURATION = 7;

export interface HeroCarouselProps {
  slides?: CarouselSlide[];
  autoplayDuration?: number;
  showOverlayText?: boolean;
  showIndicators?: boolean;
  showQuickBar?: boolean;
  quickDeadlineLabel?: string;
  quickMobileDeadlineLabel?: string;
  quickLinks?: HeroQuickLinkItem[];
  className?: string;
}

export function HeroCarousel({
  slides: slidesProp,
  autoplayDuration = DEFAULT_AUTOPLAY_DURATION,
  showOverlayText = false,
  showIndicators = false,
  showQuickBar = true,
  quickDeadlineLabel = "Paper Submission: Apr 08, 2027",
  quickMobileDeadlineLabel = "Full Paper: Apr 08, 2027",
  quickLinks,
  className,
}: HeroCarouselProps = {}) {
  const slides =
    slidesProp === undefined
      ? DEFAULT_CAROUSEL_SLIDES
      : Array.isArray(slidesProp)
        ? slidesProp
        : DEFAULT_CAROUSEL_SLIDES;

  const resolvedQuickLinks = Array.isArray(quickLinks)
    ? quickLinks
    : DEFAULT_HERO_QUICK_LINKS;

  const { prefersReduced, inBuilder } = useMotionSafe();
  const [requestedSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartRef = useRef<{ x: number; time: number } | null>(null);

  const builderSlideIdx = useActiveBuilderSubIndex("slides", slides.length);
  const activeIdx =
    builderSlideIdx !== null && slides.length > 0
      ? Math.max(0, Math.min(builderSlideIdx, slides.length - 1))
      : slides.length > 0
        ? Math.max(0, Math.min(requestedSlide, slides.length - 1))
        : 0;

  const activeSlide = slides[activeIdx] || DEFAULT_CAROUSEL_SLIDES[0];

  // Live countdown (days left) to Full Paper Deadline: April 08, 2027 23:59 AoE (UTC-12 -> Apr 09 11:59:59 UTC)
  const [daysLeft, setDaysLeft] = useState<number | null>(null);

  useEffect(() => {
    const targetUtc = Date.UTC(2027, 3, 9, 11, 59, 59);
    const update = () => {
      const days = Math.max(0, Math.floor((targetUtc - Date.now()) / 86_400_000));
      setDaysLeft(days);
    };
    update();
    const timerId = window.setInterval(update, 60_000);
    return () => window.clearInterval(timerId);
  }, []);

  const nextSlide = useCallback(() => {
    if (slides.length <= 1) return;
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    if (slides.length <= 1) return;
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1 || isPaused || prefersReduced || inBuilder) return;
    const intervalSec = Math.max(3, autoplayDuration);
    const id = window.setInterval(nextSlide, intervalSec * 1000);
    return () => window.clearInterval(id);
  }, [slides.length, isPaused, prefersReduced, inBuilder, autoplayDuration, nextSlide]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartRef.current = { x: e.touches[0].clientX, time: Date.now() };
    setIsPaused(true);
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (!touchStartRef.current) return;
      const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
      const dt = Math.max(1, Date.now() - touchStartRef.current.time);
      const velocity = Math.abs(dx) / dt;

      if (Math.abs(dx) > 40 || velocity > 0.3) {
        if (dx < 0) nextSlide();
        else prevSlide();
      }
      touchStartRef.current = null;
      setIsPaused(false);
    },
    [nextSlide, prevSlide]
  );

  const handleQuickLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (typeof document === "undefined" || !href.startsWith("#")) return;
    const id = href.slice(1);
    const targetEl = document.getElementById(id);
    if (targetEl) {
      e.preventDefault();
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", href);
      }
      targetEl.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
    } else if (id === "tracks" || id === "templates") {
      e.preventDefault();
      window.location.href = `/submissions${href}`;
    }
  };

  const shouldShowOverlay = Boolean(showOverlayText);

  const rawSecondaryHref = activeSlide?.secondaryAction?.href?.trim();
  const cfpPdfHref =
    rawSecondaryHref && rawSecondaryHref !== "/CFP - IEEE SMC 2027.pdf"
      ? rawSecondaryHref
      : "/cfp-ieee-smc-2027.pdf";

  const countdownBadgeLabel =
    daysLeft !== null ? `${daysLeft}d left` : "Apr 08";

  return (
    <div
      className={cn(
        "relative z-20 w-full flex flex-col bg-white",
        className
      )}
    >
      {/* 1. Clean 100% Clarity Hero Banner Stage */}
      <section
        aria-label="IEEE SMC 2027 Conference Hero Banner"
        {...(slides.length > 0 ? subItemAttr(["slides", activeIdx]) : {})}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full overflow-hidden bg-[#E8EFF5] hero-carousel-height select-none group/carousel"
      >
        {slides.map((slide, index) => {
          const desktopSrc = slide.image || DEFAULT_CAROUSEL_SLIDES[0].image;
          const mobileSrc = slide.mobileImage?.trim() || "";
          const isUnoptimizedDesktop = /^(?:\/api\/|https?:\/\/|blob:|data:)/i.test(
            desktopSrc
          );
          const isUnoptimizedMobile = mobileSrc
            ? /^(?:\/api\/|https?:\/\/|blob:|data:)/i.test(mobileSrc)
            : false;
          const isCurrent = index === activeIdx;

          return (
            <motion.div
              key={`${slide.id}-${index}`}
              initial={false}
              animate={{
                opacity: isCurrent ? 1 : 0,
                scale: isCurrent ? 1 : 1.015,
              }}
              transition={{
                duration: prefersReduced ? 0 : 0.55,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                zIndex: isCurrent ? 2 : 1,
                pointerEvents: isCurrent ? "auto" : "none",
              }}
              className="absolute inset-0 overflow-hidden"
            >
              <Image
                src={desktopSrc}
                alt={
                  slide.title
                    ? `${slide.title} — IEEE SMC 2027 Ho Chi Minh City`
                    : "IEEE SMC 2027 Official Hero Banner"
                }
                fill
                priority={index === 0}
                quality={90}
                unoptimized={isUnoptimizedDesktop}
                sizes={mobileSrc ? "(min-width: 768px) 100vw, 1px" : "100vw"}
                className={cn(
                  "object-cover object-center",
                  mobileSrc ? "hidden md:block" : ""
                )}
              />
              {mobileSrc && (
                <Image
                  src={mobileSrc}
                  alt={
                    slide.title
                      ? `${slide.title} — IEEE SMC 2027 Ho Chi Minh City`
                      : "IEEE SMC 2027 Official Mobile Hero Banner"
                  }
                  fill
                  priority={index === 0}
                  quality={90}
                  unoptimized={isUnoptimizedMobile}
                  sizes="(max-width: 767px) 100vw, 1px"
                  className="object-cover object-bottom scale-[1.018] origin-bottom block md:hidden"
                />
              )}

              {shouldShowOverlay && (
                <div className="absolute inset-0 bg-gradient-to-r from-[#003D99]/85 via-[#03406B]/50 to-transparent pointer-events-none" />
              )}
            </motion.div>
          );
        })}

        {/* Optional Narrative Overlay */}
        {shouldShowOverlay && activeSlide && (
          <div className="absolute inset-0 z-10 pointer-events-none flex items-center">
            <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)]">
              <div className="max-w-2xl space-y-3 sm:space-y-4 pointer-events-auto">
                {activeSlide.badge && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#023051] border border-white/30 text-xs font-bold text-white shadow-xs">
                    {activeSlide.badge}
                  </span>
                )}
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08] drop-shadow-sm">
                  {activeSlide.title}
                  {activeSlide.highlight && (
                    <span className="block text-white/90 text-xl sm:text-3xl font-bold mt-1">
                      {activeSlide.highlight}
                    </span>
                  )}
                </h1>
                {activeSlide.subtitle && (
                  <p className="text-sm sm:text-base text-white/95 max-w-xl leading-relaxed drop-shadow-xs">
                    {activeSlide.subtitle}
                  </p>
                )}
                <div className="pt-1 flex flex-wrap items-center gap-3">
                  {activeSlide.primaryAction?.label && (
                    <Link
                      href={activeSlide.primaryAction.href || "/submissions"}
                      className="inline-flex items-center justify-center gap-2 h-11 px-6 bg-[#023051] hover:bg-[#03406B] text-white font-bold text-sm rounded-xl shadow-md transition-colors"
                    >
                      <span>{activeSlide.primaryAction.label}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                  {activeSlide.secondaryAction?.label && (
                    <a
                      href={cfpPdfHref}
                      target={cfpPdfHref.endsWith(".pdf") ? "_blank" : undefined}
                      rel={
                        cfpPdfHref.endsWith(".pdf")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="inline-flex items-center justify-center gap-2 h-11 px-5 bg-white/95 hover:bg-white text-[#023051] font-bold text-sm rounded-xl shadow-sm transition-colors"
                    >
                      <span>{activeSlide.secondaryAction.label}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Multi-Slide Controls & Active-Blue Pill Indicators */}
        {(slides.length > 1 || (showIndicators && slides.length > 0)) && (
          <div className="absolute inset-x-0 bottom-3 sm:bottom-5 z-20 pointer-events-none">
            <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)] flex items-center justify-between gap-3">
              {(showIndicators || slides.length > 1) && (
                <LayoutGroup id="hero-slide-indicators">
                  <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-[#023051]/20 backdrop-blur-md px-2.5 py-1.5 shadow-sm">
                    {slides.map((s, idx) => {
                      const isActive = idx === activeIdx;
                      return (
                        <button
                          key={`${s.id}-dot-${idx}`}
                          type="button"
                          {...subItemAttr(["slides", idx])}
                          onClick={() => {
                            setIsPaused(true);
                            setCurrentSlide(idx);
                          }}
                          aria-label={`Go to slide ${idx + 1}`}
                          className="relative h-2.5 flex items-center justify-center cursor-pointer"
                        >
                          {isActive ? (
                            <motion.span
                              layoutId="hero-active-dot"
                              transition={SPRING_PILL}
                              className="block w-6 h-2 rounded-full bg-[#023051]"
                            />
                          ) : (
                            <span className="block w-2 h-2 rounded-full bg-[#023051]/30 hover:bg-[#023051]/60 transition-colors" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </LayoutGroup>
              )}

              {slides.length > 1 && (
                <div className="pointer-events-auto ml-auto flex items-center gap-1.5 opacity-95 sm:opacity-0 sm:group-hover/carousel:opacity-100 transition-opacity duration-200">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPaused(true);
                      prevSlide();
                    }}
                    aria-label="Previous slide"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-[#023051] text-[#023051] hover:text-white border border-[#023051]/20 shadow-md backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPaused(true);
                      nextSlide();
                    }}
                    aria-label="Next slide"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-[#023051] text-[#023051] hover:text-white border border-[#023051]/20 shadow-md backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 2. Editable Quick-Apply Strip */}
      {showQuickBar && (
        <div className="w-full bg-white border-b border-slate-200/90 shadow-2xs">
          <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)]">
            {/* Desktop (md+): Single clean horizontal row */}
            <div className="hidden md:flex md:items-center md:justify-between gap-4 py-2.5">
              <div className="inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap">
                {quickDeadlineLabel && (
                  <span className="inline-flex items-center gap-1.5 text-xs lg:text-[13px] font-semibold text-[#023051]">
                    <CalendarClock className="w-3.5 h-3.5 text-[#023051] shrink-0" />
                    <span>{quickDeadlineLabel}</span>
                  </span>
                )}
                <span
                  aria-live="off"
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#023051] text-white tabular-nums text-[11px] font-bold leading-tight shadow-2xs"
                >
                  {countdownBadgeLabel}
                </span>
              </div>

              <div className="flex items-center gap-2 lg:gap-2.5 shrink-0">
                {resolvedQuickLinks.map((item, idx) => {
                  const Icon =
                    item.iconType === "download"
                      ? FileDown
                      : item.iconType === "file"
                        ? FileText
                        : Layers;
                  const resolvedHref =
                    item.iconType === "download" &&
                    item.href === "/cfp-ieee-smc-2027.pdf"
                      ? cfpPdfHref
                      : item.href || "#";
                  const isNewTab =
                    resolvedHref.endsWith(".pdf") ||
                    resolvedHref.startsWith("http");

                  return (
                    <a
                      key={idx}
                      {...subItemAttr(["quickLinks", idx])}
                      href={resolvedHref}
                      onClick={(e) => handleQuickLinkClick(e, resolvedHref)}
                      target={isNewTab ? "_blank" : undefined}
                      rel={isNewTab ? "noopener noreferrer" : undefined}
                      className={
                        item.highlight
                          ? "inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#E8EFF5]/75 hover:bg-[#E8EFF5] border border-[#023051]/25 text-[#023051] text-xs font-bold whitespace-nowrap transition-colors"
                          : "inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#F8FAFC] hover:bg-[#E8EFF5] border border-[#023051]/20 hover:border-[#023051]/40 text-[#023051] hover:text-[#023051] text-xs font-semibold whitespace-nowrap transition-colors"
                      }
                    >
                      <Icon className="w-3.5 h-3.5 text-[#023051] shrink-0" />
                      <span>{item.label}</span>
                      {item.iconType === "layers" && (
                        <ArrowUpRight className="w-3 h-3 text-[#023051]/80 shrink-0" />
                      )}
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Mobile (< md): Clean structured 2-row layout */}
            <div className="md:hidden py-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                {quickMobileDeadlineLabel && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#023051] tracking-tight whitespace-nowrap">
                    <CalendarClock className="w-3.5 h-3.5 text-[#023051] shrink-0" />
                    <span>{quickMobileDeadlineLabel}</span>
                  </span>
                )}
                <span
                  aria-live="off"
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#023051] text-white tabular-nums text-[11px] font-bold leading-tight shrink-0"
                >
                  {countdownBadgeLabel}
                </span>
              </div>

              {resolvedQuickLinks.length > 0 && (
                <div className="grid grid-cols-3 gap-1.5">
                  {resolvedQuickLinks.map((item, idx) => {
                    const Icon =
                      item.iconType === "download"
                        ? FileDown
                        : item.iconType === "file"
                          ? FileText
                          : Layers;
                    const resolvedHref =
                      item.iconType === "download" &&
                      item.href === "/cfp-ieee-smc-2027.pdf"
                        ? cfpPdfHref
                        : item.href || "#";
                    const isNewTab =
                      resolvedHref.endsWith(".pdf") ||
                      resolvedHref.startsWith("http");

                    return (
                      <a
                        key={idx}
                        {...subItemAttr(["quickLinks", idx])}
                        href={resolvedHref}
                        onClick={(e) => handleQuickLinkClick(e, resolvedHref)}
                        target={isNewTab ? "_blank" : undefined}
                        rel={isNewTab ? "noopener noreferrer" : undefined}
                        className={
                          item.highlight
                            ? "inline-flex items-center justify-center gap-1 h-7 px-2 rounded-md bg-[#E8EFF5]/80 active:bg-[#E8EFF5] border border-[#023051]/25 text-[#023051] text-[11.5px] font-bold whitespace-nowrap transition-colors"
                            : "inline-flex items-center justify-center gap-1 h-7 px-2 rounded-md bg-[#F8FAFC] active:bg-[#E8EFF5] border border-[#023051]/20 text-[#023051] text-[11.5px] font-semibold whitespace-nowrap transition-colors"
                        }
                      >
                        <Icon className="w-3 h-3 text-[#023051] shrink-0" />
                        <span>{item.mobileLabel || item.label}</span>
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HeroCarousel;
