"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, HelpCircle, Mail } from "lucide-react";
import { FAQS, CONFERENCE_INFO } from "@/data/conference";
import { SectionContainer } from "@/components/layout/SectionContainer";
import {
  subItemAttr,
  useActiveBuilderSubIndex,
} from "@/modules/website-builder/utils/sub-item-path";

export interface FaqItem {
  category: string;
  question: string;
  answer: string;
}

export interface FAQProps {
  items?: FaqItem[];
  title?: string;
  subtitle?: string;
  footerPrompt?: string;
  contactButtonLabel?: string;
  contactEmail?: string;
  showFooterPrompt?: boolean;
}

export function FAQ({
  items = FAQS,
  title = "Frequently Asked Questions",
  subtitle = "Author & Attendee Assistance • Conference Policies & Guidance",
  footerPrompt = "Have an inquiry not answered above regarding registration, visas, or special sessions?",
  contactButtonLabel = "Contact Conference Secretariat",
  contactEmail = CONFERENCE_INFO.contactEmail,
  showFooterPrompt = true,
}: FAQProps) {
  const safeItems = Array.isArray(items) ? items : FAQS;
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const builderActiveIndex = useActiveBuilderSubIndex("items", safeItems.length);
  const [lastBuilderIdx, setLastBuilderIdx] = useState<number | null>(null);

  if (builderActiveIndex !== lastBuilderIdx) {
    setLastBuilderIdx(builderActiveIndex);
    if (builderActiveIndex !== null) {
      setOpenIndex(builderActiveIndex);
      setActiveCategory("All");
    }
  }

  const categories = [
    "All",
    ...Array.from(
      new Set(
        safeItems.map((item) => item.category || "General").filter(Boolean)
      )
    ),
  ];

  const indexedFaqs = safeItems.map((item, origIdx) => ({
    ...item,
    category: item.category || "General",
    origIdx,
  }));

  const filteredFaqs = indexedFaqs.filter((item) => {
    if (activeCategory === "All") return true;
    return item.category === activeCategory;
  });

  const toggleFaq = (origIndex: number) => {
    setOpenIndex(openIndex === origIndex ? null : origIndex);
  };

  return (
    <SectionContainer id="faq" fullWidthBg="bg-white">
      <div className="px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
        {/* Swiss Editorial Header */}
        <div className="space-y-2.5 max-w-2xl pb-8">
          <div className="w-8 h-[2px] bg-[#115eff]" />
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#115eff]">
            Delegate Reference
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.025em] leading-[1.15] text-[#003359]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {/* Architectural Ledger Frame */}
        <div className="border border-slate-200/90 rounded-[4px] overflow-hidden bg-white">
          {/* Category Filter Bar */}
          <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200/90 bg-[#F8FAFC] flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-[#003359] mr-1">
              Category:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`min-h-[34px] px-3 py-1.5 text-xs font-semibold rounded-[4px] transition-colors cursor-pointer ${
                  activeCategory === cat
                    ? "bg-[#115eff] text-white"
                    : "bg-white hover:bg-[#115eff] text-[#003359] hover:text-white border border-slate-200/90 hover:border-[#115eff]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* FAQ Accordion Rows */}
          <div className="divide-y divide-slate-200/85 bg-white">
            {filteredFaqs.length === 0 ? (
              <div className="px-4 sm:px-6 py-8 text-center text-sm text-slate-500">
                No FAQ entries available.
              </div>
            ) : (
              filteredFaqs.map((faq) => {
                const isOpen = openIndex === faq.origIdx;
                return (
                  <div
                    key={faq.origIdx}
                    {...subItemAttr(["items", faq.origIdx])}
                    className={`px-4 sm:px-6 py-5 transition-colors ${
                      isOpen ? "bg-[#F8FAFC]/80" : "hover:bg-slate-50/60"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(faq.origIdx)}
                      aria-expanded={isOpen}
                      className="w-full text-left flex items-start justify-between gap-4 focus:outline-none cursor-pointer"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-6 flex-1 min-w-0">
                        <div className="w-28 sm:w-32 shrink-0 pt-0.5">
                          <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#115eff]">
                            {faq.category}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0 max-w-[70ch]">
                          <span className="text-[15.5px] sm:text-base font-bold text-[#003359] leading-snug block">
                            {faq.question}
                          </span>
                          {isOpen && (
                            <div className="mt-3 text-sm sm:text-[15px] text-slate-600 leading-[1.72] border-t border-slate-200/80 pt-3">
                              {faq.answer}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="text-slate-400 p-1 shrink-0 mt-0.5">
                        {isOpen ? (
                          <ChevronUp className="w-4.5 h-4.5 text-[#115eff]" />
                        ) : (
                          <ChevronDown className="w-4.5 h-4.5" />
                        )}
                      </div>
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Secretariat Assistance Footer */}
          {showFooterPrompt && (
            <div className="px-4 sm:px-6 py-5 bg-[#F8FAFC] border-t border-slate-200/90 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#003359] font-medium">
                <HelpCircle className="w-4.5 h-4.5 text-[#115eff] shrink-0" />
                <span>{footerPrompt}</span>
              </div>
              <a
                href={`mailto:${contactEmail || CONFERENCE_INFO.contactEmail}`}
                className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 bg-[#115eff] hover:bg-[#0b4be0] text-white text-sm font-semibold rounded-[4px] transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>{contactButtonLabel}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </SectionContainer>
  );
}
