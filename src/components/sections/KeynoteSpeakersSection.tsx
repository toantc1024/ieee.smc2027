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
    icon: Layers,
    accent: "text-[#004B87] bg-sky-50 border-sky-200",
  },
  {
    slot: "Plenary Keynote II",
    pillar: "Cybernetics",
    icon: Cpu,
    accent: "text-[#B45309] bg-amber-50 border-amber-200",
  },
  {
    slot: "Plenary Keynote III",
    pillar: "Human-Machine Systems",
    icon: Users,
    accent: "text-[#0F766E] bg-teal-50 border-teal-200",
  },
];

export function KeynoteSpeakersSection({
  title = "Plenary Keynote Speakers",
  subtitle = "Distinguished thought leaders across Systems Science, Cybernetics, and Human-Machine Systems.",
  speakers = [],
  themeText = CONFERENCE_INFO.theme,
  ctaLabel = "Get Keynote Alerts",
  ctaUrl = "/#subscribe",
}: KeynoteSpeakersProps) {
  const speakerList = Array.isArray(speakers) ? speakers : [];
  const safeCtaUrl = ctaUrl === "/program#cfp" || ctaUrl === "#cfp" ? "/submissions" : ctaUrl;

  return (
    <SectionContainer id="keynotes" fullWidthBg="bg-white">
      <ViewportReveal className="py-8 sm:py-11 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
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
            className="inline-flex items-center gap-1.5 h-9.5 px-4 rounded-xl bg-[#00629B] hover:bg-[#004B87] text-white text-xs font-bold shadow-xs transition-colors self-start md:self-auto shrink-0"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>{ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {speakerList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {speakerList.map((spk, idx) => (
              <motion.article
                key={idx}
                {...subItemAttr(["speakers", idx])}
                whileHover={{ y: -3 }}
                transition={SPRING_LIFT}
                className="rounded-2xl bg-white border border-slate-200/90 hover:border-[#00629B]/40 shadow-2xs hover:shadow-md transition-colors overflow-hidden flex flex-col"
              >
                <div className="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden flex items-center justify-center">
                  {spk.photo ? (
                    <Image
                      src={spk.photo}
                      alt={spk.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <User className="w-12 h-12 text-slate-300" />
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    {spk.role && (
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-sky-50 text-[#00629B] text-[11px] font-bold mb-1.5">
                        {spk.role}
                      </span>
                    )}
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                      {spk.name}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      {spk.affiliation}
                    </p>
                  </div>
                  {spk.topic && (
                    <p className="text-xs text-slate-700 font-medium pt-3 border-t border-slate-100">
                      {spk.topic}
                    </p>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PLENARY_SLOTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.slot}
                  className="rounded-2xl bg-slate-50/90 border border-slate-200/90 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ${item.accent}`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{item.slot}</span>
                      </span>
                      <span className="text-[11px] font-mono font-semibold text-slate-400">
                        TBA 2027
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        {item.pillar}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        Plenary speaker announcement forthcoming under the theme{" "}
                        <span className="font-semibold text-slate-800">
                          &ldquo;{themeText}&rdquo;
                        </span>
                        .
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ViewportReveal>
    </SectionContainer>
  );
}

export default KeynoteSpeakersSection;
