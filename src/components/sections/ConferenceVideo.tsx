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
  subtitle = "Where systems science, human-machine interaction, and cybernetics meet Southeast Asian innovation and global research collaboration.",
  viewDetailsUrl = "#venue",
  videoUrl = "https://www.youtube.com/embed/vTwRHpRNtls",
  qqVideoVid = "x3508h1k2m9",
  cardTitle = "Host Metropolis: Ho Chi Minh City",
  cardDescription = "Hosted by Ho Chi Minh City University of Technology and Engineering in Vietnam's dynamic technological hub — bringing together researchers, engineers, and practitioners from around the world at the Sheraton Saigon Grand Opera Hotel.",
  buttonLabel = "Explore Venue & City Details",
  youtubeTabLabel = "International Stream",
  qqTabLabel = "QQ Video · China Access",
}: ConferenceVideoProps) {
  const [playerSource, setPlayerSource] = useState<"YOUTUBE" | "QQ_VIDEO">(
    "YOUTUBE"
  );

  const safeSubtitle = subtitle?.includes("Pacific Northwest")
    ? "Where systems science, human-machine interaction, and cybernetics meet Southeast Asian innovation and global research collaboration."
    : subtitle;
  const safeViewDetailsUrl =
    viewDetailsUrl?.includes("2026") || !viewDetailsUrl
      ? "#venue"
      : viewDetailsUrl;
  const safeYoutubeUrl = formatYouTubeEmbedUrl(videoUrl);
  const qqEmbedUrl = `https://v.qq.com/txp/iframe/player.html?vid=${encodeURIComponent(
    qqVideoVid
  )}`;

  return (
    <SectionContainer id="video" fullWidthBg="bg-[#F8FAFC]">
      <div className="px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
        {/* Swiss Editorial Header + Stream Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-8 sm:pb-10">
          <div className="space-y-2.5 max-w-2xl">
            <div className="w-8 h-[2px] bg-[#115eff]" />
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#115eff]">
              Destination Overview
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.025em] leading-[1.15] text-[#003359]">
              {title}
            </h2>
            {safeSubtitle && (
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {safeSubtitle}
              </p>
            )}
          </div>

          <div className="inline-flex flex-wrap items-center rounded-[4px] border border-slate-200/90 bg-white p-1 shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setPlayerSource("YOUTUBE")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] text-xs font-semibold transition-colors cursor-pointer ${
                playerSource === "YOUTUBE"
                  ? "bg-[#115eff] text-white"
                  : "text-slate-600 hover:bg-[#115eff] hover:text-white"
              }`}
            >
              <PlayCircle className="size-3.5" />
              {youtubeTabLabel}
            </button>
            <button
              type="button"
              onClick={() => setPlayerSource("QQ_VIDEO")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] text-xs font-semibold transition-colors cursor-pointer ${
                playerSource === "QQ_VIDEO"
                  ? "bg-[#115eff] text-white"
                  : "text-slate-600 hover:bg-[#115eff] hover:text-white"
              }`}
            >
              <Globe className="size-3.5" />
              {qqTabLabel}
            </button>
          </div>
        </div>

        {/* 12-Col Architectural Video + Dossier Frame */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex flex-col">
            <div className="relative w-full h-full min-h-[240px] sm:min-h-[340px] aspect-video lg:aspect-auto rounded-[4px] overflow-hidden border border-slate-200/90 bg-[#041527]">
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
            <div className="p-6 sm:p-8 bg-white border border-slate-200/90 rounded-[4px] flex flex-col justify-between h-full">
              <div className="space-y-4">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  October 6–10, 2027 · Vietnam
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-[#003359] tracking-tight leading-snug">
                  {cardTitle}
                </h3>
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                  {cardDescription}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-200/85">
                <a
                  href={safeViewDetailsUrl}
                  className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2.5 bg-[#115eff] hover:bg-[#0b4be0] text-white font-semibold text-sm rounded-[4px] transition-colors w-full"
                >
                  <span>{buttonLabel}</span>
                  <ArrowRight className="size-4" />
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
