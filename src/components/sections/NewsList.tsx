"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CarouselNavButton } from "@/components/ui/CarouselNavButton";
import { cn } from "@/lib/utils";
import { POSTS_SYNC_CHANNEL } from "@/lib/post-sync";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

import { DEFAULT_NEWS_ITEMS, getNewsDetailUrl, type NewsItem } from "@/data/news-data";
export { DEFAULT_NEWS_ITEMS, getNewsDetailUrl, type NewsItem };

export interface NewsListProps {
  title?: string;
  subtitle?: string;
  items?: NewsItem[];
}

export function NewsList({
  title = "Conference News & Announcements",
  subtitle = "Stay updated with the latest milestones, partnership alerts, and program schedules",
  items: itemsProp,
}: NewsListProps) {
  const router = useRouter();
  const hasExplicitItems = Array.isArray(itemsProp) && itemsProp.length > 0;
  const [fetchedItems, setItems] = useState<NewsItem[]>([]);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState<boolean>(() => !hasExplicitItems);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const items = useMemo(
    () =>
      hasExplicitItems
        ? Array.isArray(itemsProp)
          ? itemsProp
          : []
        : fetchedItems,
    [hasExplicitItems, itemsProp, fetchedItems]
  );
  const isLoading = !hasExplicitItems && loading;

  useEffect(() => {
    if (hasExplicitItems) return;
    let isMounted = true;

    const loadPosts = async () => {
      try {
        const res = await fetch("/api/posts", { cache: "no-store" });
        const data = await res.json();
        if (isMounted && data?.success && Array.isArray(data.posts)) {
          const mapped: NewsItem[] = data.posts.map(
            (p: {
              id: string;
              title: string;
              publishedAt?: string | null;
              createdAt: string;
              category?: string | null;
              summary?: string | null;
              content: string;
              coverImage?: string | null;
              views?: number;
              slug?: string;
            }) => {
              const dateObj = new Date(p.publishedAt || p.createdAt);
              const day = String(dateObj.getDate()).padStart(2, "0");
              const month = String(dateObj.getMonth() + 1).padStart(2, "0");
              const year = String(dateObj.getFullYear());
              return {
                id: p.id,
                title: p.title,
                date: `${day}/${month}/${year}`,
                day,
                month,
                year,
                category: p.category || "Announcements",
                summary: p.summary || p.title,
                content: p.content,
                image: p.coverImage || "",
                viewCount: p.views || 0,
                externalUrl: p.slug ? `#${p.slug}` : undefined,
                slug: p.slug || p.id,
              };
            }
          );
          setItems(mapped);
        }
      } catch (err) {
        console.error("Failed to load live news posts:", err);
        if (isMounted) {
          setItems((prev) => (prev.length > 0 ? prev : DEFAULT_NEWS_ITEMS));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void loadPosts();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadPosts();
      }
    }, 6000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        void loadPosts();
      }
    };

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(POSTS_SYNC_CHANNEL);
      channel.onmessage = () => {
        void loadPosts();
      };
    } catch {
      // BroadcastChannel unavailable
    }

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      if (channel) channel.close();
    };
  }, [hasExplicitItems]);

  // Scrollable categories (excluding "All" which is pinned to the left)
  const categories = useMemo(() => {
    const base = [
      "Partnership",
      "Program",
      "Deadline",
      "Keynote",
      "Call for Papers",
      "Workshops",
      "Special Sessions",
      "Announcements",
    ];
    const fromItems = items.map((i) => i.category).filter(Boolean);
    return Array.from(new Set([...base, ...fromItems])).filter((c) => c !== "All");
  }, [items]);

  // Category scrolling & dragging state (for the top filter bar)
  const categoryScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollCatLeft, setCanScrollCatLeft] = useState(false);
  const [canScrollCatRight, setCanScrollCatRight] = useState(false);
  const isDraggingCat = useRef(false);
  const dragCatStartX = useRef(0);
  const dragCatScrollLeft = useRef(0);
  const hasDraggedCat = useRef(false);

  const checkCategoryScroll = useCallback(() => {
    const el = categoryScrollRef.current;
    if (!el) return;
    setCanScrollCatLeft(el.scrollLeft > 4);
    setCanScrollCatRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  useEffect(() => {
    checkCategoryScroll();
    const el = categoryScrollRef.current;
    if (el) {
      el.addEventListener("scroll", checkCategoryScroll, { passive: true });
      window.addEventListener("resize", checkCategoryScroll);
    }
    return () => {
      el?.removeEventListener("scroll", checkCategoryScroll);
      window.removeEventListener("resize", checkCategoryScroll);
    };
  }, [checkCategoryScroll, categories]);

  const onCatPointerDown = useCallback((e: React.PointerEvent) => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    const el = categoryScrollRef.current;
    if (!el) return;
    isDraggingCat.current = true;
    hasDraggedCat.current = false;
    dragCatStartX.current = e.clientX;
    dragCatScrollLeft.current = el.scrollLeft;
  }, []);

  const onCatPointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDraggingCat.current) return;
    const el = categoryScrollRef.current;
    if (!el) return;
    const deltaX = e.clientX - dragCatStartX.current;
    if (Math.abs(deltaX) > 15) {
      hasDraggedCat.current = true;
      el.scrollLeft = dragCatScrollLeft.current - deltaX;
    }
  }, []);

  const onCatPointerUp = useCallback(() => {
    if (!isDraggingCat.current) return;
    isDraggingCat.current = false;
    if (hasDraggedCat.current) {
      setTimeout(() => {
        hasDraggedCat.current = false;
      }, 50);
    }
  }, []);

  const scrollCategories = (dir: "left" | "right") => {
    categoryScrollRef.current?.scrollBy({
      left: dir === "left" ? -240 : 240,
      behavior: "smooth",
    });
  };

  const handleCategorySelect = useCallback((cat: string) => {
    if (hasDraggedCat.current) return;
    setActiveCategory(cat);
  }, []);

  // Filter and sort items (newest first)
  const filteredAndSortedItems = useMemo(() => {
    const indexed = items.map((item, origIdx) => ({ item, origIdx }));
    const result = indexed.filter(({ item }) => {
      const matchesCategory =
        activeCategory === "All" || item.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    return [...result].sort((a, b) => {
      const timeA = new Date(
        `${a.item.year}-${a.item.month.padStart(2, "0")}-${a.item.day.padStart(2, "0")}`
      ).getTime();
      const timeB = new Date(
        `${b.item.year}-${b.item.month.padStart(2, "0")}-${b.item.day.padStart(2, "0")}`
      ).getTime();
      return timeB - timeA; // newest first
    });
  }, [items, activeCategory, searchQuery]);

  // -------------------------------------------------------------
  // CAROUSEL LOGIC: Track scrolling, progressive blur, chevrons
  // -------------------------------------------------------------
  const cardsTrackRef = useRef<HTMLDivElement>(null);
  const [canScrollCardsLeft, setCanScrollCardsLeft] = useState(false);
  const [canScrollCardsRight, setCanScrollCardsRight] = useState(false);
  const isDraggingCards = useRef(false);
  const dragCardsStartX = useRef(0);
  const dragCardsScrollLeft = useRef(0);
  const hasDraggedCards = useRef(false);

  const checkCardsScroll = useCallback(() => {
    const el = cardsTrackRef.current;
    if (!el) return;
    setCanScrollCardsLeft(el.scrollLeft > 10);
    setCanScrollCardsRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  }, []);

  useEffect(() => {
    const el = cardsTrackRef.current;
    if (!el) return;
    checkCardsScroll();
    el.addEventListener("scroll", checkCardsScroll, { passive: true });
    window.addEventListener("resize", checkCardsScroll);
    return () => {
      el.removeEventListener("scroll", checkCardsScroll);
      window.removeEventListener("resize", checkCardsScroll);
    };
  }, [checkCardsScroll, filteredAndSortedItems]);

  // Reset scroll to start when filters change
  useEffect(() => {
    const el = cardsTrackRef.current;
    if (el) {
      el.scrollLeft = 0;
      checkCardsScroll();
    }
  }, [activeCategory, searchQuery, checkCardsScroll]);

  const scrollCards = (direction: "prev" | "next") => {
    const el = cardsTrackRef.current;
    if (!el) return;
    const cardEl = el.querySelector("article");
    const step = cardEl ? cardEl.clientWidth + 24 : 380;
    el.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: "smooth",
    });
  };

  const onCardsPointerDown = useCallback((e: React.PointerEvent) => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    const el = cardsTrackRef.current;
    if (!el) return;
    isDraggingCards.current = true;
    hasDraggedCards.current = false;
    dragCardsStartX.current = e.clientX;
    dragCardsScrollLeft.current = el.scrollLeft;
  }, []);

  const onCardsPointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDraggingCards.current) return;
    const el = cardsTrackRef.current;
    if (!el) return;
    const deltaX = e.clientX - dragCardsStartX.current;
    if (Math.abs(deltaX) > 10) {
      hasDraggedCards.current = true;
      el.scrollLeft = dragCardsScrollLeft.current - deltaX;
    }
  }, []);

  const onCardsPointerUp = useCallback(() => {
    if (!isDraggingCards.current) return;
    isDraggingCards.current = false;
    if (hasDraggedCards.current) {
      setTimeout(() => {
        hasDraggedCards.current = false;
      }, 50);
    }
  }, []);

  return (
    <SectionContainer id="news" fullWidthBg="bg-white">
      {/* Direct Section Header */}
      <div className="pt-7 sm:pt-9 pb-4 w-full flex flex-col sm:flex-row sm:items-end justify-between gap-3">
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
        <Link
          href="/news"
          className="inline-flex items-center gap-1 h-8.5 px-3.5 rounded-md bg-[#F2F7FC] hover:bg-[#E2EFFA] border border-[#BFD5EA] text-[#004B87] text-xs font-semibold transition-colors self-start sm:self-auto shrink-0"
        >
          <span>View All News</span>
          <ChevronRight className="w-3.5 h-3.5 text-[#00629B]" />
        </Link>
      </div>

      {/* Controls Container: Search + Category Filter Tabs */}
      <div className="space-y-2.5 w-full">
        <div className="relative w-full">
          <Search className="w-3.5 h-3.5 text-[#52739C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            aria-label="Search conference news and announcements"
            placeholder="Search news, announcements, tracks, speakers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-9 h-9 bg-[#F4F8FD] hover:bg-[#EBF4FB] focus:bg-white border border-[#D4E4F2] focus:border-[#00629B] rounded-md text-xs sm:text-sm text-[#004B87] placeholder:text-[#7B99BD] focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#52739C] hover:text-[#004B87] rounded transition-colors cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2">
          {/* Fixed "All" tab */}
          <button
            type="button"
            onClick={() => handleCategorySelect("All")}
            className={cn(
              "shrink-0 rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer select-none border",
              activeCategory === "All"
                ? "bg-[#00629B] text-white border-[#00629B]"
                : "bg-white text-[#2A4D77] border-[#D4E4F2] hover:border-[#00629B] hover:text-[#00629B]"
            )}
          >
            All
          </button>

          {/* Separator */}
          <div className="h-5 w-px shrink-0 bg-[#D4E4F2]" />

          {/* Scrollable category badges with two-side fade + chevron */}
          <div className="relative min-w-0 flex-1 overflow-hidden">
            <div
              className={cn(
                "pointer-events-none absolute inset-y-0 left-0 z-10 w-8 sm:w-12 bg-gradient-to-r from-background to-transparent transition-opacity duration-300",
                canScrollCatLeft ? "opacity-100" : "opacity-0"
              )}
            />
            {canScrollCatLeft && (
              <button
                type="button"
                onClick={() => scrollCategories("left")}
                className="absolute left-1 top-1/2 z-20 -translate-y-1/2 hidden sm:flex size-7 items-center justify-center rounded-full border border-border bg-white/95 backdrop-blur-xs shadow-md transition-all hover:scale-105 hover:border-primary/50 cursor-pointer"
                aria-label="Scroll left"
              >
                <ChevronLeft className="size-3.5 text-primary" />
              </button>
            )}

            <div
              className={cn(
                "pointer-events-none absolute inset-y-0 right-0 z-10 w-8 sm:w-12 bg-gradient-to-l from-background to-transparent transition-opacity duration-300",
                canScrollCatRight ? "opacity-100" : "opacity-0"
              )}
            />
            {canScrollCatRight && (
              <button
                type="button"
                onClick={() => scrollCategories("right")}
                className="absolute right-1 top-1/2 z-20 -translate-y-1/2 hidden sm:flex size-7 items-center justify-center rounded-full border border-border bg-white/95 backdrop-blur-xs shadow-md transition-all hover:scale-105 hover:border-primary/50 cursor-pointer"
                aria-label="Scroll right"
              >
                <ChevronRight className="size-3.5 text-primary" />
              </button>
            )}

            <div
              ref={categoryScrollRef}
              className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1 px-0.5 cursor-grab active:cursor-grabbing select-none touch-pan-x"
              onPointerDown={onCatPointerDown}
              onPointerMove={onCatPointerMove}
              onPointerUp={onCatPointerUp}
              onPointerCancel={onCatPointerUp}
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategorySelect(activeCategory === cat ? "All" : cat)}
                  className={cn(
                    "shrink-0 whitespace-nowrap rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer border",
                    activeCategory === cat
                      ? "bg-[#00629B] text-white border-[#00629B]"
                      : "bg-white text-[#2A4D77] border-[#D4E4F2] hover:border-[#00629B] hover:text-[#00629B]"
                  )}
                >
                  {cat}
                </button>
              ))}

              {canScrollCatRight && <div className="shrink-0 w-6" />}
            </div>
          </div>
        </div>
      </div>

      {/* NEWS CAROUSEL with Progressive Blur & Left/Right Chevrons */}
      <div className="relative w-full pt-2 pb-7 sm:pb-9 group/carousel">
        {isLoading ? (
          <div className="p-8 text-center bg-[#F4F8FD] border border-[#D4E4F2] rounded-lg text-[#52739C] text-sm">
            Loading published announcements...
          </div>
        ) : filteredAndSortedItems.length === 0 ? (
          <div className="p-8 text-center bg-[#F4F8FD] border border-[#D4E4F2] rounded-lg text-[#3B5F8A] text-sm">
            No announcements found matching your filter criteria.
          </div>
        ) : (
          <div className="relative w-full overflow-hidden">
            {/* Left side fade — natural pure gradient matching hcmute-website-frontend */}
            <div
              className={cn(
                "pointer-events-none absolute inset-y-0 left-0 z-20 w-10 sm:w-16 lg:w-20 bg-gradient-to-r from-white to-transparent transition-opacity duration-300",
                canScrollCardsLeft ? "opacity-100" : "opacity-0"
              )}
            />

            {/* Left Chevron Navigation Button */}
            <div
              className={cn(
                "absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-30 transition-all duration-300",
                canScrollCardsLeft
                  ? "opacity-100 pointer-events-auto scale-100"
                  : "opacity-0 pointer-events-none scale-90"
              )}
            >
              <CarouselNavButton
                direction="prev"
                onClick={() => scrollCards("prev")}
                variant="light"
                size="md"
                className="border-[#D4E4F2] bg-white/95 backdrop-blur-xs hover:border-[#00629B]"
              />
            </div>

            {/* Right side fade */}
            <div
              className={cn(
                "pointer-events-none absolute inset-y-0 right-0 z-20 w-12 sm:w-20 lg:w-24 bg-gradient-to-l from-white to-transparent transition-opacity duration-300",
                canScrollCardsRight ? "opacity-100" : "opacity-0"
              )}
            />

            {/* Right Chevron Navigation Button */}
            <div
              className={cn(
                "absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-30 transition-all duration-300",
                canScrollCardsRight
                  ? "opacity-100 pointer-events-auto scale-100"
                  : "opacity-0 pointer-events-none scale-90"
              )}
            >
              <CarouselNavButton
                direction="next"
                onClick={() => scrollCards("next")}
                variant="light"
                size="md"
                className="border-[#D4E4F2] bg-white/95 backdrop-blur-xs hover:border-[#00629B]"
              />
            </div>

            {/* Horizontal Scrolling Cards Carousel Track */}
            <div
              ref={cardsTrackRef}
              onPointerDown={onCardsPointerDown}
              onPointerMove={onCardsPointerMove}
              onPointerUp={onCardsPointerUp}
              onPointerLeave={onCardsPointerUp}
              className="flex items-stretch gap-4 overflow-x-auto scrollbar-none py-2.5 cursor-grab active:cursor-grabbing select-none touch-pan-x"
            >
              {filteredAndSortedItems.map(({ item: news, origIdx }) => {
                const detailUrl = getNewsDetailUrl(news);

                return (
                  <article
                    key={news.id}
                    {...(hasExplicitItems ? subItemAttr(["items", origIdx]) : {})}
                    onClick={() => {
                      if (hasDraggedCards.current) return;
                      router.push(detailUrl);
                    }}
                    className="w-[82vw] max-w-[320px] sm:w-[320px] lg:w-[345px] shrink-0 group/card relative flex flex-col overflow-hidden rounded-lg bg-white border border-[#D4E4F2] transition-colors hover:border-[#00629B] cursor-pointer select-none"
                  >
                    {/* Image Container with aspect-[16/10] & Category Badge */}
                    <div className="relative overflow-hidden border-b border-[#E6F0FA]">
                      <Link
                        href={detailUrl}
                        onClick={(e) => {
                          if (hasDraggedCards.current) e.preventDefault();
                        }}
                        className="block relative aspect-[16/10] w-full overflow-hidden bg-[#EBF4FB]"
                      >
                        {news.image && !failedImages[news.id] ? (
                          <Image
                            ref={(imgEl) => {
                              if (
                                imgEl &&
                                imgEl.complete &&
                                imgEl.naturalWidth === 0 &&
                                !failedImages[news.id]
                              ) {
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [news.id]: true,
                                }));
                              }
                            }}
                            src={news.image}
                            alt={news.title}
                            fill
                            unoptimized
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [news.id]: true }))
                            }
                            className="object-cover transition-transform duration-300 will-change-transform group-hover/card:scale-[1.03]"
                            sizes="(max-width: 640px) 85vw, (max-width: 1024px) 330px, 350px"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center p-5 bg-gradient-to-br from-[#F4F8FD] via-white to-[#E2EFFA]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src="/logo/ieee-smc-2027-conference-lockup-transparent.png"
                              alt="IEEE SMC 2027"
                              className="max-h-full max-w-full object-contain opacity-95 transition-transform duration-200 group-hover/card:scale-[1.03]"
                            />
                          </div>
                        )}
                        {news.category && (
                          <span className="absolute top-2.5 left-2.5 z-10 inline-flex items-center rounded bg-white/95 backdrop-blur-xs text-[#00629B] px-2 py-0.5 text-[11px] font-bold border border-[#D4E4F2]">
                            {news.category}
                          </span>
                        )}
                      </Link>
                    </div>

                    {/* Card Content Area */}
                    <div className="flex flex-1 flex-col p-4">
                      <div className="mb-1.5 flex items-center gap-1.5 tabular-nums text-xs font-medium text-[#52739C]">
                        <CalendarDays className="size-3.5 text-[#00629B]" />
                        <span>{news.date}</span>
                      </div>

                      <Link
                        href={detailUrl}
                        onClick={(e) => {
                          if (hasDraggedCards.current) e.preventDefault();
                        }}
                        className="block"
                      >
                        <h3 className="line-clamp-2 text-sm sm:text-[15px] font-bold tracking-tight text-[#004B87] transition-colors duration-200 group-hover/card:text-[#00629B]">
                          {news.title}
                        </h3>
                      </Link>

                      {news.summary && (
                        <p className="mt-1.5 line-clamp-2 text-xs sm:text-[13px] leading-relaxed text-[#2A4D77]">
                          {news.summary}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </SectionContainer>
  );
}

export default NewsList;
