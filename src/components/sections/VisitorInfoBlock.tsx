"use client";

import React from "react";
import { Sun, CreditCard, Car, PhoneCall } from "lucide-react";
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
    title: "October Weather",
    description: "Warm 26°C–32°C tropical climate; pack light breathable attire and a compact umbrella.",
  },
  {
    title: "Currency & Cards",
    description: "Vietnamese Dong • Visa, MasterCard, JCB, and contactless payments accepted across District 1.",
  },
  {
    title: "Trusted Ride-Hailing",
    description: "Grab app for instant upfront fares, alongside metered Vinasun and Mai Linh taxis.",
  },
  {
    title: "Local Emergency & Power",
    description: "220V Type A/C outlets • Emergency Medical 115 • Police 113 • Time zone UTC+7.",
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
            <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {list.map((item, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <div
                key={idx}
                {...subItemAttr(["items", idx])}
                className="rounded-2xl bg-slate-50/90 border border-slate-200/90 p-4 space-y-2"
              >
                <div className="w-8 h-8 rounded-lg bg-[#00629B]/10 text-[#00629B] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="text-sm font-bold text-slate-900">
                  {item.title}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default VisitorInfoBlock;
