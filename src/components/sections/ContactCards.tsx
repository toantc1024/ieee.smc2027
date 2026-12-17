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
      title: "Conference Secretariat",
      description:
        "Inquiries regarding paper submission, special session proposals, registration, or sponsorships.",
      primaryValue: email,
      copyValue: email,
      actionLabel: "Send Email",
      actionUrl: `mailto:${email}`,
      copyButtonLabel: "Copy",
    },
    {
      iconImage: "/assets/3d-icons/location__3d-icon.jpg",
      eyebrow: "Venue",
      title: location,
      description:
        "Official conference venue in District 1, central Ho Chi Minh City, Vietnam.",
      primaryValue: venue,
      secondaryValue: address,
      copyValue: `${venue}, ${address}`,
      actionLabel: "Google Maps",
      actionUrl: googleMapsUrl,
      copyButtonLabel: "Copy Address",
    },
    {
      iconImage: "/assets/3d-icons/portal__3d-icon.png",
      eyebrow: "Portal & Hotline",
      title: "Official Web & Support",
      description: `Official announcements, CFP guidelines, and secretariat phone support: ${hotline}.`,
      primaryValue: normalizedWebsite,
      copyValue: normalizedWebsite,
      actionLabel: "Open Website",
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
  subtitle = "Questions regarding paper submissions, proposals, or conference registration? Reach our secretariat directly.",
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
    <SectionContainer id="contact" fullWidthBg="bg-[#F4F8FD]">
      <div className="py-7 sm:py-9">
        <div className="space-y-1 max-w-2xl pb-5">
          <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] leading-tight text-[#004B87]">
            {hasCustomAccent ? (
              <>
                <span>{title} </span>
                <span className="text-[#00629B]">{trimmedAccent}</span>
              </>
            ) : title.includes("&") ? (
              <span>{title}</span>
            ) : (
              <>
                <span>{title}</span>
                {resolvedAccent && <span className="text-[#00629B]"> {resolvedAccent}</span>}
              </>
            )}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {resolvedCards.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#BFD5EA] bg-white p-6 text-center text-sm text-[#52739C]">
            No contact cards added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {resolvedCards.map((card, idx) => {
              const copyKey = `contact-${idx}`;
              const FallbackIcon = fallbackIcons[idx % fallbackIcons.length];
              const showCustomImage =
                card.iconImage && !card.iconImage.startsWith("/assets/3d");

              return (
                <div
                  key={idx}
                  {...subItemAttr(["cards", idx])}
                  className="relative overflow-hidden bg-white border border-[#D4E4F2] hover:border-[#00629B] rounded-lg transition-colors flex flex-col justify-between group"
                >
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-9 h-9 rounded-md bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA] group-hover:bg-[#00629B] group-hover:text-white flex items-center justify-center transition-colors">
                          {showCustomImage ? (
                            <Image
                              src={card.iconImage!}
                              alt={card.title}
                              width={24}
                              height={24}
                              unoptimized
                              className="w-6 h-6 object-contain"
                            />
                          ) : (
                            <FallbackIcon className="w-4 h-4" />
                          )}
                        </div>
                        {card.eyebrow && (
                          <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#52739C]">
                            {card.eyebrow}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-[#004B87] mb-1 leading-snug">
                        {card.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#2A4D77] leading-relaxed mb-3">
                        {card.description}
                      </p>

                      {card.primaryValue && (
                        <div className="p-2.5 bg-[#F4F8FD] border border-[#D4E4F2] rounded-md font-mono text-xs font-semibold text-[#004B87] break-all">
                          <span className="block">{card.primaryValue}</span>
                          {card.secondaryValue && (
                            <span className="block font-sans text-[#52739C] mt-0.5 text-[11.5px] font-normal break-normal">
                              {card.secondaryValue}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-3 sm:px-5 bg-[#F9FCFF] border-t border-[#E6F0FA]">
                    <div className="grid grid-cols-2 gap-2 w-full">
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
                        className="w-full inline-flex items-center justify-center gap-1.5 h-8.5 px-2.5 rounded-md text-xs font-semibold bg-[#00629B] hover:bg-[#004F7C] text-white transition-colors"
                      >
                        <span>{card.actionLabel || "Open"}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            copyKey,
                            card.copyValue || card.primaryValue
                          )
                        }
                        className="w-full inline-flex items-center justify-center gap-1.5 h-8.5 px-2.5 rounded-md text-xs font-semibold bg-white text-[#004B87] border border-[#BFD5EA] hover:border-[#00629B] hover:text-[#00629B] transition-colors cursor-pointer"
                      >
                        {copiedKey === copyKey ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#00629B]" />
                            <span className="text-[#00629B]">Copied</span>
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
