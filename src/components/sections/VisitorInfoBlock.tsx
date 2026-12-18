"use client";

import React from "react";
import { Sun, CreditCard, Car, PhoneCall, ExternalLink } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { ViewportReveal } from "@/components/motion/motion-primitives";

export interface VisitorInfoItem {
  title: string;
  description: string;
  linkLabel?: string;
  linkUrl?: string;
}

export const DEFAULT_VISITOR_INFO_ITEMS: VisitorInfoItem[] = [
  {
    title: "October Weather • 26–32°C",
    description: "Warm tropical climate; pack light breathable attire and a compact umbrella.",
  },
  {
    title: "Currency & Cards • VND",
    description: "Visa, MasterCard, JCB, and contactless payments accepted across District 1.",
  },
  {
    title: "Grab & Airport Taxis",
    description: "7 km / 25 min from SGN via Grab app upfront fares or metered Vinasun & Mai Linh.",
  },
  {
    title: "220V Power & Emergency",
    description: "Type A/C plugs • Medical 115 • Police 113 • Time zone UTC+7.",
  },
];

export interface VisitorInfoBlockProps {
  title?: string;
  subtitle?: string;
  items?: VisitorInfoItem[];
}

export function VisitorInfoBlock({
  title = "Practical Delegate Essentials",
  subtitle = "",
  items = DEFAULT_VISITOR_INFO_ITEMS,
}: VisitorInfoBlockProps) {
  const list =
    Array.isArray(items) && items.length > 0 ? items : DEFAULT_VISITOR_INFO_ITEMS;
  const icons = [Sun, CreditCard, Car, PhoneCall];

  return (
    <SectionContainer id="visitor-info" fullWidthBg="bg-white">
      <ViewportReveal className="py-7 sm:py-9 space-y-4">
        <div className="space-y-1">
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs sm:text-sm font-medium text-slate-600">{subtitle}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {list.map((item, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <div
                key={idx}
                {...subItemAttr(["items", idx])}
                className="rounded-2xl bg-slate-50/90 border border-slate-200/90 hover:border-[#115EFF]/35 p-4 flex flex-col justify-between gap-2.5 transition-colors"
              >
                <div className="space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-[#115EFF]/10 text-[#115EFF] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="text-sm font-extrabold text-slate-900">
                    {item.title}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {item.linkUrl && (
                  <a
                    href={item.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#115EFF] hover:text-[#0B4BE0] hover:underline pt-2 border-t border-slate-200/70"
                  >
                    <span>{item.linkLabel || "Learn More"}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default VisitorInfoBlock;
