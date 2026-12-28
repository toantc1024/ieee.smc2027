"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  Search,
  X,
  ArrowUpRight,
  CalendarDays,
  Newspaper,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import {
  MotionPillTabs,
  ViewportReveal,
  SPRING_LIFT,
  useMotionSafe,
} from "@/components/motion/motion-primitives";
import { POSTS_SYNC_CHANNEL } from "@/lib/post-sync";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";
import {
  DEFAULT_NEWS_ITEMS,
  getNewsDetailUrl,
  sanitizeNewsItems,
  type NewsItem,
} from "@/data/news-data";

export { DEFAULT_NEWS_ITEMS, getNewsDetailUrl, sanitizeNewsItems, type NewsItem };

export interface NewsListProps {
  title?: string;
  subtitle?: string;
  items?: NewsItem[];
  limit?: number;
}

export function NewsList({
  title = "Official Announcements & Updates",
  subtitle = "CFP milestones, proposal deadlines, and venue updates from the IEEE SMC 2027 Organizing Committee.",
  items: itemsProp,
  limit,
}: NewsListProps) {
  const pathname = usePathname();
  const isNewsPage = pathname === "/news";
  const motionSafe = useMotionSafe();

  const hasExplicitItems = Array.isArray(itemsProp) && itemsProp.length > 0;
  const [fetchedItems, setFetchedItems] = useState<NewsItem[]>(DEFAULT_NEWS_ITEMS);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (hasExplicitItems) return;
    let isMounted = true;

    const loadPosts = async () => {
      try {
        const res = await fetch("/api/posts", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (isMounted && data?.success && Array.isArray(data.posts)) {
          if (data.posts.length === 0) {
            setFetchedItems(DEFAULT_NEWS_ITEMS);
            return;
          }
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
              const plainSnippet = (p.content || "")
                .replace(/<[^>]*>/g, " ")
                .replace(/\s+/g, " ")
                .trim()
                .slice(0, 150);
              return {
                id: p.id,
                title: p.title,
                date: `${month}/${day}/${year}`,
                day,
                month,
                year,
                category: p.category || "Announcement",
                summary:
                  p.summary && p.summary.trim() !== p.title.trim()
                    ? p.summary
                    : plainSnippet,
                content: p.content,
                image: p.coverImage || "",
                viewCount: p.views || 0,
                slug: p.slug || p.id,
              };
            }
          );
          setFetchedItems(mapped);
        }
      } catch {
        if (isMounted) {
          setFetchedItems((prev) => (prev.length > 0 ? prev : DEFAULT_NEWS_ITEMS));
        }
      }
    };

    void loadPosts();

    const handleFocus = () => {
      if (document.visibilityState === "visible") {
        void loadPosts();
      }
    };

    window.addEventListener("focus", handleFocus);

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
      window.removeEventListener("focus", handleFocus);
      if (channel) channel.close();
    };
  }, [hasExplicitItems]);

  const items = useMemo(
    () => sanitizeNewsItems(hasExplicitItems ? itemsProp! : fetchedItems),
    [hasExplicitItems, itemsProp, fetchedItems]
  );

  const effectiveLimit = isNewsPage ? (limit ?? Infinity) : (limit ?? 3);
  const isPreviewMode = effectiveLimit <= 3 || items.length < 4;

  // Only show categories that actually have items
  const categoryTabs = useMemo(() => {
    const counts = new Map<string, number>();
    items.forEach((i) => {
      const cat = (i.category || "Announcement").trim();
      if (cat && cat !== "All") {
        counts.set(cat, (counts.get(cat) || 0) + 1);
      }
    });
    return [
      { id: "All", label: "All", count: items.length },
      ...Array.from(counts.entries()).map(([cat, count]) => ({
        id: cat,
        label: cat,
        count,
      })),
    ];
  }, [items]);

  const effectiveCategory = isPreviewMode ? "All" : activeCategory;

  const filteredAndSortedItems = useMemo(() => {
    const indexed = items.map((item, origIdx) => ({ item, origIdx }));
    const filtered = indexed.filter(({ item }) => {
      const matchesCat =
        effectiveCategory === "All" || item.category === effectiveCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      const timeA = new Date(
        `${a.item.year}-${a.item.month.padStart(2, "0")}-${a.item.day.padStart(2, "0")}`
      ).getTime();
      const timeB = new Date(
        `${b.item.year}-${b.item.month.padStart(2, "0")}-${b.item.day.padStart(2, "0")}`
      ).getTime();
      return (Number.isNaN(timeB) ? 0 : timeB) - (Number.isNaN(timeA) ? 0 : timeA);
    });
  }, [items, effectiveCategory, searchQuery]);

  // On homepage, keep scannable 3 cards; on /news or active search show all
  const visibleItems = useMemo(() => {
    if ((isNewsPage && limit === undefined) || searchQuery.trim()) {
      return filteredAndSortedItems;
    }
    return filteredAndSortedItems.slice(0, effectiveLimit);
  }, [filteredAndSortedItems, isNewsPage, limit, searchQuery, effectiveLimit]);

  return (
    <SectionContainer id="news" fullWidthBg="bg-white">
      <div className="py-10 sm:py-14 space-y-6">
        <ViewportReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#023051]/10 text-[#023051] text-[11px] font-bold uppercase tracking-wider">
              <Newspaper className="size-3.5" />
              Conference Bulletin
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#023051]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm text-slate-600 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {!isNewsPage && (
            <Link
              href="/news"
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-slate-100 hover:bg-[#023051] border border-slate-200 hover:border-[#023051] text-[#023051] hover:text-white text-xs sm:text-sm font-semibold transition-colors self-start md:self-auto shrink-0 whitespace-nowrap group/all"
            >
              <span>View All Bulletins</span>
              <ArrowUpRight className="size-4 text-[#023051] group-hover/all:text-white transition-colors" />
            </Link>
          )}
        </ViewportReveal>

        {/* Filter & Search Bar — only shown on full archive (>= 4 items & not 3-card preview) */}
        {(!isPreviewMode || isNewsPage) && (
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {!isPreviewMode ? (
              <MotionPillTabs
                tabs={categoryTabs}
                activeId={activeCategory}
                onChange={setActiveCategory}
                groupId="news-category-pill"
                variant="light"
              />
            ) : (
              <div />
            )}

            {isNewsPage && (
              <div className="relative w-full lg:w-72 shrink-0">
                <Search className="size-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  aria-label="Search conference announcements"
                  placeholder="Search announcements..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9.5 pr-8 h-10 bg-slate-50 focus:bg-white border border-slate-200 focus:border-[#023051] rounded-xl text-xs sm:text-sm text-[#023051] placeholder:text-slate-400 focus:outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Responsive Card Grid */}
        {visibleItems.length === 0 ? (
          <div className="p-10 text-center bg-slate-50 border border-slate-200 rounded-2xl text-slate-600 text-sm">
            No announcements match your selected filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleItems.map(({ item: news, origIdx }) => {
              const detailUrl = getNewsDetailUrl(news);
              const formattedDate = (() => {
                const parsed = new Date(
                  `${news.year}-${news.month.padStart(2, "0")}-${news.day.padStart(2, "0")}T00:00:00`
                );
                if (Number.isNaN(parsed.getTime())) return news.date;
                return parsed.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                });
              })();

              return (
                <motion.article
                  key={news.id}
                  {...(hasExplicitItems ? subItemAttr(["items", origIdx]) : {})}
                  whileHover={motionSafe ? { y: -4 } : undefined}
                  transition={SPRING_LIFT}
                  className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-lg hover:border-[#023051]/40 transition-shadow"
                >
                  <Link
                    href={detailUrl}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 border-b border-slate-100 block"
                  >
                    {news.image && !failedImages[news.id] ? (
                      <Image
                        src={news.image}
                        alt={news.title}
                        fill
                        unoptimized
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [news.id]: true,
                          }))
                        }
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center p-6 bg-gradient-to-br from-slate-50 via-white to-[#F8FAFC]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/logo/ieee-smc-2027-conference-lockup-transparent.png"
                          alt="IEEE SMC 2027"
                          className="max-h-14 max-w-full object-contain"
                        />
                      </div>
                    )}
                    {news.category && (
                      <span className="absolute top-3 left-3 z-10 inline-flex items-center rounded-lg bg-[#023051]/85 backdrop-blur-md text-white px-2.5 py-1 text-[11px] font-semibold">
                        {news.category}
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-5 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <CalendarDays className="size-3.5 text-[#023051]" />
                        <span>{formattedDate}</span>
                      </div>

                      <Link href={detailUrl} className="block">
                        <h3 className="line-clamp-2 text-base font-bold tracking-tight text-[#023051] group-hover:text-[#023051] transition-colors leading-snug">
                          {news.title}
                        </h3>
                      </Link>

                      {news.summary && (
                        <p className="line-clamp-2 text-xs sm:text-[13.5px] leading-relaxed text-slate-600">
                          {news.summary}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <Link
                        href={detailUrl}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#023051] group-hover:text-[#03406B] transition-colors"
                      >
                        <span>Read Bulletin</span>
                        <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </SectionContainer>
  );
}

export default NewsList;
