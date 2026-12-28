"use client";

import React from "react";
import Link from "next/link";
import { FileText, Check, ExternalLink, ArrowUpRight, Globe } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { ViewportReveal } from "@/components/motion/motion-primitives";

export interface VisaGuideCard {
  iconType?: "evisa" | "letter";
  title: string;
  description: string;
  bulletsHeading?: string;
  bullets: Array<{ text: string }>;
  buttonLabel?: string;
  buttonUrl?: string;
  contactLabel?: string;
  contactEmail?: string;
}

export function buildDefaultVisaCards(
  evisaUrl = CONFERENCE_INFO.visaUrl,
  visaLetterEmail = "ieeesmc2027@hcmute.edu.vn"
): VisaGuideCard[] {
  const cleanVisaUrl =
    !evisaUrl || evisaUrl.includes("xuatnhapcanh")
      ? "https://evisa.gov.vn"
      : evisaUrl;

  return [
    {
      iconType: "evisa",
      title: "90-Day e-Visa at evisa.gov.vn",
      description:
        "All nationalities can apply online for single or multiple entry. 15–45 day visa-free entry applies to ASEAN, Japan, South Korea, UK, Germany, France, Italy, and Spain.",
      bullets: [
        { text: "3–5 business days online processing" },
        { text: "6+ months passport validity required" },
        { text: "Entry port: Tan Son Nhat Airport — SGN" },
      ],
      buttonLabel: "Apply at evisa.gov.vn",
      buttonUrl: cleanVisaUrl,
    },
    {
      iconType: "letter",
      title: "Official IEEE SMC Visa Support Letter",
      description:
        "Registered authors and delegates can request a stamped Visa Invitation Letter directly during Step 2 registration.",
      bullets: [
        { text: "Full legal name & passport number" },
        { text: "Nationality & passport expiry date" },
        { text: "Accepted Paper ID or SMC27 Registration Code" },
      ],
      contactLabel: "Request via Registration",
      contactEmail: visaLetterEmail,
    },
  ];
}

interface VisaInformationProps {
  title?: string;
  subtitle?: string;
  evisaUrl?: string;
  visaLetterEmail?: string;
  cards?: VisaGuideCard[];
}

export function VisaInformationSection({
  title = "Vietnam 90-Day e-Visa & Support Letters",
  subtitle = "3–5 business day online e-Visa at evisa.gov.vn plus official conference invitation letters.",
  evisaUrl = CONFERENCE_INFO.visaUrl,
  visaLetterEmail = "ieeesmc2027@hcmute.edu.vn",
  cards,
}: VisaInformationProps) {
  const safeCards = Array.isArray(cards)
    ? cards
    : buildDefaultVisaCards(evisaUrl, visaLetterEmail);

  return (
    <SectionContainer id="visa" fullWidthBg="bg-[#F8FAFC]">
      <ViewportReveal className="py-8 sm:py-10 space-y-5">
        <div className="space-y-1.5 max-w-3xl">
          <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold tracking-tight text-[#023051]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm sm:text-base font-medium text-slate-600">
              {subtitle}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {safeCards.map((card, idx) => {
            const isEvisa = card.iconType !== "letter" && idx === 0;
            const Icon = isEvisa ? Globe : FileText;

            return (
              <div
                key={idx}
                {...subItemAttr(["cards", idx])}
                className="rounded-2xl bg-white border border-slate-200/90 hover:border-[#023051]/35 p-5 sm:p-6 shadow-2xs transition-colors flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[#023051] text-white shadow-2xs flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>

                  <div>
                    <h3 className="text-lg font-extrabold text-[#023051]">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      {card.description}
                    </p>
                  </div>

                  {card.bulletsHeading && (
                    <div className="text-xs font-bold uppercase tracking-wider text-[#023051] pt-1">
                      {card.bulletsHeading}
                    </div>
                  )}

                  {(card.bullets || []).length > 0 && (
                    <ul className="space-y-1.5 pt-0.5">
                      {(card.bullets || []).map((b, bIdx) => (
                        <li
                          key={bIdx}
                          {...subItemAttr(["cards", idx, "bullets", bIdx])}
                          className="flex items-start gap-2 text-sm text-[#023051]/90 font-medium"
                        >
                          <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                          <span>{b.text}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {(card.buttonUrl || card.contactLabel || card.contactEmail) && (
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                    {card.buttonUrl && (
                      <a
                        href={card.buttonUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
                      >
                        <span>{card.buttonLabel || "Apply at evisa.gov.vn"}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}

                    {(card.contactLabel || (!card.buttonUrl && card.contactEmail)) && (
                      <Link
                        href="/registration"
                        className={
                          card.buttonUrl
                            ? "inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#023051] hover:underline"
                            : "inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
                        }
                      >
                        <span>
                          {card.contactLabel || "Request via Registration"}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    )}

                    {card.contactEmail && (
                      <a
                        href={`mailto:${card.contactEmail}?subject=IEEE%20SMC%202027%20Visa%20Invitation%20Letter`}
                        className="text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#023051] transition-colors"
                      >
                        {card.contactEmail}
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default VisaInformationSection;
