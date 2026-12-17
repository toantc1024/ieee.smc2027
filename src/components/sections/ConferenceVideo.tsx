"use client";

import React, { useState } from "react";
import { ArrowRight, PlayCircle, Globe } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";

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
  title = "IEEE SMC 2027 Comes to Ho Chi Minh City",
  subtitle = "Where systems science, human-machine interaction, and cybernetics meet global research collaboration.",
  viewDetailsUrl = "/travel",
  videoUrl = "https://www.youtube.com/embed/vTwRHpRNtls",
  qqVideoVid = "x3508h1k2m9",
  cardTitle = "Destination: Ho Chi Minh City, Vietnam",
  cardDescription = "Bringing together researchers, engineers, and practitioners from around the world at the Sheraton Saigon Grand Opera Hotel in central Ho Chi Minh City.",
  buttonLabel = "Venue & Travel Guide",
  youtubeTabLabel = "YouTube Stream",
  qqTabLabel = "QQ Video",
}: ConferenceVideoProps) {
  const [playerSource, setPlayerSource] = useState<"YOUTUBE" | "QQ_VIDEO">(
    "YOUTUBE"
  );

  const safeSubtitle = subtitle?.includes("Pacific Northwest")
    ? "Where systems science, human-machine interaction, and cybernetics meet global research collaboration."
    : subtitle;
  const safeViewDetailsUrl =
    viewDetailsUrl?.includes("2026") || !viewDetailsUrl
      ? "/travel"
      : viewDetailsUrl;
  const safeYoutubeUrl = formatYouTubeEmbedUrl(videoUrl);
  const qqEmbedUrl = `https://v.qq.com/txp/iframe/player.html?vid=${encodeURIComponent(
    qqVideoVid
  )}`;

  return (
    <SectionContainer id="video" fullWidthBg="bg-[#F4F8FD]">
      <div className="py-7 sm:py-9">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] leading-tight text-[#004B87]">
              {title}
            </h2>
            {safeSubtitle && (
              <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
                {safeSubtitle}
              </p>
            )}
          </div>

          <div className="inline-flex flex-wrap items-center rounded-md border border-[#BFD5EA] bg-white p-0.5 shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setPlayerSource("YOUTUBE")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                playerSource === "YOUTUBE"
                  ? "bg-[#00629B] text-white"
                  : "text-[#3B5F8A] hover:text-[#004B87]"
              }`}
            >
              <PlayCircle className="size-3.5" />
              {youtubeTabLabel}
            </button>
            <button
              type="button"
              onClick={() => setPlayerSource("QQ_VIDEO")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                playerSource === "QQ_VIDEO"
                  ? "bg-[#00629B] text-white"
                  : "text-[#3B5F8A] hover:text-[#004B87]"
              }`}
            >
              <Globe className="size-3.5" />
              {qqTabLabel}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
          <div className="lg:col-span-7 flex flex-col">
            <div className="relative w-full h-full min-h-[220px] sm:min-h-[300px] aspect-video lg:aspect-auto rounded-lg overflow-hidden border border-[#D4E4F2] bg-[#EBF4FB]">
              <iframe
                key={playerSource}
                src={playerSource === "QQ_VIDEO" ? qqEmbedUrl : safeYoutubeUrl}
                title="IEEE SMC 2027 Video Presentation"
                className="w-full h-full object-cover absolute inset-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <div className="p-5 sm:p-6 bg-white border border-[#D4E4F2] rounded-lg flex flex-col justify-between h-full">
              <div className="space-y-2.5">
                <span className="inline-block px-2 py-0.5 rounded bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA] text-[10.5px] font-bold uppercase tracking-wider">
                  October 6–10, 2027 · Vietnam
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-[#004B87] tracking-tight leading-snug">
                  {cardTitle}
                </h3>
                <p className="text-xs sm:text-sm text-[#2A4D77] leading-relaxed">
                  {cardDescription}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-[#E6F0FA]">
                <a
                  href={safeViewDetailsUrl}
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-4 bg-[#00629B] hover:bg-[#004F7C] text-white font-semibold text-xs sm:text-sm rounded-md transition-colors w-full"
                >
                  <span>{buttonLabel}</span>
                  <ArrowRight className="size-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}

export default ConferenceVideo;
