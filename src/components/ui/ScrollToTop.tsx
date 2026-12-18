"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function ScrollToTop() {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname?.startsWith("/admin"));
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isAdminRoute) return;
    const handleScroll = () => {
      // Show button once user scrolls down 300px
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isAdminRoute]);

  if (isAdminRoute) {
    return null;
  }

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <div
      className={cn(
        "fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 transition-all duration-300 ease-out",
        isVisible
          ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
          : "opacity-0 translate-y-4 scale-90 pointer-events-none"
      )}
    >
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Move to top"
        title="Move to top"
        className={cn(
          "group/scrolltop relative flex items-center justify-center",
          "size-9 sm:size-10 rounded-full",
          "bg-white text-[#0066FF] border border-slate-200 shadow-lg",
          "hover:bg-[#0066FF] hover:text-white hover:border-white",
          "cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95"
        )}
      >
        <ArrowUp className="size-4 sm:size-4.5 relative z-10 transition-transform duration-200 group-hover/scrolltop:-translate-y-0.5" />

        <span className="absolute right-full mr-2.5 px-2.5 py-1 rounded-md bg-slate-900/95 text-white text-xs font-semibold whitespace-nowrap opacity-0 group-hover/scrolltop:opacity-100 transition-opacity duration-200 pointer-events-none shadow-md hidden sm:block border border-white/15">
          Move to top
        </span>
      </button>
    </div>
  );
}
