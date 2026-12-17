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
      { text: "Electronic submission via PaperCept", url: "https://ras.papercept.net" },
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
      <div className="py-7 sm:py-9">
        {(title || subtitle) && (
          <div className="space-y-1 max-w-2xl pb-5">
            {title && (
              <h2 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.02em] leading-tight text-[#004B87]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#3B5F8A] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        )}

        {list.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#BFD5EA] bg-[#F4F8FD] p-6 text-center text-sm text-[#52739C]">
            No submission categories added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {list.map((cat, idx) => {
              const FallbackIcon = fallbackIcons[idx % fallbackIcons.length];
              const showCustomImage =
                cat.image && !cat.image.startsWith("/assets/3d/");

              return (
                <div
                  key={idx}
                  {...subItemAttr(["categories", idx])}
                  className="p-4 sm:p-5 border border-[#D4E4F2] hover:border-[#00629B] bg-white rounded-lg transition-colors flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3.5">
                      <div className="w-9 h-9 rounded-md bg-[#EBF4FB] text-[#00629B] border border-[#BFD5EA] group-hover:bg-[#00629B] group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                        {showCustomImage ? (
                          <Image
                            src={cat.image!}
                            alt={cat.title}
                            width={24}
                            height={24}
                            unoptimized
                            className="w-6 h-6 object-contain"
                          />
                        ) : (
                          <FallbackIcon className="w-4 h-4" />
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1 text-right">
                        {cat.badge && (
                          <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#00629B]">
                            {cat.badge}
                          </span>
                        )}
                        {cat.deadline && (
                          <span className="tabular-nums text-[11px] font-semibold px-2 py-0.5 bg-[#F2F7FC] text-[#004B87] rounded border border-[#D4E4F2]">
                            {cat.deadline}
                          </span>
                        )}
                      </div>
                    </div>
                    <h3 className="text-base font-bold text-[#004B87] tracking-tight">
                      {cat.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#2A4D77] leading-relaxed">
                      {cat.description}
                    </p>
                  </div>

                  {Array.isArray(cat.checklist) && cat.checklist.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-[#E6F0FA] text-xs text-[#2A4D77] space-y-1.5">
                      {cat.checklist.map((item, cIdx) => (
                        <div
                          key={cIdx}
                          {...subItemAttr([
                            "categories",
                            idx,
                            "checklist",
                            cIdx,
                          ])}
                          className="flex items-start gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5 text-[#00629B] shrink-0 mt-0.5" />
                          {item.url ? (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#004B87] font-semibold hover:text-[#00629B] underline underline-offset-2"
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
