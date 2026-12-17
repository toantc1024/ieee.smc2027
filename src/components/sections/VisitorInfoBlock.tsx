"use client";

import React from "react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

export interface VisitorInfoItem {
  title: string;
  description: string;
  linkLabel?: string;
  linkUrl?: string;
}

export const DEFAULT_VISITOR_INFO_ITEMS: VisitorInfoItem[] = [
  {
    title: "Weather in October",
    description:
      "Warm tropical climate with average temperatures of 26°C – 32°C. Light rain gear is recommended for occasional afternoon showers.",
  },
  {
    title: "Currency & Payment",
    description:
      "Vietnamese Dong. VietQR and international card payments are accepted across hotels, malls, and restaurants.",
  },
  {
    title: "Ride-Hailing & Taxis",
    description:
      "Grab is widely used for cars and bikes. Recommended metered taxi operators include Vinasun Taxi and Mai Linh Taxi.",
  },
  {
    title: "Secretariat Assistance",
    description:
      "Have questions regarding invitations or lodging? Contact the conference secretariat.",
    linkLabel: CONFERENCE_INFO.contactEmail,
    linkUrl: `mailto:${CONFERENCE_INFO.contactEmail}`,
  },
];

export interface VisitorInfoBlockProps {
  title?: string;
  subtitle?: string;
  items?: VisitorInfoItem[];
}

export function VisitorInfoBlock({
  title = "Practical Delegate Information",
  subtitle = "",
  items = DEFAULT_VISITOR_INFO_ITEMS,
}: VisitorInfoBlockProps) {
  const list = Array.isArray(items) ? items : [];

  return (
    <SectionContainer id="visitor-info" fullWidthBg="bg-white">
      <div className="py-6 sm:py-8">
        <div className="mb-4 space-y-1">
          <div className="w-6 h-[2px] bg-[#00629B]" />
          <h3 className="text-lg sm:text-xl font-bold text-[#004B87] tracking-tight">
            {title}
          </h3>
          {subtitle && <p className="text-xs sm:text-sm text-[#3B5F8A]">{subtitle}</p>}
        </div>

        {list.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#BFD5EA] bg-[#F4F8FD] p-5 text-center text-sm text-[#52739C]">
            No visitor tips added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border border-[#D4E4F2] rounded-lg overflow-hidden divide-y md:divide-y-0 md:divide-x divide-[#D4E4F2] bg-white">
            {list.map((item, idx) => (
              <div
                key={idx}
                {...subItemAttr(["items", idx])}
                className="p-4 flex flex-col justify-between gap-2.5 hover:bg-[#F4F8FD] transition-colors"
              >
                <div>
                  <span className="text-[11px] text-[#00629B] tabular-nums block mb-1.5 font-bold">
                    0{idx + 1}
                  </span>
                  <strong className="block text-[#004B87] text-sm mb-1 font-bold">
                    {item.title}
                  </strong>
                  <p className="text-xs leading-relaxed text-[#2A4D77]">
                    {item.description}
                  </p>
                </div>
                {item.linkLabel && (
                  <a
                    href={item.linkUrl || "#"}
                    className="text-xs text-[#00629B] font-semibold hover:underline break-all"
                  >
                    {item.linkLabel}
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
