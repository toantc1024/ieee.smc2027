"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Users } from "lucide-react";
import type { PageBlock } from "@/modules/website-builder/types";
import { getBlockDefinition, resolveBlockProps } from "@/modules/website-builder/registry";
import { BlockErrorBoundary } from "@/modules/website-builder/components/canvas/block-error-boundary";
import { cn } from "@/lib/utils";
import { getBlockPresentation, isBlockHidden } from "@/modules/website-builder/utils/block-presentation";
import { PublicNestedBlock } from "@/modules/website-builder/components/canvas/columns-slot";

interface PublicPageRendererProps {
  blocks: PageBlock[];
}

export function PublicPageRenderer({ blocks }: PublicPageRendererProps) {
  const pathname = usePathname();
  const [expandHomeCommittees, setExpandHomeCommittees] = useState(false);

  if (!blocks || blocks.length === 0) {
    return null;
  }

  const isHomepage = pathname === "/";

  return (
    <div className="w-full flex flex-col min-h-[50vh]">
      {blocks.map((block, idx) => {
        if (isBlockHidden(block)) return null;

        const def = getBlockDefinition(block.type);
        const ComponentToRender = def?.render;
        const resolvedProps = resolveBlockProps(block.type, block.props);
        const presentation = getBlockPresentation(block);

        const isCommitteeBlock =
          block.type === "CommitteesSection" || block.type === "Committee";
        const allGroups = Array.isArray(resolvedProps.groups)
          ? resolvedProps.groups
          : null;
        const shouldTrimHomeCommittees = Boolean(
          isHomepage &&
            isCommitteeBlock &&
            allGroups &&
            allGroups.length > 3 &&
            !expandHomeCommittees
        );

        const finalProps = shouldTrimHomeCommittees
          ? { ...resolvedProps, groups: allGroups!.slice(0, 3) }
          : resolvedProps;

        return (
          <section
            key={block.id || idx}
            id={block.id}
            className={cn("w-full", presentation.className)}
            style={presentation.style}
          >
            <BlockErrorBoundary blockType={block.type} blockId={block.id}>
              {ComponentToRender ? (
                <>
                  <ComponentToRender
                    {...finalProps}
                    {...(block.type === "ColumnsSlot"
                      ? { builderBlockId: block.id, builderEditing: false }
                      : {})}
                  >
                    {block.children?.map((child) => (
                      <PublicNestedBlock key={child.id} block={child} />
                    ))}
                  </ComponentToRender>

                  {isHomepage &&
                    isCommitteeBlock &&
                    allGroups &&
                    allGroups.length > 3 && (
                      <div className="w-full bg-white border-b border-slate-200/80 pb-8 -mt-2">
                        <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)]">
                          <div className="rounded-2xl bg-slate-50 border border-slate-200/90 px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                              <div className="size-8 rounded-lg bg-[#115eff]/10 text-[#115eff] flex items-center justify-center shrink-0">
                                <Users className="size-4" />
                              </div>
                              <span>
                                Showing{" "}
                                <strong className="text-slate-900">
                                  {expandHomeCommittees
                                    ? `all ${allGroups.length}`
                                    : `3 of ${allGroups.length}`}
                                </strong>{" "}
                                leadership &amp; technical program committees
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandHomeCommittees((prev) => !prev)
                                }
                                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                              >
                                <span>
                                  {expandHomeCommittees
                                    ? "Show Top Leadership Only"
                                    : `Expand All ${allGroups.length} Groups`}
                                </span>
                                <ChevronDown
                                  className={cn(
                                    "size-3.5 transition-transform",
                                    expandHomeCommittees && "rotate-180"
                                  )}
                                />
                              </button>

                              <Link
                                href="/committees"
                                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#115eff] hover:bg-[#0b4be0] text-white text-xs font-bold shadow-xs transition-colors"
                              >
                                <span>Full Committee Directory</span>
                                <ArrowRight className="size-3.5" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                </>
              ) : (
                <div className="py-12 px-4 text-center text-slate-400 bg-slate-50 border-y border-slate-100">
                  <p className="text-sm">Section type: {block.type}</p>
                </div>
              )}
            </BlockErrorBoundary>
          </section>
        );
      })}
    </div>
  );
}
