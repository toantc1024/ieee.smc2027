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
  footerPrompt = "Need assistance with registration, invitation letters, or paper submissions?",
  contactButtonLabel = "Email Secretariat",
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

  const hasAnyCategory = safeItems.some((item) => Boolean(item.category?.trim()));
  const categories = hasAnyCategory
    ? [
        "All",
        ...Array.from(
          new Set(
            safeItems.map((item) => item.category?.trim()).filter(Boolean) as string[]
          )
        ),
      ]
    : ["All"];

  const indexedFaqs = safeItems.map((item, origIdx) => ({
    ...item,
    rawCategory: item.category?.trim() || "",
    category: item.category?.trim() || "General",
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
      <div className="py-7 sm:py-9">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] leading-tight text-[#004B87]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {categories.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`h-8 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    activeCategory === cat
                      ? "bg-[#00629B] text-white"
                      : "bg-[#F4F8FD] hover:border-[#00629B] text-[#2A4D77] hover:text-[#00629B] border border-[#D4E4F2]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="border border-[#D4E4F2] rounded-lg overflow-hidden bg-white">
          <div className="divide-y divide-[#E6F0FA] bg-white">
            {filteredFaqs.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-[#52739C]">
                No FAQ entries available.
              </div>
            ) : (
              filteredFaqs.map((faq) => {
                const isOpen = openIndex === faq.origIdx;
                return (
                  <div
                    key={faq.origIdx}
                    {...subItemAttr(["items", faq.origIdx])}
                    className={`px-4 sm:px-5 py-3.5 transition-colors ${
                      isOpen ? "bg-[#F4F8FD]" : "hover:bg-[#F9FCFF]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(faq.origIdx)}
                      aria-expanded={isOpen}
                      className="w-full text-left flex items-start justify-between gap-3 focus:outline-none cursor-pointer"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-5 flex-1 min-w-0">
                        {faq.rawCategory && (
                          <div className="w-24 sm:w-28 shrink-0 pt-0.5">
                            <span className="inline-block text-[10.5px] font-bold uppercase tracking-wider text-[#00629B]">
                              <span className="sr-only">Category: </span>
                              {faq.rawCategory}
                            </span>
                          </div>
                        )}

                        <div className="flex-1 min-w-0 max-w-[74ch]">
                          <span className="text-sm sm:text-[15px] font-bold text-[#004B87] leading-snug block">
                            {faq.question}
                          </span>
                          {isOpen && (
                            <div className="mt-2.5 text-xs sm:text-sm text-[#2A4D77] leading-relaxed border-t border-[#D4E4F2] pt-2.5">
                              {faq.answer}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="text-[#52739C] p-0.5 shrink-0 mt-0.5">
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-[#00629B]" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </div>
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {showFooterPrompt && (
            <div className="px-4 sm:px-5 py-3 bg-[#EBF4FB] border-t border-[#D4E4F2] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-[#004B87] font-medium">
                <HelpCircle className="w-4 h-4 text-[#00629B] shrink-0" />
                <span>{footerPrompt}</span>
              </div>
              <a
                href={`mailto:${contactEmail || CONFERENCE_INFO.contactEmail}`}
                className="inline-flex items-center gap-1.5 h-8.5 px-4 bg-[#00629B] hover:bg-[#004F7C] text-white text-xs sm:text-sm font-semibold rounded-md transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{contactButtonLabel}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </SectionContainer>
  );
}
