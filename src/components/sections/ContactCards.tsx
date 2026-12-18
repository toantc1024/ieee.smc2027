"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Copy,
  Check,
  ExternalLink,
  FileDown,
  Mail,
  MapPin,
  Phone,
  Headset,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";
import {
  StaggerGroup,
  StaggerItem,
  ViewportReveal,
} from "@/components/motion/motion-primitives";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

export interface ContactCardItem {
  iconImage?: string;
  eyebrow: string;
  title: string;
  description: string;
  primaryValue: string;
  secondaryValue?: string;
  copyValue?: string;
  actionLabel: string;
  actionUrl: string;
  copyButtonLabel?: string;
}

function extractCleanHotline(raw?: string): string {
  const source = (raw || CONFERENCE_INFO.hotline || "").trim();
  const phoneOnly = source.split(/[·•]/)[0]?.trim();
  return phoneOnly || "+84 981 479 507";
}

function normalizeContactCard(
  card: ContactCardItem,
  fallbackHotline: string
): ContactCardItem {
  const cleanPhone = extractCleanHotline(fallbackHotline);
  const cleanPhoneHref = `tel:${cleanPhone.replace(/[^+\d]/g, "")}`;

  if (
    card.actionLabel === "Open Website" ||
    card.eyebrow === "Portal & Hotline"
  ) {
    return {
      eyebrow: "Direct Hotline",
      title: "Organizing Secretariat",
      description:
        "Immediate coordination via Assoc. Prof. Van-Phong Vu and the HCM-UTE local committee.",
      primaryValue: cleanPhone,
      secondaryValue: "Assoc. Prof. Van-Phong Vu • General Secretariat",
      copyValue: cleanPhone,
      actionLabel: "Call Now",
      actionUrl: cleanPhoneHref,
      copyButtonLabel: "Copy",
    };
  }

  const label = `${card.eyebrow} ${card.title} ${card.actionLabel}`.toLowerCase();
  const isPdfCard =
    label.includes("pdf") || label.includes("cfp") || label.includes("brochure");
  const isMailCard = label.includes("mail");
  const isVenueCard =
    label.includes("venue") || label.includes("map") || label.includes("district");
  const isPhoneCard =
    !isPdfCard &&
    (label.includes("phone") ||
      label.includes("hotline") ||
      label.includes("call") ||
      card.title === "Organizing Secretariat");

  let primaryValue = card.primaryValue || "";
  let secondaryValue = card.secondaryValue;
  let copyValue = card.copyValue;
  let actionLabel = card.actionLabel;
  const copyButtonLabel =
    !card.copyButtonLabel || /^copy\s+/i.test(card.copyButtonLabel)
      ? "Copy"
      : card.copyButtonLabel;

  if (isPdfCard) {
    primaryValue = primaryValue
      .replace(/CFP\s*-\s*IEEE\s*SMC\s*2027\s*\(PDF\)/i, "CFP - IEEE SMC 2027 • Official PDF")
      .replace(/\s*\(([^)]+)\)/g, " • $1");
    if (secondaryValue) {
      secondaryValue = secondaryValue.replace(/\s*·\s*/g, " • ");
    }
    if (!actionLabel || /download\s+pdf/i.test(actionLabel)) {
      actionLabel = "Open PDF";
    }
  } else if (isPhoneCard) {
    const strippedPrimary = extractCleanHotline(primaryValue || fallbackHotline);
    primaryValue = strippedPrimary;
    copyValue = extractCleanHotline(copyValue || strippedPrimary);
    if (!secondaryValue || /Van-Phong Vu/i.test(secondaryValue)) {
      secondaryValue = "Assoc. Prof. Van-Phong Vu • General Secretariat";
    }
    if (!actionLabel || /call\s+hotline/i.test(actionLabel)) {
      actionLabel = "Call Now";
    }
  } else if (isVenueCard) {
    if (!actionLabel || /google\s+maps/i.test(actionLabel)) {
      actionLabel = "Open Map";
    }
  } else if (isMailCard) {
    if (!actionLabel) {
      actionLabel = "Send Email";
    }
  }

  return {
    ...card,
    primaryValue: primaryValue.replace(/\s*\(([^)]+)\)/g, " • $1"),
    secondaryValue: secondaryValue?.replace(/\s*\(([^)]+)\)/g, " • $1"),
    copyValue,
    actionLabel,
    copyButtonLabel,
  };
}

export function buildDefaultContactCards({
  email = CONFERENCE_INFO.contactEmail,
  venue = CONFERENCE_INFO.venue,
  address = CONFERENCE_INFO.address,
  hotline = CONFERENCE_INFO.hotline,
  googleMapsUrl = CONFERENCE_INFO.googleMapsUrl,
}: {
  email?: string;
  location?: string;
  venue?: string;
  address?: string;
  website?: string;
  hotline?: string;
  googleMapsUrl?: string;
}): ContactCardItem[] {
  const cleanPhone = extractCleanHotline(hotline);
  const cleanPhoneHref = `tel:${cleanPhone.replace(/[^+\d]/g, "")}`;

  return [
    {
      eyebrow: "Secretariat Email",
      title: "Paper & Registration Desk",
      description:
        "Direct support for paper submissions, special sessions, invitation letters, and sponsorships.",
      primaryValue: email,
      copyValue: email,
      actionLabel: "Send Email",
      actionUrl: `mailto:${email}`,
      copyButtonLabel: "Copy",
    },
    {
      eyebrow: "Direct Hotline",
      title: "Organizing Secretariat",
      description:
        "Immediate coordination via Assoc. Prof. Van-Phong Vu and the HCM-UTE local committee.",
      primaryValue: cleanPhone,
      secondaryValue: "Assoc. Prof. Van-Phong Vu • General Secretariat",
      copyValue: cleanPhone,
      actionLabel: "Call Now",
      actionUrl: cleanPhoneHref,
      copyButtonLabel: "Copy",
    },
    {
      eyebrow: "Conference Venue",
      title: "District 1, Ho Chi Minh City",
      description:
        "Main plenary halls, technical tracks, and welcome reception headquarters.",
      primaryValue: venue,
      secondaryValue: address,
      copyValue: `${venue}, ${address}`,
      actionLabel: "Open Map",
      actionUrl: googleMapsUrl,
      copyButtonLabel: "Copy",
    },
    {
      eyebrow: "Official CFP PDF",
      title: "Call for Papers Brochure",
      description:
        "Download the official 2-page IEEE SMC 2027 Call for Papers PDF with all 69 topics and dates.",
      primaryValue: "CFP - IEEE SMC 2027 • Official PDF",
      secondaryValue: "SSE • Cybernetics • Human-Machine Systems",
      copyValue: "https://ieeesmc2027.org/cfp-ieee-smc-2027.pdf",
      actionLabel: "Open PDF",
      actionUrl: CONFERENCE_INFO.cfpPdfUrl,
      copyButtonLabel: "Copy",
    },
  ];
}

export interface ContactCardsProps {
  title?: string;
  titleAccent?: string;
  subtitle?: string;
  email?: string;
  location?: string;
  venue?: string;
  address?: string;
  hotline?: string;
  googleMapsUrl?: string;
  website?: string;
  cards?: ContactCardItem[];
}

export function ContactCards({
  title = "Contact the Secretariat",
  titleAccent,
  subtitle = "Direct channels for paper authors, special session organizers, sponsors, and international delegates.",
  email = CONFERENCE_INFO.contactEmail,
  location = "Ho Chi Minh City, Vietnam",
  venue = CONFERENCE_INFO.venue,
  address = CONFERENCE_INFO.address,
  hotline = CONFERENCE_INFO.hotline,
  googleMapsUrl = CONFERENCE_INFO.googleMapsUrl,
  website = CONFERENCE_INFO.website,
  cards,
}: ContactCardsProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const resolvedCards: ContactCardItem[] =
    Array.isArray(cards) && cards.length > 0
      ? cards.map((card) =>
          normalizeContactCard(card, hotline || CONFERENCE_INFO.hotline)
        )
      : buildDefaultContactCards({
          email: email || CONFERENCE_INFO.contactEmail,
          location,
          venue: venue || CONFERENCE_INFO.venue,
          address: address || CONFERENCE_INFO.address,
          website,
          hotline: hotline || CONFERENCE_INFO.hotline,
          googleMapsUrl: googleMapsUrl || CONFERENCE_INFO.googleMapsUrl,
        });

  const handleCopy = async (key: string, text: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2000);
      }
    } catch {
      // Clipboard blocked
    }
  };

  // Prevent double "&" title bugs (e.g. "Contact & Secretariat & Get in Touch")
  const cleanedTitle = title.replace(/\s*&\s*Get in Touch/gi, "").trim();
  const trimmedAccent =
    typeof titleAccent === "string" ? titleAccent.trim() : "";
  const showAccent =
    Boolean(trimmedAccent) &&
    trimmedAccent !== "& Get in Touch" &&
    !cleanedTitle.includes("&");

  const getIconForCard = (card: ContactCardItem, idx: number) => {
    const label = `${card.eyebrow} ${card.title} ${card.actionLabel}`.toLowerCase();
    if (label.includes("pdf") || label.includes("cfp") || label.includes("brochure"))
      return FileDown;
    if (label.includes("mail")) return Mail;
    if (label.includes("venue") || label.includes("map") || label.includes("district"))
      return MapPin;
    if (label.includes("phone") || label.includes("hotline") || label.includes("call"))
      return Phone;
    const fallbacks = [Mail, Phone, MapPin, FileDown];
    return fallbacks[idx % fallbacks.length];
  };

  const gridCols =
    resolvedCards.length >= 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : "grid-cols-1 md:grid-cols-3";

  return (
    <SectionContainer id="contact" fullWidthBg="bg-white">
      <div className="py-10 sm:py-14 space-y-6">
        <ViewportReveal className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EBF3FF] text-[#0066FF] text-[11px] font-bold uppercase tracking-wider">
            <Headset className="size-3.5" />
            Direct Secretariat Support
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            <span>{cleanedTitle}</span>
            {showAccent && (
              <span className="text-[#0066FF]"> {trimmedAccent}</span>
            )}
          </h2>
          {subtitle && (
            <p className="text-sm text-slate-600 leading-relaxed">{subtitle}</p>
          )}
        </ViewportReveal>

        {resolvedCards.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
            No contact channels configured yet.
          </div>
        ) : (
          <StaggerGroup className={`grid ${gridCols} gap-4`}>
            {resolvedCards.map((card, idx) => {
              const copyKey = `contact-${idx}`;
              const CardIcon = getIconForCard(card, idx);
              const showCustomImage =
                card.iconImage && !card.iconImage.startsWith("/assets/3d");

              return (
                <StaggerItem
                  key={idx}
                  {...subItemAttr(["cards", idx])}
                  className="bg-white border border-slate-200 hover:border-[#0066FF]/40 hover:shadow-md rounded-2xl transition-all flex flex-col justify-between group overflow-hidden"
                >
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-3.5">
                        <div className="size-10 rounded-xl bg-[#0066FF]/10 text-[#0066FF] group-hover:bg-[#0066FF] group-hover:text-white flex items-center justify-center transition-colors">
                          {showCustomImage ? (
                            <Image
                              src={card.iconImage!}
                              alt={card.title}
                              width={22}
                              height={22}
                              unoptimized
                              className="size-5 object-contain"
                            />
                          ) : (
                            <CardIcon className="size-4.5" />
                          )}
                        </div>
                        {card.eyebrow && (
                          <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                            {card.eyebrow}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-slate-900 mb-1 leading-snug">
                        {card.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-slate-600">
                        {card.description}
                      </p>
                    </div>

                    {card.primaryValue && (
                      <div className="min-h-[64px] flex flex-col justify-center p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-xs">
                        <span
                          className={`block font-mono font-bold text-slate-900 ${
                            card.primaryValue.includes("@") ||
                            card.primaryValue.startsWith("http")
                              ? "break-all"
                              : "break-words"
                          }`}
                        >
                          {card.primaryValue}
                        </span>
                        {card.secondaryValue && (
                          <span className="block text-slate-500 mt-0.5 text-[11.5px] leading-snug">
                            {card.secondaryValue}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 grid grid-cols-2 gap-2">
                    <a
                      href={card.actionUrl || "#"}
                      target={
                        card.actionUrl?.startsWith("http") ||
                        card.actionUrl?.endsWith(".pdf")
                          ? "_blank"
                          : undefined
                      }
                      rel={
                        card.actionUrl?.startsWith("http") ||
                        card.actionUrl?.endsWith(".pdf")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="w-full inline-flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-xl text-xs font-semibold whitespace-nowrap bg-[#0066FF] hover:bg-[#0052CC] text-white transition-colors"
                    >
                      <span className="whitespace-nowrap">{card.actionLabel || "Open"}</span>
                      <ExternalLink className="size-3 shrink-0" />
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy(
                          copyKey,
                          card.copyValue || card.primaryValue
                        )
                      }
                      className="w-full inline-flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-xl text-xs font-semibold whitespace-nowrap bg-white text-slate-800 border border-slate-200 hover:border-[#0066FF] hover:text-[#0066FF] transition-colors cursor-pointer"
                    >
                      {copiedKey === copyKey ? (
                        <>
                          <Check className="size-3.5 text-emerald-600 shrink-0" />
                          <span className="text-emerald-700 whitespace-nowrap">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5 shrink-0" />
                          <span className="whitespace-nowrap">{card.copyButtonLabel || "Copy"}</span>
                        </>
                      )}
                    </button>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        )}
      </div>
    </SectionContainer>
  );
}

export default ContactCards;
