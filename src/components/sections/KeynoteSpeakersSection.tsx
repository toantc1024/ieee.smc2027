"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Bell, ArrowRight, User, Layers, Cpu, Users } from "lucide-react";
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
    accent: "text-[#0066FF] bg-[#0066FF]/10 border-[#0066FF]/25",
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
  themeText = CONFERENCE_INFO.theme,
  ctaLabel = "Get Keynote Alerts",
  ctaUrl = "/#subscribe",
}: KeynoteSpeakersProps) {
  const speakerList = Array.isArray(speakers) ? speakers : [];
  const safeCtaUrl = ctaUrl === "/program#cfp" || ctaUrl === "#cfp" ? "/submissions" : ctaUrl;

  return (
    <SectionContainer id="keynotes" fullWidthBg="bg-white">
      <ViewportReveal className="py-7 sm:py-9 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3.5">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
            )}
          </div>

          <Link
            href={safeCtaUrl}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-xs shadow-[#0066FF]/20 transition-colors self-start md:self-auto shrink-0"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>{ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {speakerList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {speakerList.map((spk, idx) => (
              <motion.article
                key={idx}
                {...subItemAttr(["speakers", idx])}
                whileHover={{ y: -3 }}
                transition={SPRING_LIFT}
                className="rounded-2xl bg-white border border-slate-200/90 hover:border-[#0066FF]/45 shadow-2xs hover:shadow-md transition-colors overflow-hidden flex flex-col"
              >
                <div className="relative w-full aspect-[16/10] bg-slate-100 overflow-hidden flex items-center justify-center">
                  {spk.photo ? (
                    <Image
                      src={spk.photo}
                      alt={spk.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <User className="w-11 h-11 text-slate-300" />
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                  <div>
                    {spk.role && (
                      <span className="inline-block px-2 py-0.5 rounded-md bg-[#0066FF]/10 text-[#0066FF] text-[11px] font-bold mb-1.5">
                        {spk.role}
                      </span>
                    )}
                    <h3 className="text-base font-extrabold text-slate-900">
                      {spk.name}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      {spk.affiliation}
                    </p>
                  </div>
                  {spk.topic && (
                    <p className="text-xs text-slate-700 font-medium pt-2.5 border-t border-slate-100 line-clamp-2">
                      {spk.topic}
                    </p>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {PLENARY_SLOTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.slot}
                    className="rounded-2xl bg-slate-50/90 border border-slate-200/90 hover:border-[#0066FF]/35 p-4 flex flex-col justify-between gap-3 transition-colors"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border text-xs font-bold ${item.accent}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{item.slot}</span>
                        </span>
                        <span className="text-[11px] font-mono font-semibold text-slate-400">
                          TBA 2027
                        </span>
                      </div>
                      <div>
                        <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                          {item.pillar}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {themeText && (
              <p className="text-xs text-slate-500">
                2027 Plenary Theme:{" "}
                <span className="font-semibold text-slate-700">{themeText}</span>
              </p>
            )}
          </div>
        )}
      </ViewportReveal>
    </SectionContainer>
  );
}

export default KeynoteSpeakersSection;
