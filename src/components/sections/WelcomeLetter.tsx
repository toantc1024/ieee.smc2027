"use client";

import React from "react";
import Image from "next/image";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { getClayAvatarForMember } from "@/components/sections/CommitteesSection";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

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
    name: "Prof. Yo-Ping Huang",
    role: "General Chair",
    affiliation: "National Taipei University of Technology",
    country: "Taiwan",
    image: "/chairs/prof-yo-ping-huang.png",
  },
  {
    name: "Prof. Saeid Nahavandi",
    role: "Honorary Chair",
    affiliation: "President, IEEE SMC Society • Swinburne Univ.",
    country: "Australia",
    image: "/chairs/prof-saeid-nahavandi.png",
  },
  {
    name: "Assoc. Prof. Dinh-Thanh Chau",
    role: "General Chair",
    affiliation: "Vice President, HCM-UTE",
    country: "Vietnam",
    image: "/chairs/prof-dinh-thanh-chau.png",
  },
  {
    name: "Assoc. Prof. Hieu-Giang Le",
    role: "Honorary Chair",
    affiliation: "Acting President, HCM-UTE",
    country: "Vietnam",
    image: "/chairs/prof-hieu-giang-le.png",
  },
];

export const DEFAULT_WELCOME_LETTER_HTML = `<p>It is our great pleasure and honor to welcome you to the <strong>2027 IEEE International Conference on Systems, Man, and Cybernetics</strong>, to be held on <strong>October 6–10, 2027</strong> in the dynamic, historic, and culturally vibrant metropolis of <strong>Ho Chi Minh City, Vietnam</strong>, hosted by the <strong>Ho Chi Minh City University of Technology and Engineering</strong> in joint technical sponsorship with the <strong>IEEE Systems, Man, and Cybernetics Society</strong>.</p><p>This year’s comprehensive scientific program features world-class plenary keynote addresses, thought-provoking industry-academia panel discussions, special invited sessions, workshops, interactive poster presentations, and memorable cultural networking galas. Under the overarching theme of <strong>"Human-AI Symbiosis: Engineering Intelligent, Autonomous, and Sustainable Futures"</strong>, SMC 2027 provides an open international forum to discuss challenges and design intelligent systems that prioritize human well-being and societal sustainability across Systems Science &amp; Engineering, Cybernetics, and Human-Machine Systems.</p><p>Ho Chi Minh City, a thriving center of scientific innovation, youthful entrepreneurship, and rich historical heritage in Southeast Asia, offers the ideal backdrop for discovery and global partnerships. To maximize engagement, collaboration, and spontaneous intellectual exchange, we <strong>strongly encourage in-person participation</strong> at the iconic <strong>Sheraton Saigon Grand Opera Hotel</strong>, while providing flexible online presentation avenues for colleagues facing travel constraints.</p>`;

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
  salutation = "Dear Colleagues & Honored Participants,",
  theme = "Human-AI Symbiosis: Engineering Intelligent, Autonomous, and Sustainable Futures",
  conferenceName = "IEEE SMC 2027",
  datesLocation = "October 6–10, 2027 • Ho Chi Minh City, Vietnam",
  closingText = "Sincerely and warmly yours,",
  showSignatures = true,
  chairs = CHAIR_MEMBERS,
  body,
}: WelcomeLetterProps) {
  const safeChairs = Array.isArray(chairs) ? chairs : [];

  return (
    <SectionContainer id="welcome" fullWidthBg="bg-white">
      <div className="px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
        {/* Swiss 12-Column Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left 4 Columns: Editorial Dossier & Metadata */}
          <div className="lg:col-span-4 space-y-5">
            <div className="w-8 h-[2px] bg-[#115eff]" />
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#115eff]">
              {conferenceName}
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.025em] leading-[1.16] text-[#003359]">
              {heading ? (
                heading
              ) : (
                <>Join us at {conferenceName} in Ho Chi Minh City, Vietnam</>
              )}
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed font-medium">
              {title}
            </p>
            {subtitle && (
              <p className="text-sm text-slate-500 leading-relaxed">{subtitle}</p>
            )}

            <div className="border-t border-slate-200/90 pt-5 space-y-4">
              <div>
                <span className="block font-mono text-[11px] uppercase tracking-[0.08em] text-slate-400">
                  Dates &amp; Host City
                </span>
                <span className="mt-1 block font-mono text-xs sm:text-[13px] font-semibold text-[#003359] tabular-nums">
                  {datesLocation}
                </span>
              </div>

              {theme && (
                <div className="border-l-2 border-[#115eff] pl-3.5 py-0.5">
                  <span className="block font-mono text-[11px] uppercase tracking-[0.08em] text-slate-400 mb-1">
                    Conference Theme
                  </span>
                  <p className="font-editorial italic text-base sm:text-[17px] leading-snug text-[#003359]">
                    &ldquo;{theme}&rdquo;
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right 8 Columns: Editorial Letter Copy (Left-aligned <68ch measure) */}
          <div className="lg:col-span-8 lg:pl-10 lg:border-l lg:border-slate-200/90">
            <div className="max-w-[68ch] space-y-5">
              <p className="font-editorial text-xl sm:text-2xl text-[#003359] leading-snug">
                {salutation}
              </p>

              {body && body !== "<p></p>" ? (
                <div
                  className="space-y-4 text-[15.5px] sm:text-[16.5px] leading-[1.78] text-slate-700 [&_strong]:text-[#003359] [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-[#115eff] [&_a]:underline"
                  dangerouslySetInnerHTML={{ __html: body }}
                />
              ) : (
                <div className="space-y-4 text-[15.5px] sm:text-[16.5px] leading-[1.78] text-slate-700">
                  <p>
                    It is our great pleasure and honor to welcome you to the{" "}
                    <strong className="text-[#003359] font-semibold">
                      2027 IEEE International Conference on Systems, Man, and Cybernetics
                    </strong>
                    , to be held on{" "}
                    <strong className="text-[#003359] font-semibold">October 6–10, 2027</strong>{" "}
                    in the dynamic, historic, and culturally vibrant metropolis of{" "}
                    <strong className="text-[#003359] font-semibold">
                      Ho Chi Minh City, Vietnam
                    </strong>
                    , hosted by the{" "}
                    <strong className="text-[#003359] font-semibold">
                      Ho Chi Minh City University of Technology and Engineering
                    </strong>{" "}
                    in joint technical sponsorship with the{" "}
                    <strong className="text-[#003359] font-semibold">
                      IEEE Systems, Man, and Cybernetics Society
                    </strong>
                    .
                  </p>

                  <p>
                    This year’s comprehensive scientific program features world-class plenary
                    keynote addresses, thought-provoking industry-academia panel discussions,
                    special invited sessions, workshops, interactive poster presentations, and
                    memorable cultural networking galas. Under the overarching theme of{" "}
                    <strong className="text-[#003359] font-semibold">&ldquo;{theme}&rdquo;</strong>
                    , SMC 2027 provides an open international forum to discuss challenges and
                    design intelligent systems that prioritize human well-being and societal
                    sustainability across Systems Science &amp; Engineering, Cybernetics, and
                    Human-Machine Systems.
                  </p>

                  <p>
                    Ho Chi Minh City, a thriving center of scientific innovation, youthful
                    entrepreneurship, and rich historical heritage in Southeast Asia, offers the
                    ideal backdrop for discovery and global partnerships. To maximize engagement,
                    collaboration, and spontaneous intellectual exchange, we{" "}
                    <strong className="text-[#003359] font-semibold">
                      strongly encourage in-person participation
                    </strong>{" "}
                    at the iconic{" "}
                    <strong className="text-[#003359] font-semibold">
                      Sheraton Saigon Grand Opera Hotel
                    </strong>
                    , while providing flexible online presentation avenues for colleagues facing
                    travel constraints.
                  </p>
                </div>
              )}

              {showSignatures && safeChairs.length > 0 && closingText && (
                <p className="pt-2 font-editorial italic text-lg sm:text-xl text-[#003359]">
                  {closingText}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* General & Honorary Chairs Portrait Grid */}
        {showSignatures && safeChairs.length > 0 && (
          <div className="mt-12 sm:mt-14 pt-10 border-t border-slate-200/90">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {safeChairs.map((chair, idx) => (
                <div
                  key={`${chair.name}-${idx}`}
                  {...subItemAttr(["chairs", idx])}
                  className="group flex flex-col rounded-[4px] bg-white border border-slate-200/90 hover:border-[#115eff] transition-colors duration-200 overflow-hidden"
                >
                  <div className="relative w-full h-64 sm:h-72 bg-[#F4F7FB] group-hover:bg-[#115eff] transition-colors duration-200 overflow-hidden flex items-end justify-center pt-4 px-3">
                    <Image
                      src={
                        chair.image ||
                        getClayAvatarForMember(
                          chair.name,
                          chair.gender === "male" || chair.gender === "female"
                            ? chair.gender
                            : undefined
                        )
                      }
                      alt={chair.name}
                      width={360}
                      height={440}
                      unoptimized
                      className="h-full w-auto max-h-full max-w-full object-contain object-bottom transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  </div>

                  <div className="p-4 sm:p-5 bg-white group-hover:bg-[#115eff] border-t border-slate-200/90 group-hover:border-white/20 transition-colors duration-200 flex flex-col flex-1">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#115eff] group-hover:text-sky-100 transition-colors">
                      {chair.role}
                    </span>
                    <h3 className="mt-1.5 text-base sm:text-[17px] font-bold text-[#003359] group-hover:text-white tracking-tight leading-snug transition-colors">
                      {chair.name}
                    </h3>
                    <p className="mt-1 text-xs sm:text-[13px] text-slate-600 group-hover:text-white/90 leading-relaxed transition-colors">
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
