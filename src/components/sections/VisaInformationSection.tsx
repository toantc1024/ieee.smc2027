"use client";

import React from "react";
import { FileText, CheckCircle, ExternalLink, Mail } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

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
  evisaUrl = "https://evisa.xuatnhapcanh.gov.vn",
  visaLetterEmail = "ieeesmc2027@hcmute.edu.vn"
): VisaGuideCard[] {
  return [
    {
      iconType: "evisa",
      title: "90-Day Electronic Visa",
      description:
        "Citizens of all countries and territories are eligible to apply for a 90-day electronic visa through the official Vietnam Immigration Department portal.",
      bullets: [
        { text: "Processing Time: Typically 3 to 5 business days" },
        { text: "Passport Validity: Must have at least 6 months validity" },
        { text: "Entry Ports: Valid for entry via Tan Son Nhat Airport" },
      ],
      buttonLabel: "Vietnam Immigration e-Visa Portal",
      buttonUrl: evisaUrl,
    },
    {
      iconType: "letter",
      title: "Official Visa Support Letters",
      description:
        "Registered authors and participants requiring an official IEEE SMC 2027 Visa Invitation Letter for consulate processing may request one after completing registration.",
      bulletsHeading: "Required Details for Visa Letters",
      bullets: [
        { text: "1. Full legal name as printed in passport" },
        { text: "2. Passport number, nationality, date of birth" },
        { text: "3. Accepted paper ID and title" },
        { text: "4. Conference registration confirmation code" },
      ],
      contactLabel: "Contact Secretariat",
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
  title = "Vietnam Visa & Entry Requirements",
  subtitle = "Travel and entry guidance for international delegates attending IEEE SMC 2027 in Ho Chi Minh City",
  evisaUrl = "https://evisa.xuatnhapcanh.gov.vn",
  visaLetterEmail = "ieeesmc2027@hcmute.edu.vn",
  cards,
}: VisaInformationProps) {
  const safeCards = Array.isArray(cards)
    ? cards
    : buildDefaultVisaCards(evisaUrl, visaLetterEmail);

  return (
    <SectionContainer id="visa" fullWidthBg="bg-white">
      <div className="py-7 sm:py-9 w-full">
        <div className="space-y-1 max-w-3xl pb-5">
          <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] text-[#004B87] leading-tight">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-[#3B5F8A]">
            {subtitle}
          </p>
        </div>

        {safeCards.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#BFD5EA] bg-[#F4F8FD] p-6 text-center text-sm text-[#52739C]">
            No visa cards configured yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {safeCards.map((card, idx) => {
              const isLetter = card.iconType === "letter";
              return (
                <div
                  key={idx}
                  {...subItemAttr(["cards", idx])}
                  className="p-4 sm:p-5 rounded-lg bg-[#F4F8FD] border border-[#D4E4F2] hover:border-[#00629B] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="w-9 h-9 rounded-md bg-[#EBF4FB] border border-[#BFD5EA] text-[#00629B] flex items-center justify-center mb-3">
                      {isLetter ? (
                        <Mail className="w-4 h-4" />
                      ) : (
                        <FileText className="w-4 h-4" />
                      )}
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[#004B87] mb-1.5">
                      {card.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#2A4D77] leading-relaxed mb-3">
                      {card.description}
                    </p>

                    {Array.isArray(card.bullets) && card.bullets.length > 0 && (
                      card.bulletsHeading ? (
                        <div className="p-3 rounded-md bg-white border border-[#D4E4F2] text-xs text-[#2A4D77] space-y-1.5 mb-4">
                          <p className="font-bold text-[#004B87]">
                            {card.bulletsHeading}
                          </p>
                          {card.bullets.map((b, bIdx) => (
                            <p
                              key={bIdx}
                              {...subItemAttr(["cards", idx, "bullets", bIdx])}
                            >
                              {b.text}
                            </p>
                          ))}
                        </div>
                      ) : (
                        <ul className="space-y-1.5 text-xs text-[#2A4D77] mb-4">
                          {card.bullets.map((b, bIdx) => (
                            <li
                              key={bIdx}
                              {...subItemAttr(["cards", idx, "bullets", bIdx])}
                              className="flex items-center gap-2"
                            >
                              <CheckCircle className="w-3.5 h-3.5 text-[#00629B] shrink-0" />
                              <span>{b.text}</span>
                            </li>
                          ))}
                        </ul>
                      )
                    )}
                  </div>

                  {(card.buttonLabel || card.contactEmail) && (
                    <div className="space-y-2.5 pt-2 border-t border-[#D4E4F2]">
                      {card.buttonLabel && (
                        <a
                          href={card.buttonUrl || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-1.5 h-8.5 px-4 rounded-md bg-[#00629B] hover:bg-[#004F7C] text-white text-xs font-semibold transition-colors"
                        >
                          <span>{card.buttonLabel}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {card.contactEmail && (
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#52739C] font-medium">
                            {card.contactLabel || "Contact Secretariat"}
                          </span>
                          <a
                            href={`mailto:${card.contactEmail}`}
                            className="font-bold text-[#00629B] hover:underline"
                          >
                            {card.contactEmail}
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
