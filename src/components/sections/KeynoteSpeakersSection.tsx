"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Bell, ArrowRight, User, Layers, Cpu, Users } from "lucide-react";
import { ProgressiveImage } from "@/components/ui/ProgressiveImage";
import { CONFERENCE_INFO } from "@/data/conference";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { ViewportReveal, SPRING_LIFT } from "@/components/motion/motion-primitives";

export interface SpeakerItem {
  name: string;
  role?: string;
  affiliation: string;
  topic?: string;
  photo?: string;
  bio?: string;
}

export interface KeynoteSpeakersProps {
  title?: string;
  subtitle?: string;
  speakers?: SpeakerItem[];
  emptyTitle?: string;
  emptyDescription?: string;
  themeLabel?: string;
  themeText?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

const PLENARY_SLOTS = [
  {
    slot: "Plenary Keynote I",
    pillar: "Systems Science & Engineering",
    summary: "Large-scale systems modeling, resilient infrastructure, and autonomous optimization.",
    icon: Layers,
    accent: "text-[#023051] bg-[#023051]/10 border-[#023051]/25",
  },
  {
    slot: "Plenary Keynote II",
    pillar: "Cybernetics",
    summary: "Adaptive machine intelligence, neuro-cybernetics, and embodied decision systems.",
    icon: Cpu,
    accent: "text-[#B45309] bg-amber-50 border-amber-200",
  },
  {
    slot: "Plenary Keynote III",
    pillar: "Human-Machine Systems",
    summary: "Human-AI teaming, cognitive ergonomics, and trustworthy interactive autonomy.",
    icon: Users,
    accent: "text-[#0F766E] bg-teal-50 border-teal-200",
  },
];

export function KeynoteSpeakersSection({
  title = "Plenary Keynote Speakers",
  subtitle = "Plenary leaders across Systems Science, Cybernetics, and Human-Machine Systems.",
  speakers = [],
  emptyTitle,
  emptyDescription,
  themeLabel = "2027 Plenary Theme:",
  themeText = CONFERENCE_INFO.theme,
  ctaLabel = "Get Keynote Alerts",
  ctaUrl = "/#subscribe",
}: KeynoteSpeakersProps) {
  const speakerList = Array.isArray(speakers) ? speakers : [];
  const safeCtaUrl = ctaUrl || "/#subscribe";
  const showCustomEmptyIntro = Boolean(
    (emptyTitle &&
      emptyTitle !== "Plenary Keynote Speakers Announcement Coming Soon") ||
      (emptyDescription &&
        !emptyDescription.startsWith(
          "The Program Committee is currently finalizing invitations"
        ))
  );

  return (
    <SectionContainer id="keynotes" fullWidthBg="bg-white">
      <ViewportReveal className="py-8 sm:py-10 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold tracking-tight text-[#023051] whitespace-pre-line">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm sm:text-base text-slate-600 whitespace-pre-line leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {ctaLabel && (
            <Link
              href={safeCtaUrl}
              className="inline-flex items-center gap-1.5 h-10 px-4.5 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white text-xs sm:text-sm font-bold shadow-xs shadow-[#023051]/20 transition-colors self-start md:self-auto shrink-0"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {speakerList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {speakerList.map((spk, idx) => (
              <motion.article
                key={idx}
                {...subItemAttr(["speakers", idx])}
                whileHover={{ y: -3 }}
                transition={SPRING_LIFT}
                className="rounded-2xl bg-white border border-slate-200/90 hover:border-[#023051]/45 shadow-2xs hover:shadow-md transition-colors overflow-hidden flex flex-col"
              >
                <div className="p-2.5 sm:p-3 pb-0">
                  <div className="relative w-full aspect-[16/10] rounded-xl border border-slate-200/80 bg-slate-100 overflow-hidden flex items-center justify-center">
                    {spk.photo ? (
                      <ProgressiveImage
                        src={spk.photo}
                        alt={spk.name}
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    ) : (
                      <div className="size-12 rounded-xl bg-[#023051] text-white flex items-center justify-center shadow-2xs">
                        <User className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    {spk.role && (
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#023051] text-white text-xs font-bold mb-1.5">
                        {spk.role}
                      </span>
                    )}
                    <h3 className="text-lg font-extrabold text-[#023051] whitespace-pre-line">
                      {spk.name}
                    </h3>
                    <p className="text-sm font-medium text-slate-600 mt-0.5 whitespace-pre-line">
                      {spk.affiliation}
                    </p>
                  </div>
                  {(spk.topic || spk.bio) && (
                    <div className="pt-3 border-t border-slate-100 space-y-1.5">
                      {spk.topic && (
                        <p className="text-sm text-[#023051] font-semibold whitespace-pre-line">
                          {spk.topic}
                        </p>
                      )}
                      {spk.bio && (
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                          {spk.bio}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <div className="space-y-3.5">
            {showCustomEmptyIntro && (
              <div className="rounded-2xl bg-[#F8FAFC] border border-[#023051]/15 p-4 space-y-1">
                {emptyTitle && (
                  <h3 className="text-base font-extrabold text-[#023051] whitespace-pre-line">
                    {emptyTitle}
                  </h3>
                )}
                {emptyDescription && (
                  <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                    {emptyDescription}
                  </p>
                )}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PLENARY_SLOTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.slot}
                    className="rounded-2xl bg-slate-50/90 border border-slate-200/90 hover:border-[#023051]/35 p-5 flex flex-col justify-between gap-3 transition-colors"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#023051] text-white text-xs font-bold shadow-2xs">
                          <Icon className="w-3.5 h-3.5 text-white" />
                          <span>{item.slot}</span>
                        </span>
                        <span className="text-xs font-semibold text-slate-400">
                          TBA 2027
                        </span>
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-extrabold text-[#023051]">
                          {item.pillar}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {themeText && (
              <p className="text-xs sm:text-sm text-slate-500">
                {themeLabel || "2027 Plenary Theme:"}{" "}
                <span className="font-semibold text-[#023051]">{themeText}</span>
              </p>
            )}
          </div>
        )}
      </ViewportReveal>
    </SectionContainer>
  );
}

export default KeynoteSpeakersSection;
