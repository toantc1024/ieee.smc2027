import React from "react";

interface SectionContainerProps {
  children: React.ReactNode;
  className?: string;
  fullWidthBg?: string;
  hasSideBorders?: boolean;
  borderBottom?: boolean;
  borderColor?: string;
  id?: string;
}

/**
 * SectionContainer provides clean full-width section bands with content
 * aligned to the site width (no vertical side grid lines).
 */
export function SectionContainer({
  children,
  className = "",
  fullWidthBg = "bg-white",
  hasSideBorders = false,
  borderBottom = true,
  borderColor = "border-slate-200/80",
  id,
}: SectionContainerProps) {
  return (
    <section
      id={id}
      className={`w-full ${fullWidthBg} [:where(.builder-has-custom-bg)_&]:!bg-transparent relative ${
        borderBottom ? `border-b ${borderColor}` : ""
      } ${hasSideBorders ? "page-border-x-dark" : ""}`}
    >
      <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)]">
        <div className={`w-full relative ${className}`}>
          {children}
        </div>
      </div>
    </section>
  );
}
