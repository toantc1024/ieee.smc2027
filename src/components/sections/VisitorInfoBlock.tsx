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
      "Vietnamese Dong. VietQR and card payments are accepted across hotels, malls, and restaurants.",
  },
  {
    title: "Ride-Hailing & Taxis",
    description:
      "Grab is widely used for cars and bikes. Recommended metered taxi operators include Vinasun Taxi and Mai Linh Taxi.",
  },
  {
    title: "Secretariat Assistance",
    description:
      "Have questions regarding invitations or lodging? Contact the host secretariat.",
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
      <div className="px-4 sm:px-6 py-10 sm:py-14">
        <div className="mb-6 space-y-2">
          <div className="w-8 h-[2px] bg-[#115eff]" />
          <h3 className="text-xl sm:text-2xl font-bold text-[#003359] tracking-tight">
            {title}
          </h3>
          {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
        </div>

        {list.length === 0 ? (
          <div className="rounded-[4px] border border-dashed border-slate-300 bg-slate-50/50 p-6 text-center text-sm text-slate-500">
            No visitor tips added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border border-slate-200/90 rounded-[4px] overflow-hidden divide-y md:divide-y-0 md:divide-x divide-slate-200/90 bg-white">
            {list.map((item, idx) => (
              <div
                key={idx}
                {...subItemAttr(["items", idx])}
                className="p-5 sm:p-6 flex flex-col justify-between gap-3 hover:bg-[#F8FAFC] transition-colors"
              >
                <div>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums block mb-2">
                    0{idx + 1}
                  </span>
                  <strong className="block text-[#003359] text-sm sm:text-[15px] mb-1.5 font-bold">
                    {item.title}
                  </strong>
                  <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
                {item.linkLabel && (
                  <a
                    href={item.linkUrl || "#"}
                    className="font-mono text-xs text-[#115eff] font-semibold hover:underline break-all"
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
