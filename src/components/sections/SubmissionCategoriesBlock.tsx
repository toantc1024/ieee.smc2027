"use client";

import React from "react";
import Image from "next/image";
import { BookOpen, Check, FileText, Layers } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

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
    image: "/assets/3d/paper-submission-3d.png",
    badge: "Regular Track",
    deadline: "April 08, 2027",
    title: "Regular Research Papers",
    description:
      "Original research contributions presenting novel theory, experimental validations, or major system architectures in SSE, CYB, or HMS.",
    checklist: [
      { text: "Standard IEEE 2-column PDF format" },
      { text: "Electronic submission portal", url: "https://ras.papercept.net" },
      { text: "Oral presentation in podium sessions" },
    ],
  },
  {
    image: "/assets/3d/special-sessions-3d.png",
    badge: "Special Sessions",
    deadline: "April 08, 2027",
    title: "Special Session Papers",
    description:
      "Targeted research papers submitted to approved special sessions exploring focused multidisciplinary problems.",
    checklist: [
      { text: "Proposals deadline: Feb 15, 2027" },
      { text: "Organized by domain experts" },
      { text: "Rigorous IEEE peer review" },
    ],
  },
  {
    image: "/assets/3d/workshops-3d.png",
    badge: "Workshops & Tutorials",
    deadline: "Feb 15 / Apr 08",
    title: "Workshops & Tutorials",
    description:
      "Proposals for hands-on workshops, technical tutorials, and accepted workshop technical papers.",
    checklist: [
      { text: "Proposal submission: Feb 15, 2027" },
      { text: "Acceptance notice: March 04, 2027" },
      { text: "Workshop paper deadline: Apr 08, 2027" },
    ],
  },
];

export interface SubmissionCategoriesBlockProps {
  title?: string;
  subtitle?: string;
  categories?: SubmissionCategoryItem[];
}

export function SubmissionCategoriesBlock({
  title = "Submission Categories & Paper Tracks",
  subtitle = "Choose the submission format aligned with your research contribution",
  categories = DEFAULT_SUBMISSION_CATEGORIES,
}: SubmissionCategoriesBlockProps) {
  const list = Array.isArray(categories) ? categories : [];
  const fallbackIcons = [FileText, Layers, BookOpen];

  return (
    <SectionContainer id="submission-categories" fullWidthBg="bg-white">
      <div className="px-4 sm:px-6 py-12 sm:py-16">
        {(title || subtitle) && (
          <div className="space-y-2.5 max-w-2xl pb-8">
            <div className="w-8 h-[2px] bg-[#115eff]" />
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#115eff]">
              Submission Formats
            </p>
            {title && (
              <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.025em] leading-[1.15] text-[#003359]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        )}

        {list.length === 0 ? (
          <div className="rounded-[4px] border border-dashed border-slate-300 bg-slate-50/50 p-8 text-center text-sm text-slate-500">
            No submission categories added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {list.map((cat, idx) => {
              const FallbackIcon = fallbackIcons[idx % fallbackIcons.length];
              const showCustomImage =
                cat.image && !cat.image.startsWith("/assets/3d/");

              return (
                <div
                  key={idx}
                  {...subItemAttr(["categories", idx])}
                  className="p-6 sm:p-7 border border-slate-200/90 hover:border-[#115eff] bg-white rounded-[4px] transition-colors flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <div className="w-10 h-10 rounded-[4px] bg-[#F4F7FB] border border-slate-200/90 text-[#115eff] group-hover:bg-[#115eff] group-hover:text-white group-hover:border-[#115eff] transition-colors flex items-center justify-center shrink-0">
                        {showCustomImage ? (
                          <Image
                            src={cat.image!}
                            alt={cat.title}
                            width={28}
                            height={28}
                            unoptimized
                            className="w-7 h-7 object-contain"
                          />
                        ) : (
                          <FallbackIcon className="w-5 h-5" />
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1 text-right">
                        {cat.badge && (
                          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#115eff]">
                            {cat.badge}
                          </span>
                        )}
                        {cat.deadline && (
                          <span className="font-mono tabular-nums text-xs font-semibold px-2 py-0.5 bg-slate-100 text-[#003359] rounded-[3px] border border-slate-200/80">
                            {cat.deadline}
                          </span>
                        )}
                      </div>
                    </div>
                    <h3 className="text-lg sm:text-[19px] font-bold text-[#003359] tracking-tight">
                      {cat.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>

                  {Array.isArray(cat.checklist) && cat.checklist.length > 0 && (
                    <div className="mt-6 pt-4 border-t border-slate-200/85 text-xs sm:text-[13px] text-slate-700 space-y-2">
                      {cat.checklist.map((item, cIdx) => (
                        <div
                          key={cIdx}
                          {...subItemAttr([
                            "categories",
                            idx,
                            "checklist",
                            cIdx,
                          ])}
                          className="flex items-start gap-2"
                        >
                          <Check className="w-4 h-4 text-[#115eff] shrink-0 mt-0.5" />
                          {item.url ? (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#003359] font-medium hover:text-[#115eff] underline underline-offset-3"
                            >
                              {item.text}
                            </a>
                          ) : (
                            <span>{item.text}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </SectionContainer>
  );
}
