"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Play, Cpu, Compass, Plane } from "lucide-react";
import { ProgressiveImage } from "@/components/ui/ProgressiveImage";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import {
  MotionPillTabs,
  ViewportReveal,
  SPRING_LIFT,
} from "@/components/motion/motion-primitives";

export interface VideoHighlightItem {
  iconType?: "cpu" | "compass" | "plane";
  title: string;
  description: string;
}

export const DEFAULT_VIDEO_HIGHLIGHTS: VideoHighlightItem[] = [
  {
    iconType: "cpu",
    title: "Southeast Asia's Engineering & AI Ecosystem",
    description: "Hosted by HCM-UTE alongside leading R&D labs and universities",
  },
  {
    iconType: "compass",
    title: "Heritage Boulevards & Culinary Culture",
    description: "Historic landmarks, Saigon Riverfront, and iconic street cuisine",
  },
  {
    iconType: "plane",
    title: "Seamless International Gateway",
    description: "7 km • ~25 min from Tan Son Nhat International Airport",
  },
];

export interface ConferenceVideoProps {
  badge?: string;
  title?: string;
  subtitle?: string;
  posterImage?: string;
  viewDetailsUrl?: string;
  videoUrl?: string;
  qqVideoVid?: string;
  venueName?: string;
  location?: string;
  cardTitle?: string;
  cardDescription?: string;
  highlights?: VideoHighlightItem[];
  buttonLabel?: string;
  youtubeTabLabel?: string;
  qqTabLabel?: string;
}

function formatYouTubeEmbedUrl(url?: string): string {
  if (!url) return "https://www.youtube.com/embed/vTwRHpRNtls";
  if (url.includes("youtube.com/embed/")) return url;

  const youtuBeMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]+)/);
  if (youtuBeMatch) return `https://www.youtube.com/embed/${youtuBeMatch[1]}`;

  const watchMatch = url.match(/[?&]v=([a-zA-Z0-9_-]+)/);
  if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}`;

  return url;
}

export function ConferenceVideo({
  title = "Host City: Ho Chi Minh City, Vietnam",
  subtitle = "Dynamic innovation hub in Southeast Asia welcoming global researchers in October 2027.",
  posterImage = "/images/hcmc_skyline.jpg",
  cardTitle = "Ho Chi Minh City • Innovation & Culture",
  cardDescription,
  highlights,
  venueName,
  viewDetailsUrl = "/travel",
  videoUrl = "https://www.youtube.com/embed/vTwRHpRNtls",
  qqVideoVid = "x3508h1k2m9",
  buttonLabel = "Explore Host City & Travel Guide",
  youtubeTabLabel = "YouTube",
  qqTabLabel = "QQ Video",
}: ConferenceVideoProps) {
  void venueName;
  const resolvedHighlights = Array.isArray(highlights)
    ? highlights
    : DEFAULT_VIDEO_HIGHLIGHTS;
  const [playerSource, setPlayerSource] = useState<"YOUTUBE" | "QQ_VIDEO">("YOUTUBE");
  const [isPlaying, setIsPlaying] = useState(false);

  const safeViewDetailsUrl = viewDetailsUrl || "/travel";
  const baseYoutube = formatYouTubeEmbedUrl(videoUrl);
  const autoplayYoutube = `${baseYoutube}${baseYoutube.includes("?") ? "&" : "?"}autoplay=1`;
  const qqEmbedUrl = `https://v.qq.com/txp/iframe/player.html?vid=${encodeURIComponent(
    qqVideoVid
  )}`;

  return (
    <SectionContainer id="video" fullWidthBg="bg-[#F8FAFC]">
      <ViewportReveal className="py-8 sm:py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5">
          <div className="space-y-1.5 max-w-3xl">
            <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold tracking-tight text-[#023051]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm sm:text-base text-slate-600">{subtitle}</p>
            )}
          </div>

          <MotionPillTabs
            groupId="conference-video-source"
            tabs={[
              { id: "YOUTUBE", label: youtubeTabLabel },
              { id: "QQ_VIDEO", label: qqTabLabel },
            ]}
            activeId={playerSource}
            onChange={(id) => {
              setPlayerSource(id);
              setIsPlaying(true);
            }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Framed Cinema Poster Facade — Stretches Full Height To Align Top & Bottom Flush With Right Card */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="p-2.5 sm:p-3 bg-white border border-slate-200/90 rounded-2xl shadow-sm flex-1 flex flex-col">
              <div className="relative w-full flex-1 min-h-[240px] sm:min-h-[340px] lg:min-h-0 aspect-video lg:aspect-auto rounded-xl overflow-hidden border border-slate-200/80 bg-[#023051]">
                {isPlaying ? (
                  <iframe
                    key={playerSource}
                    src={playerSource === "QQ_VIDEO" ? qqEmbedUrl : autoplayYoutube}
                    title="Ho Chi Minh City Video Showcase"
                    className="w-full h-full absolute inset-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsPlaying(true)}
                    aria-label="Play Ho Chi Minh City showcase video"
                    className="group absolute inset-0 w-full h-full cursor-pointer text-left"
                  >
                    <ProgressiveImage
                      src={posterImage || "/images/hcmc_skyline.jpg"}
                      alt="Ho Chi Minh City Skyline"
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="group-hover:scale-[1.03] opacity-90"
                    />
                    <div className="absolute inset-0 z-[3] bg-gradient-to-t from-[#023051]/85 via-[#023051]/25 to-transparent" />
                    <div className="absolute inset-0 z-[4] flex items-center justify-center">
                      <motion.span
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.95 }}
                        transition={SPRING_LIFT}
                        className="w-16 h-16 rounded-full bg-white text-[#023051] shadow-2xl flex items-center justify-center"
                      >
                        <Play className="w-6 h-6 fill-current ml-0.5 text-[#023051]" />
                      </motion.span>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 z-[4] flex items-center justify-between text-white text-xs sm:text-sm font-semibold">
                      <span>Destination Showcase • Ho Chi Minh City</span>
                      <span className="px-2.5 py-1 rounded-md bg-[#023051]/80 border border-white/20">
                        Click to Play
                      </span>
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Complementary Innovation & Cultural Experience Card */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="p-5 sm:p-6 bg-white border border-slate-200/90 rounded-2xl shadow-sm flex flex-col justify-between h-full gap-4">
              <div className="space-y-3.5">
                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#023051] tracking-tight">
                    {cardTitle}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    {cardDescription ||
                      "Vietnam's economic and engineering capital pairs rapid AI and robotics growth with centuries of vibrant Saigon heritage."}
                  </p>
                </div>

                {resolvedHighlights.length > 0 && (
                  <div className="space-y-2.5">
                    {resolvedHighlights.map((hl, hIdx) => {
                      const Icon =
                        hl.iconType === "compass"
                          ? Compass
                          : hl.iconType === "plane"
                            ? Plane
                            : Cpu;
                      return (
                        <div
                          key={hIdx}
                          {...subItemAttr(["highlights", hIdx])}
                          className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70"
                        >
                          <div className="size-9 rounded-xl bg-[#023051] text-white shadow-2xs flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className="w-4.5 h-4.5 text-white" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-[#023051]">
                              {hl.title}
                            </div>
                            <div className="text-xs sm:text-sm text-slate-500 mt-0.5">
                              {hl.description}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {buttonLabel && (
                <Link
                  href={safeViewDetailsUrl}
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 bg-[#023051] hover:bg-[#03406B] text-white font-bold text-xs sm:text-sm rounded-xl transition-colors w-full shadow-xs"
                >
                  <span>{buttonLabel}</span>
                  <ArrowRight className="size-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default ConferenceVideo;
