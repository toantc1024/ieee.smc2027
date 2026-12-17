"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Copy, Check, ExternalLink, Globe, Mail, MapPin } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";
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

export function buildDefaultContactCards({
  email = CONFERENCE_INFO.contactEmail,
  location = "Ho Chi Minh City, Vietnam",
  venue = CONFERENCE_INFO.venue,
  address = CONFERENCE_INFO.address,
  website = CONFERENCE_INFO.website,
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
  const normalizedWebsite = website.startsWith("http")
    ? website
    : `https://${website}`;

  return [
    {
      iconImage: "/assets/3d-icons/email__3d-icon.jpg",
      eyebrow: "E-mail",
      title: "Official Support Desk",
      description:
        "For questions regarding paper submission, proposals, registration, or partner sponsorships.",
      primaryValue: email,
      copyValue: email,
      actionLabel: "Compose",
      actionUrl: `mailto:${email}`,
      copyButtonLabel: "Copy",
    },
    {
      iconImage: "/assets/3d-icons/location__3d-icon.jpg",
      eyebrow: "Location",
      title: location,
      description:
        "Official host city offering scientific innovation, cultural heritage, and international hospitality in Vietnam.",
      primaryValue: venue,
      secondaryValue: address,
      copyValue: `${venue}, ${address}`,
      actionLabel: "Google Maps",
      actionUrl: googleMapsUrl,
      copyButtonLabel: "Copy Address",
    },
    {
      iconImage: "/assets/3d-icons/portal__3d-icon.png",
      eyebrow: "Website & Hotline",
      title: "Official Web Portal",
      description: `Access official announcements, CFP guidelines, submission portals, and secretariat hotline support: ${hotline}.`,
      primaryValue: normalizedWebsite,
      copyValue: normalizedWebsite,
      actionLabel: "Open Portal",
      actionUrl: normalizedWebsite,
      copyButtonLabel: "Copy URL",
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
  title = "Contact Us",
  titleAccent,
  subtitle = "Have questions regarding paper submissions, proposals, or conference participation? Our secretariat is ready to assist.",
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

  const displayEmail = email || CONFERENCE_INFO.contactEmail;
  const displayLocation = location || "Ho Chi Minh City, Vietnam";
  const displayVenue = venue || CONFERENCE_INFO.venue;
  const displayWebsite = website || CONFERENCE_INFO.website;

  const resolvedCards = Array.isArray(cards)
    ? cards
    : buildDefaultContactCards({
        email: displayEmail,
        location: displayLocation,
        venue: displayVenue,
        address,
        website: displayWebsite,
        hotline,
        googleMapsUrl,
      });

  const handleCopy = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const trimmedAccent =
    typeof titleAccent === "string" ? titleAccent.trim() : undefined;
  const hasCustomAccent = Boolean(
    trimmedAccent && trimmedAccent !== "& Get in Touch"
  );
  const resolvedAccent =
    titleAccent === undefined ? "& Get in Touch" : trimmedAccent || "";

  const fallbackIcons = [Mail, MapPin, Globe];

  return (
    <SectionContainer id="contact" fullWidthBg="bg-slate-50">
      <div className="px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
        <div className="space-y-1.5 max-w-2xl pb-7">
          <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.025em] leading-[1.15] text-slate-900">
            {hasCustomAccent ? (
              <>
                <span>{title} </span>
                <span>{trimmedAccent}</span>
              </>
            ) : title.includes("&") ? (
              <span>{title}</span>
            ) : (
              <>
                <span>{title}</span>
                {resolvedAccent && <span> {resolvedAccent}</span>}
              </>
            )}
          </h2>
          {subtitle && (
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {resolvedCards.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No contact cards added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {resolvedCards.map((card, idx) => {
              const copyKey = `contact-${idx}`;
              const FallbackIcon = fallbackIcons[idx % fallbackIcons.length];
              const showCustomImage =
                card.iconImage && !card.iconImage.startsWith("/assets/3d");

              return (
                <div
                  key={idx}
                  {...subItemAttr(["cards", idx])}
                  className="relative overflow-hidden bg-white border border-slate-200 hover:border-[#115eff] hover:shadow-md rounded-xl transition-all duration-200 flex flex-col justify-between group"
                >
                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#115eff] border border-blue-100 group-hover:bg-[#115eff] group-hover:text-white flex items-center justify-center transition-colors">
                          {showCustomImage ? (
                            <Image
                              src={card.iconImage!}
                              alt={card.title}
                              width={28}
                              height={28}
                              unoptimized
                              className="w-7 h-7 object-contain"
                            />
                          ) : (
                            <FallbackIcon className="w-5 h-5" />
                          )}
                        </div>
                        {card.eyebrow && (
                          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-400">
                            {card.eyebrow}
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-bold text-slate-900 mb-2 leading-snug">
                        {card.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed mb-4">
                        {card.description}
                      </p>

                      {card.primaryValue && (
                        <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-lg font-mono text-xs sm:text-[13px] font-semibold text-slate-900 break-all">
                          <span className="block">{card.primaryValue}</span>
                          {card.secondaryValue && (
                            <span className="block font-sans text-slate-500 mt-1 text-xs font-normal break-normal">
                              {card.secondaryValue}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-4 sm:px-6 bg-slate-50/70 border-t border-slate-100">
                    <div className="grid grid-cols-2 gap-2.5 w-full">
                      <a
                        href={card.actionUrl || "#"}
                        target={
                          card.actionUrl?.startsWith("http")
                            ? "_blank"
                            : undefined
                        }
                        rel={
                          card.actionUrl?.startsWith("http")
                            ? "noopener noreferrer"
                            : undefined
                        }
                        className="w-full inline-flex items-center justify-center gap-1.5 min-h-[40px] py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold bg-[#115eff] hover:bg-[#0b4be0] text-white transition-colors"
                      >
                        <span>{card.actionLabel || "Open"}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            copyKey,
                            card.copyValue || card.primaryValue
                          )
                        }
                        className="w-full inline-flex items-center justify-center gap-1.5 min-h-[40px] py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold bg-white text-slate-700 border border-slate-200 hover:border-[#115eff] hover:text-[#115eff] transition-colors cursor-pointer"
                      >
                        {copiedKey === copyKey ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-700">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{card.copyButtonLabel || "Copy"}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </SectionContainer>
  );
}

export default ContactCards;
