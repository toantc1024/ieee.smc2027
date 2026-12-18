"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CarouselNavButtonProps {
  direction: "prev" | "next";
  onClick: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  className?: string;
  size?: "sm" | "md";
  variant?: "light" | "glass";
  disabled?: boolean;
}

export function CarouselNavButton({
  direction,
  onClick,
  onMouseEnter,
  onMouseLeave,
  className,
  size = "sm",
  variant = "light",
  disabled = false,
}: CarouselNavButtonProps) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  const sizeClasses = size === "sm" ? "size-8.5 sm:size-9" : "size-9 sm:size-10";
  const iconSize = size === "sm" ? "size-4 sm:size-4.5" : "size-4.5 sm:size-5";

  const variantClasses =
    variant === "glass"
      ? "bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/30 hover:border-white/60 text-white"
      : "bg-white hover:bg-[#EBF3FF] border border-[#E2E8F0] hover:border-[#0066FF] text-[#0066FF] hover:text-[#0052CC]";

  const iconColor =
    variant === "glass"
      ? "text-white"
      : "text-[#0066FF] group-hover/nav:text-[#0052CC]";

  return (
    <button
      type="button"
      aria-label={direction === "prev" ? "Previous slide" : "Next slide"}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      disabled={disabled}
      className={cn(
        "group/nav relative overflow-hidden rounded-md border transition-colors duration-200 flex items-center justify-center shrink-0 cursor-pointer",
        sizeClasses,
        variantClasses,
        disabled && "opacity-0 pointer-events-none invisible select-none",
        className
      )}
    >
      <Icon
        className={cn(
          "relative z-10 transition-transform duration-200 stroke-[2]",
          iconColor,
          iconSize
        )}
      />
    </button>
  );
}
