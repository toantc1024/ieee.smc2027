"use client";

import React from "react";
import { motion } from "motion/react";
import { BookOpen, Check, FileText, Layers } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import { ViewportReveal, SPRING_LIFT } from "@/components/motion/motion-primitives";

export interface SubmissionCategoryChecklistItem {
  text: string;
  url?: string;
}

export interface SubmissionCategoryItem {
  image?: string;
  badge: string;
  deadline: string;
  title: string;
  description: string;
  checklist: SubmissionCategoryChecklistItem[];
}

export const DEFAULT_SUBMISSION_CATEGORIES: SubmissionCategoryItem[] = [
  {
    badge: "Regular Papers",
    deadline: "Apr 08, 2027",
    title: "Regular Research Papers",
    description:
      "Original contributions presenting novel theory, algorithms, experiments, or systems architectures in SSE, CYB, or HMS.",
    checklist: [
      { text: "IEEE 2-column US Letter PDF" },
      { text: "Acceptance notice: May 30, 2027" },
      { text: "Camera-ready PDF: Jul 15, 2027" },
    ],
  },
  {
    badge: "Special Sessions",
    deadline: "Feb 15 / Apr 08",
    title: "Special Session Proposals & Papers",
    description:
      "Focused multidisciplinary research sessions organized by 2–4 international domain experts.",
    checklist: [
      { text: "Session proposals: Feb 15, 2027" },
      { text: "Proposal decision: Mar 04, 2027" },
      { text: "Full papers due: Apr 08, 2027" },
    ],
  },
  {
    badge: "Workshops & Tutorials",
    deadline: "Feb 15 / Apr 08",
    title: "Workshops & Hands-On Tutorials",
    description:
      "Half-day or full-day interactive workshops and tutorials preceding the main technical program.",
    checklist: [
      { text: "Proposal deadline: Feb 15, 2027" },
      { text: "Acceptance notice: Mar 04, 2027" },
      { text: "Workshop papers: Apr 08, 2027" },
    ],
  },
];

export interface SubmissionCategoriesBlockProps {
  title?: string;
  subtitle?: string;
  categories?: SubmissionCategoryItem[];
}

export function SubmissionCategoriesBlock({
  title = "Submission Tracks & Deadlines",
  subtitle = "Select the contribution category matching your manuscript or session proposal.",
  categories,
}: SubmissionCategoriesBlockProps) {
  const list = Array.isArray(categories)
    ? categories
    : DEFAULT_SUBMISSION_CATEGORIES;
  const fallbackIcons = [FileText, Layers, BookOpen];

  return (
    <SectionContainer id="submission-categories" fullWidthBg="bg-[#F8FAFC]">
      <ViewportReveal className="py-7 sm:py-9 space-y-5">
        {(title || subtitle) && (
          <div className="space-y-1 max-w-2xl">
            {title && (
              <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#023051]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {list.map((cat, idx) => {
            const Icon = fallbackIcons[idx % fallbackIcons.length];
            return (
              <motion.div
                key={idx}
                {...subItemAttr(["categories", idx])}
                whileHover={{ y: -3 }}
                transition={SPRING_LIFT}
                className="rounded-2xl bg-white border border-slate-200/90 hover:border-[#023051]/40 p-5 shadow-2xs hover:shadow-md transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {cat.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cat.image}
                          alt={cat.title}
                          className="w-9 h-9 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-xl bg-[#023051] text-white shadow-2xs flex items-center justify-center shrink-0">
                          <Icon className="w-4.5 h-4.5" />
                        </div>
                      )}
                      {cat.badge && (
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#023051]">
                          {cat.badge}
                        </span>
                      )}
                    </div>
                    {cat.deadline && (
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#E8EFF5] text-[#023051] border border-[#023051]/20 text-[11px] font-bold">
                        {cat.deadline}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-extrabold text-[#023051] leading-snug">
                      {cat.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </div>

                {(cat.checklist || []).length > 0 && (
                  <ul className="space-y-1.5 pt-3 border-t border-slate-100">
                    {(cat.checklist || []).map((item, cIdx) => (
                      <li
                        key={cIdx}
                        {...subItemAttr(["categories", idx, "checklist", cIdx])}
                        className="flex items-start gap-2 text-[13.5px] text-[#023051]/90 font-medium"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                        {item.url ? (
                          <a
                            href={item.url}
                            className="text-[#023051] hover:underline"
                          >
                            {item.text}
                          </a>
                        ) : (
                          <span>{item.text}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            );
          })}
        </div>
      </ViewportReveal>
    </SectionContainer>
  );
}

export default SubmissionCategoriesBlock;
