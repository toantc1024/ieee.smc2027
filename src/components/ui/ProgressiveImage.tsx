"use client";

import React, { useEffect, useRef, useState } from "react";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ProgressiveImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  containerClassName?: string;
  priority?: boolean;
  sizes?: string;
  fallbackLabel?: string;
  draggable?: boolean;
  onError?: () => void;
}

/**
 * Progressive lazy-first image loader with soft blurry shimmer placeholder
 * and automatic conference brand fallback on broken/missing URLs.
 */
export function ProgressiveImage({
  src,
  alt,
  className,
  containerClassName,
  priority = false,
  sizes,
  fallbackLabel = "IEEE SMC 2027",
  draggable,
  onError,
}: ProgressiveImageProps) {
  const cleanSrc = typeof src === "string" ? src.trim() : "";
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [fallbackLogoFailed, setFallbackLogoFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const isFailed = !cleanSrc || failedSrc === cleanSrc;
  const isLoaded = Boolean(cleanSrc && loadedSrc === cleanSrc);

  useEffect(() => {
    const el = imgRef.current;
    if (el && cleanSrc && el.complete && el.naturalWidth > 0) {
      setLoadedSrc(cleanSrc);
    }
  }, [cleanSrc]);

  if (isFailed) {
    return (
      <div
        className={cn(
          "relative flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F8FAFC] via-white to-[#EEF3F7] p-5 text-center select-none",
          containerClassName
        )}
      >
        {!fallbackLogoFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/logo/ieee-smc-2027-conference-lockup-transparent.png"
            alt={fallbackLabel}
            loading="lazy"
            decoding="async"
            onError={() => setFallbackLogoFailed(true)}
            className="max-h-12 max-w-[78%] object-contain opacity-90"
          />
        ) : (
          <>
            <div className="size-10 rounded-xl bg-[#023051] text-white flex items-center justify-center shadow-2xs">
              <ImageIcon className="size-5" />
            </div>
            <span className="text-xs font-bold text-[#023051]">
              {fallbackLabel}
            </span>
          </>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative h-full w-full overflow-hidden bg-slate-100",
        containerClassName
      )}
    >
      {/* Blurry Shimmer Skeleton Layer (visible first until full photo finishes decoding) */}
      {!isLoaded && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-slate-100 via-[#E8EFF5]/80 to-slate-100 animate-pulse"
        />
      )}

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={cleanSrc}
        alt={alt}
        sizes={sizes}
        draggable={draggable}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        onLoad={() => setLoadedSrc(cleanSrc)}
        onError={() => {
          setFailedSrc(cleanSrc);
          onError?.();
        }}
        className={cn(
          "relative z-[2] h-full w-full object-cover transition-[filter,transform,opacity] duration-500 ease-out",
          isLoaded
            ? "blur-0 scale-100 opacity-100"
            : "blur-md scale-[1.04] opacity-75",
          className
        )}
      />
    </div>
  );
}

export default ProgressiveImage;
