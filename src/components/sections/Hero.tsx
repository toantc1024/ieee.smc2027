"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  ArrowUpRight,
  Layers,
  MapPin,
  ChevronLeft,
  ChevronRight,
  FileDown,
  FileText,
} from "lucide-react";
import { CONFERENCE_INFO } from "@/data/conference";

interface HeroSlide {
  id: string;
  tabNumber: string;
  tabLabel: string;
  badge: string;
  title: string;
  subtitle: string;
  highlight: string;
  bgImage: string;
  primaryCta: {
    label: string;
    href: string;
    icon?: "file" | "map" | "tracks" | "download";
  };
  secondaryCta: {
    label: string;
    href: string;
    isExternal?: boolean;
  };
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "submissions",
    tabNumber: "01",
    tabLabel: "Call for Papers",
    badge: "Official CFP • Submissions Open",
    title: "IEEE SMC 2027",
    subtitle: "2027 IEEE International Conference on Systems, Man, and Cybernetics",
    highlight: "October 6–10, 2027 • Sheraton Saigon Grand Opera Hotel, Ho Chi Minh City, Vietnam",
    bgImage: "/images/convention_center.jpg",
    primaryCta: {
      label: "Call for Papers",
      href: "/submissions",
      icon: "file",
    },
    secondaryCta: {
      label: "Download CFP PDF",
      href: CONFERENCE_INFO.cfpPdfUrl,
      isExternal: true,
    },
  },
  {
    id: "theme",
    tabNumber: "02",
    tabLabel: "Conference Theme",
    badge: "Official Conference Theme",
    title: "Human-AI Symbiosis",
    subtitle: "“Engineering Intelligent, Autonomous, and Sustainable Futures”",
    highlight: "Advances in AI, robotics, digital twins, cyber-physical systems, and human-machine systems.",
    bgImage: "/images/convention_center.jpg",
    primaryCta: {
      label: "Explore Technical Tracks",
      href: "#tracks",
      icon: "tracks",
    },
    secondaryCta: {
      label: "Important Dates",
      href: "#dates",
    },
  },
  {
    id: "venue",
    tabNumber: "03",
    tabLabel: "Venue & Destination",
    badge: "Official Conference Venue",
    title: "Sheraton Saigon Grand Opera Hotel",
    subtitle: "88 Dong Khoi Street, District 1, Ho Chi Minh City, Vietnam",
    highlight: "Premier 5-star conference venue on historic Dong Khoi Street in central Ho Chi Minh City.",
    bgImage: "/images/convention_center.jpg",
    primaryCta: {
      label: "Venue & Travel Guide",
      href: "/travel",
      icon: "map",
    },
    secondaryCta: {
      label: "Vietnam e-Visa Portal",
      href: CONFERENCE_INFO.visaUrl,
      isExternal: true,
    },
  },
  {
    id: "indexing",
    tabNumber: "04",
    tabLabel: "IEEE Xplore® Indexing",
    badge: "Publication & Review Standards",
    title: "Published in IEEE Xplore®",
    subtitle: "Proceedings eligible for IEEE Xplore® Digital Library inclusion upon quality review.",
    highlight: "Indexed in Scopus, EI Compendex, and Web of Science following presentation.",
    bgImage: "/images/convention_center.jpg",
    primaryCta: {
      label: "Author Guidelines",
      href: "/submissions",
      icon: "file",
    },
    secondaryCta: {
      label: "April 08 Deadline",
      href: "#dates",
    },
  },
];

export function Hero() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(interval);
  }, [isPaused]);

  const nextSlide = useCallback(() => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  const currentSlide = HERO_SLIDES[activeSlide];

  return (
    <section
      className="relative w-full overflow-hidden bg-[#00629B] text-white min-h-[420px] sm:min-h-[480px] flex flex-col justify-between border-b border-[#D4E4F2]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {HERO_SLIDES.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === activeSlide ? "opacity-100 z-0" : "opacity-0 pointer-events-none z-0"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slide.bgImage}
            alt={slide.title}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#004B87]/85 via-[#00629B]/55 to-[#00629B]/20" />
        </div>
      ))}

      <div className="relative z-10 w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)] py-10 sm:py-14 flex flex-col grow justify-center">
        <div className="max-w-2xl lg:max-w-3xl flex flex-col items-start justify-center text-left space-y-3">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded bg-white/15 border border-white/25 text-xs font-semibold uppercase tracking-wider text-white">
            {currentSlide.badge}
          </span>
          <div className="space-y-1">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.12]">
              {currentSlide.title}
            </h1>
            <p className="text-base sm:text-lg font-semibold text-sky-100 leading-snug">
              {currentSlide.subtitle}
            </p>
          </div>

          <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-2xl">
            {currentSlide.highlight}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <a
              href={currentSlide.primaryCta.href}
              target={currentSlide.primaryCta.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 h-10 sm:h-11 px-5 bg-white hover:bg-[#EBF4FB] text-[#004B87] font-bold text-sm rounded-md transition-colors shadow-xs group"
            >
              {currentSlide.primaryCta.icon === "file" && (
                <FileText className="w-4 h-4 text-[#00629B] shrink-0" />
              )}
              {currentSlide.primaryCta.icon === "tracks" && (
                <Layers className="w-4 h-4 text-[#00629B] shrink-0" />
              )}
              {currentSlide.primaryCta.icon === "map" && (
                <MapPin className="w-4 h-4 text-[#00629B] shrink-0" />
              )}
              {currentSlide.primaryCta.icon === "download" && (
                <FileDown className="w-4 h-4 text-[#00629B] shrink-0" />
              )}
              <span>{currentSlide.primaryCta.label}</span>
              <ArrowUpRight className="w-4 h-4 text-[#00629B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>

            <a
              href={currentSlide.secondaryCta.href}
              target={currentSlide.secondaryCta.isExternal ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center h-10 sm:h-11 px-5 bg-white/15 hover:bg-white/25 backdrop-blur-xs border border-white/30 text-white font-semibold text-sm rounded-md transition-colors gap-1.5"
            >
              <span>{currentSlide.secondaryCta.label}</span>
              {currentSlide.secondaryCta.isExternal && <ArrowUpRight className="w-3.5 h-3.5 opacity-80" />}
            </a>
          </div>
        </div>

        <div className="absolute bottom-5 right-[var(--site-px)] lg:right-[var(--site-px-lg)] flex items-center gap-1.5 z-20">
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous Slide"
            className="w-8.5 h-8.5 bg-white/15 hover:bg-white hover:text-[#00629B] text-white rounded-md flex items-center justify-center transition-colors cursor-pointer border border-white/25"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next Slide"
            className="w-8.5 h-8.5 bg-white/15 hover:bg-white hover:text-[#00629B] text-white rounded-md flex items-center justify-center transition-colors cursor-pointer border border-white/25"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
