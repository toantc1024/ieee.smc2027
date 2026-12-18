"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Play, Cpu, Compass, Plane } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import {
  MotionPillTabs,
  ViewportReveal,
  SPRING_LIFT,
} from "@/components/motion/motion-primitives";

export interface ConferenceVideoProps {
  badge?: string;
  title?: string;
  subtitle?: string;
  viewDetailsUrl?: string;
  videoUrl?: string;
  qqVideoVid?: string;
  venueName?: string;
  location?: string;
  cardTitle?: string;
  cardDescription?: string;
  buttonLabel?: string;
  youtubeTabLabel?: string;
  qqTabLabel?: string;
}

function formatYouTubeEmbedUrl(url?: string): string {
  if (!url) return "https://www.youtube.com/embed/vTwRHpRNtls";
  if (url.includes("jkNA1OPUhQk") || url.includes("I1UGApHrQKo")) {
    return "https://www.youtube.com/embed/vTwRHpRNtls";
  }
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
  cardTitle = "Ho Chi Minh City • Innovation & Culture",
  cardDescription,
  venueName,
  viewDetailsUrl = "/travel",
  videoUrl = "https://www.youtube.com/embed/vTwRHpRNtls",
  qqVideoVid = "x3508h1k2m9",
  buttonLabel = "Explore Host City & Travel Guide",
  youtubeTabLabel = "YouTube",
  qqTabLabel = "QQ Video",
}: ConferenceVideoProps) {
  void venueName;
  const resolvedCardTitle =
    !cardTitle || /At-a-Glance Delegate Logistics/i.test(cardTitle)
      ? "Ho Chi Minh City • Innovation & Culture"
      : cardTitle.replace(/\s*\(([^)]+)\)/g, " • $1");
  const [playerSource, setPlayerSource] = useState<"YOUTUBE" | "QQ_VIDEO">("YOUTUBE");
  const [isPlaying, setIsPlaying] = useState(false);

  const safeViewDetailsUrl =
    !viewDetailsUrl || viewDetailsUrl.includes("2026") || viewDetailsUrl === "#venue"
      ? "/travel"
      : viewDetailsUrl;
  const baseYoutube = formatYouTubeEmbedUrl(videoUrl);
  const autoplayYoutube = `${baseYoutube}${baseYoutube.includes("?") ? "&" : "?"}autoplay=1`;
  const qqEmbedUrl = `https://v.qq.com/txp/iframe/player.html?vid=${encodeURIComponent(
    qqVideoVid
  )}`;

  return (
    <SectionContainer id="video" fullWidthBg="bg-[#F8FAFC]">
      <ViewportReveal className="py-8 sm:py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-600">
                {subtitle}
              </p>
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
          {/* Lazy 16:9 Cinema Poster Facade */}
          <div className="lg:col-span-7">
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 shadow-md">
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
                  <Image
                    src="/images/hcmc_skyline.jpg"
                    alt="Ho Chi Minh City Skyline"
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.span
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.95 }}
                      transition={SPRING_LIFT}
                      className="w-16 h-16 rounded-full bg-white text-slate-900 shadow-2xl flex items-center justify-center"
                    >
                      <Play className="w-6 h-6 fill-current ml-0.5 text-[#0066FF]" />
                    </motion.span>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white text-xs font-semibold">
                    <span>Destination Showcase • Ho Chi Minh City</span>
                    <span className="px-2.5 py-1 rounded-md bg-white/15 backdrop-blur-md">
                      Click to Play
                    </span>
                  </div>
                </button>
              )}
            </div>
          </div>

          {/* Complementary Innovation & Cultural Experience Card */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="p-5 sm:p-6 bg-white border border-slate-200/90 rounded-2xl shadow-sm flex flex-col justify-between h-full gap-4">
              <div className="space-y-3">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                    {resolvedCardTitle}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {cardDescription
                      ? cardDescription.replace(/\s*\(([^)]+)\)/g, " • $1")
                      : "Vietnam's economic and engineering capital pairs rapid AI and robotics growth with centuries of vibrant Saigon heritage."}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <Cpu className="w-4 h-4 text-[#0066FF] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Southeast Asia&apos;s Engineering &amp; AI Ecosystem
                      </div>
                      <div className="text-xs text-slate-500">
                        Hosted by HCM-UTE alongside leading R&amp;D labs and universities
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <Compass className="w-4 h-4 text-[#0066FF] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Heritage Boulevards &amp; Culinary Culture
                      </div>
                      <div className="text-xs text-slate-500">
                        Historic landmarks, Saigon Riverfront, and iconic street cuisine
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <Plane className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Seamless International Gateway
                      </div>
                      <div className="text-xs text-slate-500">
                        7 km • ~25 min from Tan Son Nhat International Airport
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Link
                href={safeViewDetailsUrl}
                className="inline-flex items-center justify-center gap-2 h-10 px-4 bg-[#0066FF] hover:bg-[#0052CC] text-white font-bold text-xs sm:text-sm rounded-xl transition-colors w-full shadow-xs"
              >
                <span>{buttonLabel}</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default ConferenceVideo;
