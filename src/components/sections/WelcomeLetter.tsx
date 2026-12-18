"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FileDown, Calendar, ArrowUpRight } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { getClayAvatarForMember } from "@/components/sections/CommitteesSection";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { CONFERENCE_INFO } from "@/data/conference";

export interface ChairMember {
  name: string;
  role: string;
  affiliation: string;
  country: string;
  image: string;
  gender?: "auto" | "male" | "female";
}

export const CHAIR_MEMBERS: ChairMember[] = [
  {
    name: "Prof. Saeid Nahavandi",
    role: "Honorary Chair",
    affiliation: "President, IEEE SMC Society • Swinburne Univ.",
    country: "Australia",
    image: "/chairs/prof-saeid-nahavandi.png",
  },
  {
    name: "Assoc. Prof. Hieu-Giang Le",
    role: "Honorary Chair",
    affiliation: "Ho Chi Minh City University of Technology and Engineering",
    country: "Vietnam",
    image: "/chairs/prof-hieu-giang-le.png",
  },
  {
    name: "Prof. Yo-Ping Huang",
    role: "General Chair",
    affiliation: "National Taipei University of Technology",
    country: "Taiwan",
    image: "/chairs/prof-yo-ping-huang.png",
  },
  {
    name: "Assoc. Prof. Dinh-Thanh Chau",
    role: "General Chair",
    affiliation: "Ho Chi Minh City University of Technology and Engineering",
    country: "Vietnam",
    image: "/chairs/prof-dinh-thanh-chau.png",
  },
];

export const DEFAULT_WELCOME_LETTER_HTML = `<p>It is our great pleasure and honor to welcome you to the <strong>2027 IEEE International Conference on Systems, Man, and Cybernetics</strong>, to be held on <strong>October 6–10, 2027</strong> in <strong>Ho Chi Minh City, Vietnam</strong>, sponsored by the <strong>IEEE Systems, Man, and Cybernetics Society</strong>.</p><p>Under the theme <strong>"Human-AI Symbiosis: Engineering Intelligent, Autonomous, and Sustainable Futures"</strong>, IEEE SMC 2027 features plenary keynotes, industry-academia panels, special sessions, tutorials, workshops, and technical presentations across Systems Science &amp; Engineering, Cybernetics, and Human-Machine Systems.</p><p>We look forward to welcoming researchers, practitioners, and students from around the world to the <strong>Sheraton Saigon Grand Opera Hotel</strong> in Ho Chi Minh City.</p>`;

export interface WelcomeLetterProps {
  heading?: string;
  title?: string;
  subtitle?: string;
  salutation?: string;
  theme?: string;
  conferenceName?: string;
  datesLocation?: string;
  closingText?: string;
  showSignatures?: boolean;
  chairs?: ChairMember[];
  body?: string;
}

export function WelcomeLetter({
  heading,
  title = "Welcome Message from the General & Honorary Chairs",
  subtitle,
  salutation = "Dear Colleagues & Participants,",
  theme = "Human-AI Symbiosis: Engineering Intelligent, Autonomous, and Sustainable Futures",
  conferenceName = "IEEE SMC 2027",
  datesLocation = "October 6–10, 2027 • Ho Chi Minh City, Vietnam",
  closingText = "Sincerely,",
  showSignatures = true,
  chairs = CHAIR_MEMBERS,
  body,
}: WelcomeLetterProps) {
  const safeChairs = Array.isArray(chairs) ? chairs : [];
  const isLegacyInterleavedSeed =
    safeChairs.length === 4 &&
    safeChairs[0]?.name?.includes("Yo-Ping Huang") &&
    safeChairs[1]?.name?.includes("Saeid Nahavandi") &&
    safeChairs[2]?.name?.includes("Dinh-Thanh Chau") &&
    safeChairs[3]?.name?.includes("Hieu-Giang Le");

  const orderedChairs = isLegacyInterleavedSeed
    ? [1, 3, 0, 2].map((origIdx) => ({
        chair: safeChairs[origIdx],
        origIdx,
      }))
    : safeChairs.map((chair, origIdx) => ({ chair, origIdx }));

  const singleSubtitle = title?.trim() || subtitle?.trim() || "";

  return (
    <SectionContainer id="welcome" fullWidthBg="bg-white">
      <div className="py-7 sm:py-9">
        {/* Compact IEEE 2026 Welcome Header + Quick Actions */}
        <div className="pb-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            {datesLocation && (
              <div className="inline-flex items-center px-2.5 py-0.5 rounded bg-[#EBF3FF] text-[#0066FF] border border-[#0066FF]/20 text-xs font-semibold">
                {datesLocation}
              </div>
            )}
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] leading-tight text-slate-900">
              {heading ? (
                heading
              ) : (
                <>Welcome to {conferenceName} in Ho Chi Minh City</>
              )}
            </h2>
            {singleSubtitle && (
              <p className="text-xs sm:text-sm text-slate-600 font-medium">
                {singleSubtitle}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={CONFERENCE_INFO.cfpPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-md bg-slate-50 hover:bg-[#EBF3FF] border border-slate-200 hover:border-[#0066FF]/30 text-slate-900 hover:text-[#0066FF] text-xs font-semibold transition-colors"
            >
              <FileDown className="w-3.5 h-3.5 text-[#0066FF]" />
              <span>CFP PDF</span>
            </a>
            <Link
              href="/submissions#dates"
              className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-md bg-slate-50 hover:bg-[#EBF3FF] border border-slate-200 hover:border-[#0066FF]/30 text-slate-900 hover:text-[#0066FF] text-xs font-semibold transition-colors"
            >
              <Calendar className="w-3.5 h-3.5 text-[#0066FF]" />
              <span>Important Dates</span>
            </Link>
            <Link
              href="/submissions"
              className="inline-flex items-center gap-1 h-8.5 px-3.5 rounded-md bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-semibold transition-colors"
            >
              <span>Call for Papers</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Welcome Letter Prose */}
        <div className="pt-5 space-y-3.5 max-w-5xl">
          <p className="text-base sm:text-lg font-bold text-slate-900 border-l-[3px] border-[#0066FF] pl-3">
            {salutation}
          </p>

          {body && body !== "<p></p>" ? (
            <div
              className="space-y-3 text-sm sm:text-[15px] leading-[1.72] text-slate-700 [&_strong]:text-slate-900 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-[#0066FF] [&_a]:underline"
              dangerouslySetInnerHTML={{ __html: body }}
            />
          ) : (
            <div className="space-y-3 text-sm sm:text-[15px] leading-[1.72] text-slate-700">
              <p>
                It is our great pleasure and honor to welcome you to the{" "}
                <strong className="text-slate-900 font-semibold">
                  2027 IEEE International Conference on Systems, Man, and Cybernetics
                </strong>
                , to be held on{" "}
                <strong className="text-slate-900 font-semibold">
                  October 6–10, 2027
                </strong>{" "}
                in{" "}
                <strong className="text-slate-900 font-semibold">
                  Ho Chi Minh City, Vietnam
                </strong>
                , sponsored by the{" "}
                <strong className="text-slate-900 font-semibold">
                  IEEE Systems, Man, and Cybernetics Society
                </strong>
                .
              </p>

              <p>
                Under the overarching theme{" "}
                <strong className="text-slate-900 font-semibold">
                  &ldquo;{theme}&rdquo;
                </strong>
                , SMC 2027 brings together global researchers and industry leaders for
                plenary keynotes, special invited sessions, workshops, tutorials, and
                technical presentations across Systems Science &amp; Engineering,
                Cybernetics, and Human-Machine Systems.
              </p>

              <p>
                We look forward to welcoming you in person at the{" "}
                <strong className="text-slate-900 font-semibold">
                  Sheraton Saigon Grand Opera Hotel
                </strong>{" "}
                in Ho Chi Minh City for an inspiring scientific and cultural experience.
              </p>
            </div>
          )}

          {showSignatures && orderedChairs.length > 0 && closingText && (
            <p className="pt-1 text-sm sm:text-base font-bold text-slate-900">
              {closingText}
            </p>
          )}
        </div>

        {/* Compact General & Honorary Chairs Grid */}
        {showSignatures && orderedChairs.length > 0 && (
          <div className="mt-6 pt-5 border-t border-slate-200">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
              {orderedChairs.map(({ chair, origIdx }) => (
                <div
                  key={`${chair.name}-${origIdx}`}
                  {...subItemAttr(["chairs", origIdx])}
                  className="group flex flex-col rounded-lg bg-white border border-slate-200 hover:border-[#0066FF] transition-colors overflow-hidden"
                >
                  <div className="relative w-full h-44 sm:h-52 bg-slate-50 overflow-hidden flex items-end justify-center pt-3 px-2">
                    <Image
                      src={
                        chair.image &&
                        chair.image.startsWith("/api/images/") &&
                        !chair.image.includes("?") &&
                        /\.(?:png|jpe?g|webp)$/i.test(chair.image)
                          ? `${chair.image}?w=560&q=86`
                          : chair.image ||
                            getClayAvatarForMember(
                              chair.name,
                              chair.gender === "male" || chair.gender === "female"
                                ? chair.gender
                                : undefined
                            )
                      }
                      alt={chair.name}
                      width={320}
                      height={400}
                      unoptimized
                      className="h-full w-auto max-h-full max-w-full object-contain object-bottom transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      sizes="(max-width: 640px) 50vw, 25vw"
                    />
                  </div>

                  <div className="p-3 sm:p-3.5 bg-white border-t border-slate-100 flex flex-col flex-1 text-center items-center">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#EBF3FF] text-[#0066FF] border border-[#0066FF]/20">
                      {chair.role}
                    </span>
                    <h3 className="mt-1.5 text-sm sm:text-[15px] font-bold text-slate-900 group-hover:text-[#0066FF] tracking-tight leading-snug transition-colors">
                      {chair.name}
                    </h3>
                    <p className="mt-0.5 text-[11.5px] sm:text-xs text-slate-500 leading-snug">
                      {chair.affiliation}
                      {chair.country ? `, ${chair.country}` : ""}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </SectionContainer>
  );
}

export default WelcomeLetter;
