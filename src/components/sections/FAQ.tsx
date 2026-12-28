"use client";

import React, { useState, useMemo } from "react";
import { HelpCircle, Mail } from "lucide-react";
import { FAQS, CONFERENCE_INFO } from "@/data/conference";
import { SectionContainer } from "@/components/layout/SectionContainer";
import {
  MotionPillTabs,
  SmoothAccordionItem,
  ViewportReveal,
} from "@/components/motion/motion-primitives";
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
  items,
  title = "Frequently Asked Questions",
  subtitle = "Quick answers on IEEE paper formatting, deadlines, registration, and Vietnam travel.",
  footerPrompt = "Need assistance with paper submissions, invitation letters, or registration?",
  contactButtonLabel = "Email Secretariat",
  contactEmail = CONFERENCE_INFO.contactEmail,
  showFooterPrompt = true,
}: FAQProps) {
  const shouldShowFooterPrompt = Boolean(showFooterPrompt && footerPrompt);
  const resolvedTitle = title || "Frequently Asked Questions";

  const safeItems = useMemo(() => {
    if (items === undefined) return FAQS;
    return Array.isArray(items) ? items : [];
  }, [items]);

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

  const indexedFaqs = useMemo(
    () =>
      safeItems.map((item, origIdx) => ({
        ...item,
        rawCategory: item.category?.trim() || "",
        category: item.category?.trim() || "General",
        origIdx,
      })),
    [safeItems]
  );

  const categoryTabs = useMemo(() => {
    const uniqueCats = Array.from(
      new Set(
        safeItems
          .map((item) => item.category?.trim())
          .filter(Boolean) as string[]
      )
    );
    if (uniqueCats.length <= 1) return [];
    return [
      { id: "All", label: "All", count: safeItems.length },
      ...uniqueCats.map((cat) => ({
        id: cat,
        label: cat,
        count: indexedFaqs.filter((f) => f.category === cat).length,
      })),
    ];
  }, [safeItems, indexedFaqs]);

  const filteredFaqs = useMemo(
    () =>
      indexedFaqs.filter(
        (item) => activeCategory === "All" || item.category === activeCategory
      ),
    [indexedFaqs, activeCategory]
  );

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    const nextList = indexedFaqs.filter(
      (item) => cat === "All" || item.category === cat
    );
    setOpenIndex(nextList.length > 0 ? nextList[0].origIdx : null);
  };

  return (
    <SectionContainer id="faq" fullWidthBg="bg-[#F8FAFC]">
      <div className="py-10 sm:py-14 space-y-6">
        <ViewportReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8EFF5] text-[#023051] text-[11px] font-bold uppercase tracking-wider">
              <HelpCircle className="size-3.5" />
              Author &amp; Delegate Helpdesk
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold tracking-tight text-[#023051]">
              {resolvedTitle}
            </h2>
            {subtitle && (
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {categoryTabs.length > 1 && (
            <MotionPillTabs
              tabs={categoryTabs}
              activeId={activeCategory}
              onChange={handleCategoryChange}
              groupId="faq-category-pill"
              variant="light"
            />
          )}
        </ViewportReveal>

        {filteredFaqs.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center text-sm text-slate-500">
            No FAQ entries available.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {filteredFaqs.map((faq) => (
              <div
                key={faq.origIdx}
                {...subItemAttr(["items", faq.origIdx])}
              >
                <SmoothAccordionItem
                  isOpen={openIndex === faq.origIdx}
                  onToggle={() =>
                    setOpenIndex(openIndex === faq.origIdx ? null : faq.origIdx)
                  }
                  badge={
                    faq.rawCategory ? (
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold shrink-0 transition-colors ${
                          openIndex === faq.origIdx
                            ? "bg-[#023051] text-white"
                            : "bg-slate-100 text-[#023051] border border-slate-200"
                        }`}
                      >
                        <span className="sr-only">Category: </span>
                        {faq.rawCategory}
                      </span>
                    ) : undefined
                  }
                  title={faq.question}
                >
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    {faq.answer}
                  </p>
                </SmoothAccordionItem>
              </div>
            ))}
          </div>
        )}

        {shouldShowFooterPrompt && (
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-[#023051] font-medium">
              <div className="size-8 rounded-lg bg-[#023051] text-white shadow-2xs flex items-center justify-center shrink-0">
                <HelpCircle className="size-4" />
              </div>
              <span>{footerPrompt}</span>
            </div>
            <a
              href={`mailto:${contactEmail || CONFERENCE_INFO.contactEmail}`}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 bg-[#023051] hover:bg-[#03406B] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors shrink-0"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{contactButtonLabel}</span>
            </a>
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
