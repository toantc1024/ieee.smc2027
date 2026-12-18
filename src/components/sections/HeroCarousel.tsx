"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Cpu,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  subItemAttr,
  useActiveBuilderSubIndex,
} from "@/modules/website-builder/utils/sub-item-path";
import {
  SPRING_LIFT,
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
      label: "CFP PDF",
      href: "/CFP - IEEE SMC 2027.pdf",
    },
  },
];

const DEFAULT_AUTOPLAY_DURATION = 7;

export interface HeroCarouselProps {
  slides?: CarouselSlide[];
  autoplayDuration?: number;
  showOverlayText?: boolean;
  showIndicators?: boolean;
  className?: string;
}

const QUICK_PILLARS = [
  { label: "Systems", pillarId: "systems", icon: Layers },
  { label: "Cybernetics", pillarId: "cybernetics", icon: Cpu },
  { label: "Human-Machine", pillarId: "humans", icon: Users },
] as const;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function isOfficialBannerImage(src: string): boolean {
  return (
    src.includes("hero-desktop-smc2027") ||
    src.includes("hero-mobile-smc2027") ||
    src.includes("Bìa Web IEEE SMC 2027")
  );
}

export function HeroCarousel({
  slides: slidesProp,
  autoplayDuration = DEFAULT_AUTOPLAY_DURATION,
  showOverlayText = false,
  showIndicators = false,
  className,
}: HeroCarouselProps = {}) {
  const router = useRouter();
  const slides =
    Array.isArray(slidesProp) && slidesProp.length > 0
      ? slidesProp
      : DEFAULT_CAROUSEL_SLIDES;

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

  // Live countdown to Full Paper Deadline: April 08, 2027 23:59 AoE (UTC-12 -> Apr 09 11:59:59 UTC)
  const [countdown, setCountdown] = useState<{
    days: number;
    hours: number;
  } | null>(null);

  useEffect(() => {
    const targetUtc = Date.UTC(2027, 3, 9, 11, 59, 59);
    const update = () => {
      const diff = Math.max(0, targetUtc - Date.now());
      const days = Math.floor(diff / 86_400_000);
      const hours = Math.floor((diff % 86_400_000) / 3_600_000);
      setCountdown({ days, hours });
    };
    update();
    const timerId = window.setInterval(update, 30_000);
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

  const handlePillarJump = (
    e: React.MouseEvent<HTMLAnchorElement>,
    pillarId?: string
  ) => {
    if (typeof document === "undefined") return;
    const tracksEl = document.getElementById("tracks");
    if (tracksEl) {
      e.preventDefault();
      if (pillarId && typeof window !== "undefined") {
        window.history.replaceState(null, "", `?pillar=${pillarId}#tracks`);
        window.dispatchEvent(new PopStateEvent("popstate"));
      }
      tracksEl.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
    } else {
      e.preventDefault();
      const target = pillarId
        ? `/submissions?pillar=${pillarId}#tracks`
        : "/submissions#tracks";
      router.push(target);
    }
  };

  const handleTemplatesJump = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (typeof document === "undefined") return;
    const templatesEl = document.getElementById("templates");
    if (!templatesEl) {
      e.preventDefault();
      router.push("/submissions#templates");
    }
  };

  const activeDesktopSrc =
    activeSlide.image || DEFAULT_CAROUSEL_SLIDES[0].image;
  const shouldShowOverlay =
    Boolean(showOverlayText) && !isOfficialBannerImage(activeDesktopSrc);

  const rawPrimaryHref = activeSlide.primaryAction?.href?.trim() || "/submissions";
  const primaryCtaHref =
    rawPrimaryHref === "/#cfp" ? "#cfp" : rawPrimaryHref;
  const rawPrimaryLabel = activeSlide.primaryAction?.label?.trim();
  const primaryCtaLabel =
    !rawPrimaryLabel || rawPrimaryLabel === "Call for Papers"
      ? "Submit Paper"
      : rawPrimaryLabel;

  const rawSecondaryHref = activeSlide.secondaryAction?.href?.trim();
  const cfpPdfHref =
    rawSecondaryHref && rawSecondaryHref.toLowerCase().endsWith(".pdf")
      ? rawSecondaryHref
      : "/CFP - IEEE SMC 2027.pdf";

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
        {...subItemAttr(["slides", activeIdx])}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full overflow-hidden bg-[#EBF3FF] hero-carousel-height select-none group/carousel"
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
          const slideAllowsOverlay =
            Boolean(showOverlayText) && !isOfficialBannerImage(desktopSrc);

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
              className="absolute inset-0"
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
                  className="object-cover object-center block md:hidden"
                />
              )}

              {slideAllowsOverlay && (
                <div className="absolute inset-0 bg-gradient-to-r from-[#003D99]/85 via-[#0052CC]/50 to-transparent pointer-events-none" />
              )}
            </motion.div>
          );
        })}

        {/* Optional Narrative Overlay (Disabled by default & suppressed on official hero artwork) */}
        {shouldShowOverlay && (
          <div className="absolute inset-0 z-10 pointer-events-none flex items-center">
            <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)]">
              <div className="max-w-2xl space-y-3 sm:space-y-4 pointer-events-auto">
                {activeSlide.badge && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#0066FF] border border-white/30 text-xs font-bold text-white shadow-xs">
                    {activeSlide.badge}
                  </span>
                )}
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08] drop-shadow-sm">
                  {activeSlide.title}
                  {activeSlide.highlight && (
                    <span className="block text-sky-100 text-xl sm:text-3xl font-bold mt-1">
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
                  {activeSlide.primaryAction && (
                    <Link
                      href={activeSlide.primaryAction.href || "/submissions"}
                      className="inline-flex items-center justify-center gap-2 h-11 px-6 bg-[#0066FF] hover:bg-[#0052CC] text-white font-bold text-sm rounded-xl shadow-md transition-colors"
                    >
                      <span>{activeSlide.primaryAction.label || "Submit Paper"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                  {activeSlide.secondaryAction && (
                    <a
                      href={activeSlide.secondaryAction.href || "/CFP - IEEE SMC 2027.pdf"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 h-11 px-5 bg-white/95 hover:bg-white text-[#0066FF] font-bold text-sm rounded-xl shadow-sm transition-colors"
                    >
                      <span>{activeSlide.secondaryAction.label || "CFP PDF"}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Multi-Slide Controls & Active-Blue Pill Indicators */}
        {slides.length > 1 && (
          <div className="absolute inset-x-0 bottom-3 sm:bottom-5 z-20 pointer-events-none">
            <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)] flex items-center justify-between gap-3">
              {(showIndicators || slides.length > 1) && (
                <LayoutGroup id="hero-slide-indicators">
                  <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-[#0066FF]/20 backdrop-blur-md px-2.5 py-1.5 shadow-sm">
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
                              className="block w-6 h-2 rounded-full bg-[#0066FF]"
                            />
                          ) : (
                            <span className="block w-2 h-2 rounded-full bg-[#0066FF]/30 hover:bg-[#0066FF]/60 transition-colors" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </LayoutGroup>
              )}

              <div className="pointer-events-auto ml-auto flex items-center gap-1.5 opacity-95 sm:opacity-0 sm:group-hover/carousel:opacity-100 transition-opacity duration-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsPaused(true);
                    prevSlide();
                  }}
                  aria-label="Previous slide"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-[#0066FF] text-[#0066FF] hover:text-white border border-[#0066FF]/20 shadow-md backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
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
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-[#0066FF] text-[#0066FF] hover:text-white border border-[#0066FF]/20 shadow-md backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2. Crisp White + Vibrant Active Blue (#0066FF) CFP Quick-Apply Bar */}
      <div className="w-full bg-white border-b border-slate-200/90 shadow-xs">
        <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)] py-3 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2.5 xl:gap-4">
          {/* Left: Vibrant Active-Blue Live Deadline Badge + Countdown Pill */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-full bg-[#EBF3FF] border border-[#0066FF]/20 text-[#0066FF]">
              <CalendarClock className="w-3.5 h-3.5 text-[#0066FF] shrink-0" />
              <span className="text-xs font-bold tracking-tight">
                Full Paper: Apr 08, 2027
              </span>
              <span
                aria-live="off"
                className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#0066FF] text-white font-mono tabular-nums text-[11px] font-bold leading-none"
              >
                {countdown
                  ? `${countdown.days}d : ${pad2(countdown.hours)}h`
                  : "—d : —h"}
              </span>
            </div>
          </div>

          {/* Middle: 3 Clickable Pillar Chips + 69 CFP Topics */}
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <a
                  key={pillar.pillarId}
                  href="#tracks"
                  onClick={(e) => handlePillarJump(e, pillar.pillarId)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F5F9FF] hover:bg-[#EBF3FF] border border-[#0066FF]/15 hover:border-[#0066FF]/35 text-xs font-semibold text-slate-700 hover:text-[#0066FF] transition-colors"
                >
                  <Icon className="w-3.5 h-3.5 text-[#0066FF] shrink-0" />
                  <span>{pillar.label}</span>
                </a>
              );
            })}
            <a
              href="#tracks"
              onClick={(e) => handlePillarJump(e)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF3FF]/75 hover:bg-[#EBF3FF] text-[#0066FF] text-xs font-bold transition-colors"
            >
              <span>69 CFP Topics</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Right: Submit Paper Primary CTA + CFP PDF + Templates */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <motion.div
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={SPRING_LIFT}
            >
              <Link
                href={primaryCtaHref}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-xs shadow-[#0066FF]/25 transition-colors"
              >
                <span>{primaryCtaLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>

            <a
              href={cfpPdfHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#EBF3FF]/70 hover:bg-[#EBF3FF] border border-[#0066FF]/20 text-[#0066FF] text-xs font-bold transition-colors"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>CFP PDF</span>
            </a>

            <a
              href="#templates"
              onClick={handleTemplatesJump}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg bg-slate-50 hover:bg-[#EBF3FF]/60 border border-slate-200 hover:border-[#0066FF]/25 text-slate-700 hover:text-[#0066FF] text-xs font-semibold transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-[#0066FF]" />
              <span>Templates</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroCarousel;
