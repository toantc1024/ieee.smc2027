"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
  useContext,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence, type Variants } from "motion/react";
import {
  Phone,
  Mail,
  Search,
  X,
  ArrowUpRight,
  FileDown,
  FileText,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  User,
} from "lucide-react";
import {
  CONFERENCE_INFO,
  TECHNICAL_TRACKS as CFP_TRACKS,
} from "@/data/conference";
import {
  HeaderConfig,
  NavLinkItem,
  NavSubItem,
  NavColumnItem,
  NavPromoCard,
  DEFAULT_HEADER_DATA,
  DEFAULT_NAV_PROMO_CARDS,
  normalizeHeaderConfig,
  triggerHasMegaMenu,
  splitCenteredNavLinks,
  buildMobileNavItems,
} from "@/lib/header-config";
import { getNavIcon } from "@/lib/nav-icons";
import { isExternalOrFileHref } from "@/lib/footer-config";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { subscribeCmsUpdates } from "@/lib/cms-live-sync";
import { BuilderBlockContext } from "@/modules/website-builder/utils/sub-item-path";

/* ─── Stripe Direction-Aware Animation Variants (Exact Smooth Ease from HCM-UTE) ─── */
const SMOOTH_EASE = [0.25, 0.1, 0.25, 1] as const;

const stripeContentVariants: Variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 90 : direction < 0 ? -90 : 0,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: {
      x: {
        type: "tween",
        ease: SMOOTH_EASE,
        duration: 0.32,
      },
      opacity: {
        duration: 0.26,
        ease: "easeInOut",
      },
    },
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -90 : direction < 0 ? 90 : 0,
    opacity: 0,
    transition: {
      x: {
        type: "tween",
        ease: SMOOTH_EASE,
        duration: 0.28,
      },
      opacity: {
        duration: 0.2,
        ease: "easeInOut",
      },
    },
  }),
};

interface OmniboxItem {
  title: string;
  subtitle?: string;
  tag: string;
  href: string;
  keywords: string;
  isDownload?: boolean;
}

const OMNIBOX_QUICK_ITEMS: OmniboxItem[] = [
  {
    title: "Call for Papers & Manuscript Submission",
    subtitle: "Full 6-page IEEE double-column PDF guidelines",
    tag: "CFP",
    href: "/submissions",
    keywords: "cfp paper submit deadline page limit overlength papercept",
  },
  {
    title: "Technical Tracks — All 69 Topics",
    subtitle: "Systems Science, Cybernetics, and Human-Machine Systems",
    tag: "69 Topics",
    href: "/submissions#tracks",
    keywords: "tracks topics sse cyb hms systems cybernetics human machine",
  },
  {
    title: "IEEE LaTeX Conference Template (.zip)",
    subtitle: "Official IEEEtran LaTeX archive for IEEE SMC 2027",
    tag: ".ZIP",
    href: "/templates/IEEE-SMC-2027-LaTeX-Template.zip",
    keywords: "template latex zip tex ieeetran format manuscript download",
    isDownload: true,
  },
  {
    title: "IEEE Microsoft Word Template (.docx)",
    subtitle: "Official US Letter double-column Word template",
    tag: ".DOCX",
    href: "/templates/IEEE-SMC-2027-Word-Template.docx",
    keywords: "template word docx doc microsoft format manuscript download",
    isDownload: true,
  },
  {
    title: "Official Call for Papers Brochure (.pdf)",
    subtitle: "Printable IEEE SMC 2027 CFP overview & deadlines",
    tag: ".PDF",
    href: "/cfp-ieee-smc-2027.pdf",
    keywords: "brochure pdf flyer cfp download official",
    isDownload: true,
  },
  {
    title: "Important Dates & Deadlines",
    subtitle: "Paper deadline Apr 08, 2027 • Conference Oct 6–10, 2027",
    tag: "Timeline",
    href: "/submissions#dates",
    keywords: "dates deadline april february may july october camera ready",
  },
  {
    title: "Registration & Early Bird Fees",
    subtitle: "IEEE Member, Non-Member, Student & Life Member tiers",
    tag: "Registration",
    href: "/registration",
    keywords: "registration fee price early bird usd vnd payoo wire invoice",
  },
  {
    title: "Delegate Portal, QR Badge & Visa Support",
    subtitle: "Manage papers, payment receipts, and invitation letters",
    tag: "Portal",
    href: "/portal",
    keywords: "portal login pass badge qr receipt visa letter delegate",
  },
  {
    title: "5-Day Program & Technical Sessions",
    subtitle: "Keynote speakers, tutorials, workshops & parallel tracks",
    tag: "Program",
    href: "/program/sessions",
    keywords: "program schedule sessions keynote workshop tutorial plenary",
  },
  {
    title: "Sheraton Saigon Hotel & Vietnam 90-Day e-Visa",
    subtitle: "88 Dong Khoi Street, District 1, Ho Chi Minh City",
    tag: "Travel",
    href: "/travel",
    keywords: "visa evisa hotel sheraton airport sgn metro travel hcmc saigon",
  },
  {
    title: "Organizing & Advisory Committees",
    subtitle: "General Chairs, Program Chairs & Steering Board",
    tag: "Committees",
    href: "/committees",
    keywords: "committee chair general steering program hcmute ieee",
  },
  {
    title: "News & Official Announcements",
    subtitle: "Updates from IEEE SMC Society & HCM-UTE Host Committee",
    tag: "News",
    href: "/news",
    keywords: "news announcements updates press release",
  },
];

/* ─── Reusable HCM-UTE Promo Card Block (Dot Pattern Default, Vibrant #0066FF Gradient + White UTE Flower on Hover) ─── */
export const PromoCardBlock = React.memo(function PromoCardBlock({
  promoCard,
  closeMenu,
  className,
}: {
  promoCard: NavPromoCard;
  closeMenu: () => void;
  className?: string;
}) {
  const resolvedHref = promoCard.href || "/submissions";
  const isHttp = isExternalOrFileHref(resolvedHref);

  const cardInner = (
    <>
      {/* 1. Dot Pattern at bottom-right fading out to edges (Default state) */}
      <div
        className="absolute inset-0 bg-[radial-gradient(#94a3b8_1.3px,transparent_1.3px)] [background-size:12px_12px] opacity-60 group-hover/promo:opacity-0 transition-opacity duration-300 pointer-events-none z-[1] [mask-image:radial-gradient(ellipse_55%_48%_at_bottom_right,white_10%,transparent_58%)]"
        aria-hidden="true"
      />

      {/* 2. White Grid Pattern on hover */}
      <div
        className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.14)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:16px_16px] opacity-0 group-hover/promo:opacity-100 transition-opacity duration-300 pointer-events-none z-[1] [mask-image:radial-gradient(ellipse_55%_48%_at_bottom_right,white_15%,transparent_65%)]"
        aria-hidden="true"
      />

      {/* 3. UTE Flower in bottom right — Default subtle watermark */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/flower-ute.png"
        alt=""
        className="pointer-events-none absolute -bottom-10 -right-10 w-52 h-52 object-contain select-none opacity-[0.06] group-hover/promo:opacity-0 transition-opacity duration-300 z-[1]"
        aria-hidden="true"
      />

      {/* 4. UTE Flower in bottom right — Crisp White Watermark on Hover */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/flower-ute-white.png"
        alt=""
        className="pointer-events-none absolute -bottom-10 -right-10 w-52 h-52 object-contain select-none opacity-0 group-hover/promo:opacity-35 transition-opacity duration-300 z-[1]"
        aria-hidden="true"
      />

      {/* 5. Top Image Banner */}
      {promoCard.image && (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 z-[2]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={promoCard.image}
            alt={promoCard.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover/promo:scale-105"
          />
          {promoCard.badge && (
            <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/95 text-[#0066FF] backdrop-blur-sm shadow-sm group-hover/promo:bg-white group-hover/promo:text-[#0066FF] transition-colors">
              {promoCard.badge}
            </div>
          )}
        </div>
      )}

      {/* 6. Bottom Content Area */}
      <div className="relative z-[2] p-3.5 flex flex-col gap-1">
        <h4 className="text-[13.5px] font-bold text-slate-900 group-hover/promo:text-white transition-colors duration-200 leading-snug">
          {promoCard.title}
        </h4>
        {promoCard.description && (
          <p className="text-[11.5px] text-slate-600 group-hover/promo:text-white/90 transition-colors duration-200 font-normal leading-relaxed line-clamp-3 whitespace-pre-line break-words text-left">
            {promoCard.description}
          </p>
        )}
        <span className="text-[12px] font-bold text-[#0066FF] group-hover/promo:text-white transition-colors duration-200 inline-flex items-center gap-1 mt-1 group-hover/promo:gap-1.5">
          {promoCard.ctaText || "Explore now"}
          <span aria-hidden="true">›</span>
        </span>
      </div>
    </>
  );

  const sharedClasses = cn(
    "group/promo relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/90",
    "bg-white hover:bg-gradient-to-br hover:from-[#0066FF] hover:to-[#0052CC] hover:border-[#0066FF]",
    "shadow-sm hover:shadow-xl hover:shadow-[#0066FF]/25 transition-all duration-300 transform-gpu cursor-pointer no-underline",
    className
  );

  if (isHttp) {
    return (
      <a
        href={resolvedHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={closeMenu}
        className={sharedClasses}
      >
        {cardInner}
      </a>
    );
  }

  return (
    <Link href={resolvedHref} onClick={closeMenu} className={sharedClasses}>
      {cardInner}
    </Link>
  );
});

/* ─── Featured Promo Column (Exact Vertical Stripe Card + UTE Flower Watermark) ─── */
const FeaturedPromoColumn = React.memo(function FeaturedPromoColumn({
  promoCard,
  closeMenu,
  side = "right",
}: {
  promoCard: NavPromoCard;
  closeMenu: () => void;
  side?: "left" | "right";
}) {
  return (
    <div
      className={cn(
        "w-56 xl:w-64 shrink-0 py-6 flex flex-col justify-start self-stretch",
        side === "left" ? "pr-4 xl:pr-5" : "pl-4 xl:pl-5"
      )}
    >
      <div className="group/col relative pb-2 mb-3">
        <h3 className="text-[13px] font-bold text-slate-900 tracking-normal whitespace-nowrap">
          {promoCard.badge || "Spotlight"}
        </h3>
        <div className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-slate-200/80 rounded-full" />
        <div className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-[#0066FF] via-indigo-500 to-red-500 rounded-full scale-x-0 group-hover/col:scale-x-100 origin-left transition-transform duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)]" />
      </div>

      <PromoCardBlock promoCard={promoCard} closeMenu={closeMenu} />
    </div>
  );
});

/* ─── Mega Menu Column Scroll Container with Seamless Progressive Fade ─── */
function MegaMenuColumnScroll({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollUp(el.scrollTop > 2);
    setCanScrollDown(el.scrollTop < el.scrollHeight - el.clientHeight - 4);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
      checkScroll();
    }
  }, [children, checkScroll]);

  return (
    <div className={cn("relative flex-1 min-h-0 flex flex-col", className)}>
      <div
        className={cn(
          "absolute inset-x-0 top-0 z-20 h-8 transition-opacity duration-200 bg-gradient-to-b from-white via-white/85 to-transparent flex items-start justify-center pt-0.5",
          canScrollUp
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        )}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            scrollRef.current?.scrollBy({ top: -140, behavior: "smooth" });
          }}
          className="group/chevron flex items-center justify-center size-5 rounded-full bg-white shadow-xs border border-slate-200 text-[#0066FF] hover:bg-[#0066FF] hover:text-white transition-all duration-150 cursor-pointer"
          aria-label="Scroll up"
        >
          <ChevronUp className="size-3 transition-transform group-hover/chevron:-translate-y-0.5" />
        </button>
      </div>

      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="overflow-y-auto max-h-[calc(100vh-13.5rem)] pb-2 scrollbar-none mega-menu-scrollbar overscroll-contain flex flex-col flex-1"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {children}
      </div>

      <div
        className={cn(
          "absolute inset-x-0 bottom-0 z-20 h-10 transition-opacity duration-200 bg-gradient-to-t from-white via-white/85 to-transparent flex items-end justify-center pb-1",
          canScrollDown
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        )}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            scrollRef.current?.scrollBy({ top: 140, behavior: "smooth" });
          }}
          className="group/chevron flex items-center justify-center size-6 rounded-full bg-white shadow-xs border border-slate-200 text-[#0066FF] hover:bg-[#0066FF] hover:text-white transition-all duration-150 cursor-pointer animate-bounce"
          aria-label="Scroll down"
        >
          <ChevronDown className="size-3.5 transition-transform group-hover/chevron:translate-y-0.5" />
        </button>
      </div>
    </div>
  );
}

/* ─── Mega Menu Item (Full-width row, solid Active Blue #0066FF background & white text on hover) ─── */
const StripeMenuItem = React.memo(function StripeMenuItem({
  link,
  closeMenu,
  columnPosition = "middle",
  hasAnyIconInCol = false,
}: {
  link: NavSubItem;
  closeMenu: () => void;
  columnPosition?: "first" | "middle" | "last";
  hasAnyIconInCol?: boolean;
}) {
  const hasIcon = Boolean(link.icon);
  const isExternal = isExternalOrFileHref(link.href || "", link.isExternal);
  const isWordWrap = link.wordWrap ?? true;
  const labelText = link.title || "";
  const lines = labelText ? labelText.split("\n") : [];

  const colPadding =
    columnPosition === "first"
      ? "pl-3.5 xl:pl-5 pr-4 xl:pr-6"
      : columnPosition === "last"
        ? "pl-4 xl:pl-6 pr-3.5 xl:pr-5"
        : "px-4 xl:px-6";

  const content = (
    <div
      className={cn(
        "group/item w-full flex items-start gap-2.5 py-2.5 rounded-xl transition-colors duration-150 cursor-pointer min-w-0 select-none",
        colPadding,
        "hover:bg-[#0066FF] hover:text-white",
        link.featured && "bg-[#0066FF]/[0.05] border-l-2 border-[#0066FF]"
      )}
    >
      {hasIcon ? (
        <div className="size-6 rounded-lg bg-[#0066FF]/10 text-[#0066FF] group-hover/item:bg-white/20 group-hover/item:text-white flex items-center justify-center shrink-0 mt-0.5 transition-colors">
          {React.createElement(getNavIcon(link.icon), {
            className: "w-3.5 h-3.5",
          })}
        </div>
      ) : hasAnyIconInCol ? (
        <div className="size-6 shrink-0" aria-hidden="true" />
      ) : null}

      <div className="flex-1 flex flex-col min-w-0 text-left">
        <div
          title={labelText}
          className={cn(
            "text-[14px] xl:text-[14.5px] font-bold text-slate-900 group-hover/item:text-white transition-colors leading-snug min-w-0 flex flex-col text-left",
            !isWordWrap && "truncate"
          )}
        >
          {lines.length > 0 ? (
            lines.map((line, lIdx) => (
              <span
                key={lIdx}
                className={cn(
                  "block leading-snug text-left min-h-[1.25em]",
                  isWordWrap
                    ? "whitespace-pre-line break-words [overflow-wrap:anywhere]"
                    : "truncate"
                )}
              >
                {line || "\u00A0"}
              </span>
            ))
          ) : (
            <span className="block leading-snug text-left">{labelText}</span>
          )}
        </div>
        {link.description && (
          <span className="text-[11.5px] text-slate-500 group-hover/item:text-white/85 transition-colors leading-snug mt-0.5 line-clamp-2">
            {link.description}
          </span>
        )}
      </div>

      {(link.badge || link.featured) && (
        <span className="shrink-0 text-[9.5px] font-extrabold uppercase px-1.5 py-0.5 rounded-md bg-[#0066FF]/10 text-[#0066FF] group-hover/item:bg-white group-hover/item:text-[#0066FF] transition-colors mt-0.5">
          {link.badge || "Open"}
        </span>
      )}

      {isExternal && (
        <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-slate-400 group-hover/item:text-white transition-colors ml-auto mt-0.5" />
      )}
    </div>
  );

  if (isExternal) {
    return (
      <a
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={closeMenu}
        className="w-full block no-underline focus:outline-none"
      >
        {content}
      </a>
    );
  }

  return (
    <Link
      href={link.href || "/"}
      onClick={closeMenu}
      className="w-full block no-underline focus:outline-none"
    >
      {content}
    </Link>
  );
});

/* ─── Dynamic Height Animated Mega Menu Container ─── */
const DynamicHeightMenu = React.memo(function DynamicHeightMenu({
  activeItem,
  resolvedPromoCard,
  direction,
  closeMenu,
  columns,
}: {
  activeItem: NavLinkItem;
  resolvedPromoCard?: NavPromoCard;
  direction: number;
  closeMenu: () => void;
  columns: NavColumnItem[];
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState<number | "auto">("auto");

  useEffect(() => {
    const el = contentRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    let rafId: number | null = null;
    const ro = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.height > 0) {
        const maxAllowed =
          typeof window !== "undefined"
            ? Math.max(200, window.innerHeight - 88)
            : 800;
        const h = Math.min(Math.round(entry.contentRect.height), maxAllowed);
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          setContentHeight(h);
        });
      }
    });

    try {
      ro.observe(el);
    } catch {}

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      try {
        ro.disconnect();
      } catch {}
    };
  }, [activeItem?.id, columns, resolvedPromoCard]);

  const columnsHavePromo = columns.some(
    (c) => Boolean(c.promoCard) || c.type === "promo-card"
  );
  const showFeaturedPromo = Boolean(resolvedPromoCard && !columnsHavePromo);
  const promoOnLeft = activeItem.promoCardPosition === "left";

  return (
    <motion.div
      animate={{ height: contentHeight }}
      transition={{
        height: {
          type: "tween",
          ease: SMOOTH_EASE,
          duration: 0.3,
        },
      }}
      className="overflow-hidden relative transform-gpu will-change-[height] max-h-[calc(100vh-5.5rem)] flex flex-col"
    >
      <div ref={contentRef} className="w-full">
        <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)] py-0 overflow-hidden relative">
          <AnimatePresence mode="popLayout" custom={direction} initial={false}>
            <motion.div
              key={activeItem.id}
              custom={direction}
              variants={stripeContentVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="w-full transform-gpu will-change-[transform,opacity]"
            >
              <div className="flex flex-col lg:flex-row items-stretch w-full divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80">
                {showFeaturedPromo && promoOnLeft && resolvedPromoCard && (
                  <FeaturedPromoColumn
                    promoCard={resolvedPromoCard}
                    closeMenu={closeMenu}
                    side="left"
                  />
                )}

                {columns.map((col, idx) => {
                  const isFirst = idx === 0 && !(showFeaturedPromo && promoOnLeft);
                  const isLast =
                    idx === columns.length - 1 &&
                    !(showFeaturedPromo && !promoOnLeft);
                  const columnPosition = isFirst
                    ? "first"
                    : isLast
                      ? "last"
                      : "middle";
                  const colPadding = isFirst
                    ? "pl-3.5 xl:pl-5 pr-4 xl:pr-6"
                    : isLast
                      ? "pl-4 xl:pl-6 pr-3.5 xl:pr-5"
                      : "px-4 xl:px-6";
                  const hasAnyIconInCol = col.links?.some((l) => Boolean(l.icon));

                  return (
                    <div
                      key={col.id}
                      className="group/col flex flex-col min-w-0 flex-1 self-stretch py-6 px-0"
                    >
                      {/* Fixed Title Header */}
                      <div className={cn("relative pb-2 mb-2 shrink-0", colPadding)}>
                        <h3 className="text-[13.5px] font-extrabold text-slate-900 tracking-normal whitespace-pre-line transition-colors">
                          {col.title}
                        </h3>
                        <div
                          className={cn(
                            "absolute bottom-0 h-[1.5px] bg-slate-200/80 rounded-full",
                            isFirst
                              ? "left-3.5 xl:left-5 right-4 xl:right-6"
                              : isLast
                                ? "left-4 xl:left-6 right-3.5 xl:right-5"
                                : "left-4 xl:left-6 right-4 xl:right-6"
                          )}
                        />
                        <div
                          className={cn(
                            "absolute bottom-0 h-[1.5px] bg-gradient-to-r from-[#0066FF] via-indigo-500 to-red-500 rounded-full scale-x-0 group-hover/col:scale-x-100 origin-left transition-transform duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)]",
                            isFirst
                              ? "left-3.5 xl:left-5 right-4 xl:right-6"
                              : isLast
                                ? "left-4 xl:left-6 right-3.5 xl:right-5"
                                : "left-4 xl:left-6 right-4 xl:right-6"
                          )}
                        />
                      </div>

                      <MegaMenuColumnScroll>
                        {col.promoCard && col.promoPosition === "top" && (
                          <div className={cn("mb-2 shrink-0", colPadding)}>
                            <PromoCardBlock
                              promoCard={col.promoCard}
                              closeMenu={closeMenu}
                            />
                          </div>
                        )}

                        {col.type !== "promo-card" && (
                          <div className="flex flex-col flex-1 w-full gap-0.5 px-1">
                            {col.links.map((link) => (
                              <StripeMenuItem
                                key={link.id}
                                link={link}
                                closeMenu={closeMenu}
                                columnPosition={columnPosition}
                                hasAnyIconInCol={hasAnyIconInCol}
                              />
                            ))}
                          </div>
                        )}

                        {col.promoCard &&
                          (col.promoPosition === "bottom" || !col.promoPosition) && (
                            <div className={cn("mt-2 shrink-0", colPadding)}>
                              <PromoCardBlock
                                promoCard={col.promoCard}
                                closeMenu={closeMenu}
                              />
                            </div>
                          )}
                      </MegaMenuColumnScroll>
                    </div>
                  );
                })}

                {showFeaturedPromo && !promoOnLeft && resolvedPromoCard && (
                  <FeaturedPromoColumn
                    promoCard={resolvedPromoCard}
                    closeMenu={closeMenu}
                    side="right"
                  />
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
});

/* ─── Top Nav Items (Exact HCM-UTE Solid Vibrant Active Blue #0066FF Trigger Pills) ─── */
function NavItems({
  items,
  allItems,
  pathname,
  activeMenuId,
  align = "start",
  position = "all",
  handleMouseEnter,
  handleMouseLeave,
  handleClick,
  closeMenu,
}: {
  items: NavLinkItem[];
  allItems: NavLinkItem[];
  pathname: string | null;
  activeMenuId: string | null;
  align?: "between" | "start" | "center" | "end";
  position?: "left" | "right" | "all";
  handleMouseEnter: (id: string, index?: number) => void;
  handleMouseLeave: () => void;
  handleClick: (id: string, index?: number) => void;
  closeMenu: () => void;
}) {
  const router = useRouter();
  const [scrollSpyTarget, setScrollSpyTarget] = useState<{
    href: string;
    navId: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (pathname !== "/") {
      setScrollSpyTarget(null);
      return;
    }

    const sectionMap: Array<{ id: string; navHref: string; navId: string }> = [
      { id: "cfp", navHref: "/submissions", navId: "nav-submissions" },
      { id: "tracks", navHref: "/submissions", navId: "nav-submissions" },
      { id: "dates", navHref: "/submissions", navId: "nav-submissions" },
      { id: "templates", navHref: "/submissions", navId: "nav-submissions" },
      { id: "cfp-policies", navHref: "/submissions", navId: "nav-submissions" },
      { id: "submission-categories", navHref: "/submissions", navId: "nav-submissions" },
      { id: "submission-portals", navHref: "/submissions", navId: "nav-submissions" },
      { id: "cfp-brochure", navHref: "/submissions", navId: "nav-submissions" },
      { id: "keynotes", navHref: "/program", navId: "nav-program" },
      { id: "schedule", navHref: "/program", navId: "nav-program" },
      { id: "workshops", navHref: "/program", navId: "nav-program" },
      { id: "awards", navHref: "/program", navId: "nav-program" },
      { id: "committees", navHref: "/committees", navId: "nav-committees" },
      { id: "committee", navHref: "/committees", navId: "nav-committees" },
      { id: "registration-fees", navHref: "/registration", navId: "nav-registration" },
      { id: "reg-content", navHref: "/registration", navId: "nav-registration" },
      { id: "venue", navHref: "/travel", navId: "nav-travel" },
      { id: "video", navHref: "/travel", navId: "nav-travel" },
      { id: "travel-guide", navHref: "/travel", navId: "nav-travel" },
      { id: "travel-attractions", navHref: "/travel", navId: "nav-travel" },
      { id: "visa", navHref: "/travel", navId: "nav-travel" },
      { id: "transit-logistics", navHref: "/travel", navId: "nav-travel" },
      { id: "news", navHref: "/news", navId: "nav-news" },
    ];

    const handleScrollSpy = () => {
      if (window.scrollY < 380) {
        setScrollSpyTarget({ href: "/", navId: "nav-home" });
        return;
      }
      const probeY = window.scrollY + 200;
      let matched = { href: "/", navId: "nav-home" };
      for (const s of sectionMap) {
        const el = document.getElementById(s.id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          const bottom = top + el.offsetHeight;
          if (probeY >= top && probeY < bottom) {
            matched = { href: s.navHref, navId: s.navId };
            break;
          }
        }
      }
      setScrollSpyTarget(matched);
    };

    handleScrollSpy();
    window.addEventListener("scroll", handleScrollSpy, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScrollSpy);
    };
  }, [pathname]);

  return (
    <div
      className={cn(
        "flex items-center flex-nowrap h-full",
        align === "center" &&
          "justify-center w-full gap-0.5 sm:gap-1 lg:gap-1 xl:gap-1.5 2xl:gap-2",
        align === "between" && "justify-between w-full gap-0.5 xl:gap-1.5",
        align === "start" &&
          "justify-start w-full gap-0.5 sm:gap-1 lg:gap-1 xl:gap-1.5 2xl:gap-2",
        align === "end" &&
          "justify-end w-full gap-0.5 sm:gap-1 lg:gap-1 xl:gap-1.5 2xl:gap-2"
      )}
    >
      {items.map((item, index) => {
        const globalIdx = allItems.findIndex((i) => i.id === item.id);
        const hasMegaMenu = triggerHasMegaMenu(item);
        const isDirectLink = !hasMegaMenu;
        const itemHref = item.href || "/";

        const isRouteActive = Boolean(
          pathname === "/" && scrollSpyTarget
            ? item.id === scrollSpyTarget.navId ||
                itemHref === scrollSpyTarget.href
            : pathname &&
                itemHref &&
                !itemHref.startsWith("/#") &&
                (itemHref === "/"
                  ? pathname === "/"
                  : pathname === itemHref ||
                    pathname.startsWith(`${itemHref}/`))
        );
        const isActive =
          activeMenuId === item.id || (!activeMenuId && isRouteActive);

        const isFirst = index === 0;
        const isLast = index === items.length - 1;
        const edgeOffsetClass =
          position === "left" && isFirst
            ? "-ml-1.5 xl:-ml-2"
            : (position === "right" || position === "all") && isLast
              ? "-mr-1.5 xl:-mr-2"
              : "";

        const triggerClasses = cn(
          "group/btn inline-flex items-center justify-center gap-0.5 lg:gap-1 font-bold text-[12px] lg:text-[12.5px] xl:text-[13.5px] px-2.5 xl:px-3 h-9 rounded-lg transition-all duration-150 cursor-pointer select-none whitespace-nowrap z-10 focus:outline-none",
          isActive
            ? "bg-[#0066FF] text-white shadow-sm shadow-[#0066FF]/20 hover:bg-[#0052CC] hover:text-white"
            : "text-slate-800 hover:bg-[#0066FF] hover:text-white hover:shadow-sm hover:shadow-[#0066FF]/20"
        );

        return (
          <div
            key={item.id}
            className={cn(
              "relative flex items-center h-full py-1.5 px-0.5 shrink-0 group/nav-item",
              activeMenuId === item.id &&
                "before:absolute before:top-0 before:bottom-[-8px] before:inset-x-0 before:content-[''] before:pointer-events-auto",
              edgeOffsetClass
            )}
            onMouseEnter={() => {
              if (hasMegaMenu) {
                handleMouseEnter(item.id, globalIdx >= 0 ? globalIdx : index);
              } else {
                closeMenu();
              }
            }}
            onMouseLeave={handleMouseLeave}
          >
            {isDirectLink ? (
              isExternalOrFileHref(itemHref, item.isExternal) ? (
                <a
                  href={itemHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeMenu}
                  className={triggerClasses}
                >
                  <span>{item.name}</span>
                </a>
              ) : (
                <Link
                  href={itemHref}
                  onClick={() => {
                    closeMenu();
                    if (itemHref === "/" && typeof window !== "undefined") {
                      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
                    }
                  }}
                  className={triggerClasses}
                >
                  <span>{item.name}</span>
                </Link>
              )
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (
                    activeMenuId === item.id &&
                    itemHref &&
                    itemHref !== "#"
                  ) {
                    closeMenu();
                    router.push(itemHref);
                  } else if (hasMegaMenu) {
                    handleClick(item.id, globalIdx >= 0 ? globalIdx : index);
                  } else if (itemHref) {
                    router.push(itemHref);
                  }
                }}
                className={triggerClasses}
                aria-expanded={activeMenuId === item.id}
              >
                <span>{item.name}</span>
                <ChevronDown
                  className={cn(
                    "w-3 h-3 xl:w-3.5 xl:h-3.5 transition-transform duration-200",
                    activeMenuId === item.id
                      ? "rotate-180 text-white"
                      : isActive
                        ? "text-white"
                        : "text-slate-500 group-hover/btn:text-white"
                  )}
                />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─── Mobile Spotlight Promo Card ─── */
function MobilePromoCard({
  promo,
  onClose,
}: {
  promo: NavPromoCard;
  onClose: () => void;
}) {
  const resolvedHref = promo.href || "/submissions";
  const isExt = isExternalOrFileHref(resolvedHref);

  const cardContent = (
    <div className="group/promo relative flex flex-col overflow-hidden rounded-2xl border border-[#0066FF]/20 bg-gradient-to-br from-[#0066FF]/[0.04] to-[#0066FF]/[0.1] shadow-sm hover:shadow-md transition-all my-1.5">
      {promo.image && (
        <div className="relative w-full h-32 sm:h-36 overflow-hidden bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={promo.image}
            alt={promo.title}
            className="w-full h-full object-cover group-hover/promo:scale-105 transition-transform duration-500"
          />
          {promo.badge && (
            <span className="absolute top-2 left-2 z-10 px-2 py-0.5 text-[10px] font-bold rounded-md bg-[#0066FF] text-white shadow-xs">
              {promo.badge}
            </span>
          )}
          <div className="absolute bottom-2 right-2 p-1.5 rounded-full bg-white/95 text-[#0066FF] shadow-xs">
            <ArrowUpRight className="size-3.5" />
          </div>
        </div>
      )}
      <div className="p-3 flex flex-col gap-1">
        <h4 className="text-sm font-bold text-slate-900 group-hover/promo:text-[#0066FF] transition-colors line-clamp-1">
          {promo.title}
        </h4>
        {promo.description && (
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {promo.description}
          </p>
        )}
      </div>
    </div>
  );

  if (isExt) {
    return (
      <a
        href={resolvedHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClose}
        className="block"
      >
        {cardContent}
      </a>
    );
  }

  return (
    <Link href={resolvedHref} onClick={onClose} className="block">
      {cardContent}
    </Link>
  );
}

/* ─── Mobile Tree Node Link Item (Solid Active Blue Hover) ─── */
function MobileLinkItem({
  link,
  onClose,
}: {
  link: NavSubItem;
  onClose: () => void;
}) {
  const hasIcon = Boolean(link.icon);
  const isExt = isExternalOrFileHref(link.href || "", link.isExternal);

  const inner = (
    <div
      className={cn(
        "w-full flex items-start gap-2.5 p-2 rounded-xl text-left transition-colors group/item select-none",
        "hover:bg-[#0066FF] hover:text-white",
        link.featured && "ring-1 ring-[#0066FF]/30 bg-[#0066FF]/[0.05]"
      )}
    >
      {hasIcon ? (
        <div className="size-7 rounded-lg bg-[#0066FF]/10 text-[#0066FF] group-hover/item:bg-white/20 group-hover/item:text-white flex items-center justify-center shrink-0 mt-0.5 transition-colors">
          {React.createElement(getNavIcon(link.icon), {
            className: "size-3.5",
          })}
        </div>
      ) : (
        <div className="size-1.5 rounded-full bg-[#0066FF]/50 group-hover/item:bg-white mt-2 shrink-0 ml-1 transition-colors" />
      )}
      <div className="flex items-center gap-1.5 min-w-0 flex-1">
        <span className="text-[14.5px] sm:text-[15px] font-bold text-slate-900 group-hover/item:text-white transition-colors leading-snug flex-1 min-w-0">
          {link.title}
        </span>
        {(link.badge || link.featured) && (
          <span className="shrink-0 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md bg-[#0066FF]/10 text-[#0066FF] group-hover/item:bg-white group-hover/item:text-[#0066FF] transition-colors">
            {link.badge || "Open"}
          </span>
        )}
        {isExt && (
          <ArrowUpRight className="size-3.5 text-slate-400 group-hover/item:text-white transition-colors shrink-0 ml-auto" />
        )}
      </div>
    </div>
  );

  if (isExt) {
    return (
      <a
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClose}
        className="block"
      >
        {inner}
      </a>
    );
  }

  return (
    <Link href={link.href || "/"} onClick={onClose} className="block">
      {inner}
    </Link>
  );
}

/* ─── Mobile Tree Category Branch ─── */
function MobileCategoryBranch({
  column,
  onClose,
  showParentTitle = true,
}: {
  column: NavColumnItem;
  onClose: () => void;
  showParentTitle?: boolean;
}) {
  return (
    <div className="group/col flex flex-col gap-1 p-2 rounded-xl bg-white border border-slate-200/70">
      {showParentTitle && (
        <div className="flex items-center justify-between px-2 pt-1 pb-0.5">
          <div className="flex items-center gap-1.5 min-w-0 flex-1 pr-2">
            <div className="w-1.5 h-3.5 rounded-full bg-[#0066FF] shrink-0" />
            <span className="text-xs font-extrabold uppercase tracking-wide text-slate-800 truncate">
              {column.title}
            </span>
          </div>
          {column.links.length > 0 && (
            <Badge
              variant="secondary"
              className="text-[10px] font-bold px-1.5 py-0 rounded-md"
            >
              {column.links.length}
            </Badge>
          )}
        </div>
      )}

      {column.promoCard && column.promoPosition === "top" && (
        <MobilePromoCard promo={column.promoCard} onClose={onClose} />
      )}

      {column.links.length > 0 && (
        <div className="flex flex-col gap-0.5 pl-1.5 border-l-2 border-[#0066FF]/20 ml-2 my-1">
          {column.links.map((link) => (
            <MobileLinkItem key={link.id} link={link} onClose={onClose} />
          ))}
        </div>
      )}

      {column.promoCard &&
        (column.promoPosition === "bottom" || !column.promoPosition) && (
          <MobilePromoCard promo={column.promoCard} onClose={onClose} />
        )}
    </div>
  );
}

const HEADER_SYNC_STORAGE_KEY = "smc_header_sync_payload";

function extractStoredHeaderPayload(
  raw: unknown
): Partial<HeaderConfig> | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if ("header" in obj && obj.header && typeof obj.header === "object") {
    return obj.header as Partial<HeaderConfig>;
  }
  return obj as Partial<HeaderConfig>;
}

export function Header({
  previewInBuilder = false,
  initialConfig,
  configOverride,
}: {
  previewInBuilder?: boolean;
  initialConfig?: Partial<HeaderConfig>;
  configOverride?: Partial<HeaderConfig>;
} = {}) {
  const builderCtx = useContext(BuilderBlockContext);
  const pathname = usePathname();
  const isHiddenOnAdmin =
    Boolean(pathname?.startsWith("/admin")) &&
    !previewInBuilder &&
    !builderCtx;
  const router = useRouter();
  const routerRef = useRef(router);
  useEffect(() => {
    routerRef.current = router;
  }, [router]);
  const headerRef = useRef<HTMLElement>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchFilter, setMobileSearchFilter] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileExpandedIds, setMobileExpandedIds] = useState<Set<string>>(
    () => new Set(["nav-submissions"])
  );
  const [centerLogoRatio, setCenterLogoRatio] = useState<number | null>(null);

  const [{ activeMenuId, direction }, setNavState] = useState<{
    activeMenuId: string | null;
    direction: number;
  }>({
    activeMenuId: null,
    direction: 0,
  });

  const currentIndexRef = useRef<number>(-1);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const switchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [headerConfig, setHeaderConfig] = useState<HeaderConfig>(() =>
    normalizeHeaderConfig(
      configOverride || initialConfig || DEFAULT_HEADER_DATA
    )
  );
  const [prevInitialJson, setPrevInitialJson] = useState<string>(() =>
    initialConfig ? JSON.stringify(initialConfig) : ""
  );
  const nextInitialJson = initialConfig ? JSON.stringify(initialConfig) : "";
  if (initialConfig && nextInitialJson !== prevInitialJson) {
    setPrevInitialJson(nextInitialJson);
    if (!configOverride) {
      setHeaderConfig(normalizeHeaderConfig(initialConfig));
    }
  }
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<{
    role?: string;
    name?: string;
  } | null>(null);

  useEffect(() => {
    if (isHiddenOnAdmin) return;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setIsLoggedIn(true);
          setCurrentUser(data.user);
        } else {
          setIsLoggedIn(false);
          setCurrentUser(null);
        }
      })
      .catch(() => null);
  }, [isHiddenOnAdmin]);

  useEffect(() => {
    if (configOverride || typeof window === "undefined") return;
    let cancelled = false;

    const applyRemoteHeader = (raw: unknown, persistToStorage = false) => {
      const extracted = extractStoredHeaderPayload(raw);
      if (cancelled || !extracted) return;
      const normalized = normalizeHeaderConfig(extracted);
      setHeaderConfig(normalized);
      if (persistToStorage) {
        try {
          window.localStorage.setItem(
            HEADER_SYNC_STORAGE_KEY,
            JSON.stringify({ ts: Date.now(), header: normalized })
          );
        } catch {}
      }
    };

    const loadHeader = () => {
      fetch("/api/admin/header", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((res) => {
          if (res?.header && typeof res.header === "object") {
            applyRemoteHeader(res.header, true);
          }
        })
        .catch(() => {});
    };

    if (!isHiddenOnAdmin) {
      loadHeader();
    }

    const onUpdated = (e: Event) => {
      const detail = (e as CustomEvent<HeaderConfig>).detail;
      if (detail) applyRemoteHeader(detail, true);
    };

    const onStorage = (e: StorageEvent) => {
      if (e.key === HEADER_SYNC_STORAGE_KEY && e.newValue && !cancelled) {
        try {
          applyRemoteHeader(JSON.parse(e.newValue), false);
        } catch {}
      }
    };

    const onFocus = () => {
      if (!isHiddenOnAdmin && !cancelled) loadHeader();
    };

    const onVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        !isHiddenOnAdmin &&
        !cancelled
      ) {
        loadHeader();
      }
    };

    window.addEventListener("smc:header-updated", onUpdated);
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel("smc_header_sync");
      channel.onmessage = (ev) => {
        if (ev.data) applyRemoteHeader(ev.data, false);
      };
    }

    let refreshTimer: ReturnType<typeof setTimeout> | null = null;
    const unsubscribeCms = subscribeCmsUpdates((msg) => {
      if (cancelled) return;
      if (msg.topic === "header" || msg.topic === "page") {
        loadHeader();
      }
      if (!isHiddenOnAdmin) {
        if (refreshTimer) clearTimeout(refreshTimer);
        refreshTimer = setTimeout(() => {
          if (!cancelled) routerRef.current.refresh();
        }, 80);
      }
    });

    return () => {
      cancelled = true;
      if (refreshTimer) clearTimeout(refreshTimer);
      unsubscribeCms();
      window.removeEventListener("smc:header-updated", onUpdated);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      channel?.close();
    };
  }, [isHiddenOnAdmin, configOverride]);

  const effectiveConfig = useMemo(
    () =>
      configOverride ? normalizeHeaderConfig(configOverride) : headerConfig,
    [configOverride, headerConfig]
  );

  const navLinks = useMemo(() => {
    const rawLinks =
      Array.isArray(effectiveConfig.navLinks) &&
      effectiveConfig.navLinks.length > 0
        ? effectiveConfig.navLinks
        : DEFAULT_HEADER_DATA.navLinks;
    const hasHome = rawLinks.some(
      (l) => l.href === "/" || l.id === "nav-home"
    );
    if (!hasHome && !configOverride) {
      return [
        {
          id: "nav-home",
          name: "Home",
          href: "/",
          type: "link" as const,
          position: "left" as const,
        },
        ...rawLinks,
      ];
    }
    return rawLinks;
  }, [effectiveConfig.navLinks, configOverride]);

  const mobileNavItems = useMemo(
    () => buildMobileNavItems(effectiveConfig),
    [effectiveConfig]
  );

  const filteredMobileNavItems = useMemo(() => {
    const q = mobileSearchFilter.trim().toLowerCase();
    if (!q) return mobileNavItems;
    return mobileNavItems.filter((item) => {
      if (item.name.toLowerCase().includes(q)) return true;
      return item.columns?.some(
        (col) =>
          col.title.toLowerCase().includes(q) ||
          col.links.some((l) => l.title.toLowerCase().includes(q))
      );
    });
  }, [mobileNavItems, mobileSearchFilter]);

  const hotline =
    effectiveConfig.topbar?.hotline !== undefined
      ? effectiveConfig.topbar.hotline
      : CONFERENCE_INFO.hotline;
  const hotlineRaw =
    hotline.replace(/[^+\d]/g, "") ||
    effectiveConfig.topbar?.hotlineRaw ||
    CONFERENCE_INFO.hotlineRaw;
  const email =
    effectiveConfig.topbar?.email !== undefined
      ? effectiveConfig.topbar.email
      : CONFERENCE_INFO.contactEmail;
  const showTopbar = effectiveConfig.topbar?.enabled !== false;
  const showTopbarSearch = effectiveConfig.topbar?.showSearch !== false;
  const searchPlaceholder =
    effectiveConfig.topbar?.searchPlaceholder || "Search 69 topics, CFP...";
  const topbarQuickLinks = Array.isArray(effectiveConfig.topbar?.quickLinks)
    ? effectiveConfig.topbar.quickLinks
    : DEFAULT_HEADER_DATA.topbar?.quickLinks || [];
  const variant = effectiveConfig.variant || "left-aligned";
  const isSticky = effectiveConfig.sticky !== false;
  const showLogo = effectiveConfig.showLogo !== false;
  const desktopLogoUrl =
    effectiveConfig.logoUrl ||
    DEFAULT_HEADER_DATA.logoUrl ||
    "/logo/ieee-smc-2027-conference-lockup-transparent.png";
  const mobileLogoUrl =
    effectiveConfig.mobileLogoUrl ||
    DEFAULT_HEADER_DATA.mobileLogoUrl ||
    "/logo/ieee-smc-2027-conference-lockup-transparent.png";
  const logoHref = effectiveConfig.logoHref || "/";
  const brandTitle = effectiveConfig.brand?.conferenceTitle || "IEEE SMC 2027";
  const ctaLabel = effectiveConfig.ctaButton?.label || "Submit Paper";
  const rawCtaHref = effectiveConfig.ctaButton?.href || "/submissions";
  const ctaHref =
    rawCtaHref === "/#cfp" || rawCtaHref === "#cfp"
      ? "/submissions"
      : rawCtaHref;
  const showCta = effectiveConfig.ctaButton?.enabled !== false;
  const showMobileSearch = effectiveConfig.mobileHeader?.showSearch !== false;
  const mobileSearchPlaceholder =
    effectiveConfig.mobileHeader?.searchPlaceholder || "Search...";

  const { leftNavLinks, rightNavLinks } = useMemo(
    () => splitCenteredNavLinks(navLinks),
    [navLinks]
  );

  // Route public guests strictly to /login ("Sign In")
  const portalHref = !isLoggedIn
    ? "/login"
    : currentUser?.role === "ADMIN"
      ? "/admin"
      : "/portal";
  const portalLabel = !isLoggedIn
    ? "Sign In"
    : currentUser?.role === "ADMIN"
      ? "Admin Studio"
      : "Delegate Portal";

  const toggleMobileAccordion = useCallback((id: string) => {
    setMobileExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  // Attribute-driven scroll state on header element (matches hcmute-website-frontend)
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const onScroll = () => {
      el.toggleAttribute("data-scrolled", window.scrollY > 20);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHiddenOnAdmin]);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  // Close mobile drawer on route change
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMobileMenuOpen(false);
    setMobileSearchFilter("");
  }

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleMouseEnter = useCallback(
    (id: string, index?: number) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (switchTimeoutRef.current) {
        clearTimeout(switchTimeoutRef.current);
        switchTimeoutRef.current = null;
      }

      const performSwitch = () => {
        setNavState((prev) => {
          if (prev.activeMenuId === id) return prev;

          let dir = 0;
          if (index !== undefined && currentIndexRef.current !== -1) {
            if (index > currentIndexRef.current) dir = 1;
            else if (index < currentIndexRef.current) dir = -1;
          }
          if (index !== undefined) {
            currentIndexRef.current = index;
          }
          return { activeMenuId: id, direction: dir };
        });
      };

      if (activeMenuId && activeMenuId !== id) {
        switchTimeoutRef.current = setTimeout(performSwitch, 50);
      } else {
        performSwitch();
      }
    },
    [activeMenuId]
  );

  const handleClick = useCallback(
    (id: string, index?: number) => {
      if (activeMenuId === id) {
        setNavState({ activeMenuId: null, direction: 0 });
        currentIndexRef.current = -1;
      } else {
        handleMouseEnter(id, index);
      }
    },
    [activeMenuId, handleMouseEnter]
  );

  const handleMouseLeave = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (switchTimeoutRef.current) {
      clearTimeout(switchTimeoutRef.current);
      switchTimeoutRef.current = null;
    }
    timeoutRef.current = setTimeout(() => {
      setNavState({ activeMenuId: null, direction: 0 });
      currentIndexRef.current = -1;
    }, 80);
  }, []);

  const handleContentMouseEnter = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const closeMenu = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (switchTimeoutRef.current) {
      clearTimeout(switchTimeoutRef.current);
      switchTimeoutRef.current = null;
    }
    setNavState({ activeMenuId: null, direction: 0 });
    currentIndexRef.current = -1;
  }, []);

  const activeItem = useMemo(() => {
    if (!activeMenuId) return null;
    return (
      navLinks.find(
        (link) => link.id === activeMenuId && triggerHasMegaMenu(link)
      ) || null
    );
  }, [activeMenuId, navLinks]);

  const resolvedActivePromoCard = useMemo(() => {
    if (!activeItem) return undefined;
    if (activeItem.promoCard) return activeItem.promoCard;
    if (previewInBuilder || builderCtx || configOverride) return undefined;
    return DEFAULT_NAV_PROMO_CARDS[activeItem.id];
  }, [activeItem, previewInBuilder, builderCtx, configOverride]);

  const activeColumns: NavColumnItem[] = useMemo(() => {
    if (!activeItem) return [];
    if (activeItem.columns && activeItem.columns.length > 0) {
      // Split single oversized legacy dropdown column (>= 4 links) into 2 balanced mega-menu columns on public view
      if (
        activeItem.columns.length === 1 &&
        !previewInBuilder &&
        !builderCtx &&
        !configOverride &&
        (activeItem.columns[0].links?.length || 0) >= 4
      ) {
        const single = activeItem.columns[0];
        const mid = Math.ceil(single.links.length / 2);
        return [
          {
            ...single,
            id: `${single.id}-a`,
            title: single.title || activeItem.name,
            links: single.links.slice(0, mid),
          },
          {
            id: `${single.id}-b`,
            title: "Key Resources & Guides",
            type: "category-links",
            links: single.links.slice(mid),
          },
        ];
      }
      return activeItem.columns;
    }
    if (activeItem.children && activeItem.children.length > 0) {
      const all = activeItem.children;
      if (all.length <= 3) {
        return [
          {
            id: `${activeItem.id}-col-1`,
            title: activeItem.name,
            links: all,
          },
        ];
      }
      const mid = Math.ceil(all.length / 2);
      return [
        {
          id: `${activeItem.id}-col-1`,
          title: activeItem.name,
          links: all.slice(0, mid),
        },
        {
          id: `${activeItem.id}-col-2`,
          title: "Key Resources & Portals",
          links: all.slice(mid),
        },
      ];
    }
    return [];
  }, [activeItem, previewInBuilder, builderCtx, configOverride]);

  // Live Omnibox Search Results (CFP_TRACKS 69 topics + templates .zip/.docx/.pdf + sections)
  const omniboxResults = useMemo<OmniboxItem[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return OMNIBOX_QUICK_ITEMS.slice(0, 6);
    }

    const matchedQuick = OMNIBOX_QUICK_ITEMS.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        (r.subtitle && r.subtitle.toLowerCase().includes(q)) ||
        r.keywords.includes(q) ||
        r.tag.toLowerCase().includes(q)
    );

    const matchedTopics: OmniboxItem[] = CFP_TRACKS.flatMap((pillar) =>
      pillar.topics
        .filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.code.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q) ||
            pillar.code.toLowerCase().includes(q) ||
            pillar.title.toLowerCase().includes(q)
        )
        .map((t) => ({
          title: `${t.code} — ${t.name}`,
          subtitle: `${pillar.title} • ${t.category}`,
          tag: pillar.code,
          href: `/submissions?q=${encodeURIComponent(t.name)}#tracks`,
          keywords: t.name.toLowerCase(),
        }))
    );

    return [...matchedQuick.slice(0, 4), ...matchedTopics.slice(0, 6)].slice(
      0,
      8
    );
  }, [searchQuery]);

  if (isHiddenOnAdmin) {
    return null;
  }

  const isWideCenterLogo = Boolean(centerLogoRatio && centerLogoRatio > 1.25);

  return (
    <>
      {/* ── Signature HCM-UTE Vibrant Active Blue TopBar ── */}
      {showTopbar && (
        <div className="navbar-topbar page-border-x-light hidden lg:block bg-[#0066FF] py-1.5 text-white relative z-50">
          <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)] flex h-8 items-center justify-between text-xs gap-3">
            {/* Left Side: Hotline, Email & Quick Links */}
            <div className="flex items-center gap-3.5 min-w-0 flex-1 overflow-hidden">
              {hotline && (
                <a
                  href={`tel:${hotlineRaw}`}
                  className="flex items-center gap-1.5 text-[11.5px] text-white/95 font-semibold hover:text-white transition-colors shrink-0"
                  title="Call Conference Secretariat"
                >
                  <Phone className="w-3 h-3 text-white/85 shrink-0" />
                  <span className="truncate">{hotline}</span>
                </a>
              )}

              {email && (
                <a
                  href={`mailto:${email}`}
                  className="hidden md:flex items-center gap-1.5 text-[11.5px] text-white/90 font-medium hover:text-white transition-colors shrink-0"
                  title="Send Email"
                >
                  <Mail className="w-3 h-3 text-white/80 shrink-0" />
                  <span>{email}</span>
                </a>
              )}

              {topbarQuickLinks.length > 0 && (
                <div className="hidden xl:flex items-center shrink-0 pl-2.5 border-l border-white/25">
                  {topbarQuickLinks
                    .filter(
                      (ql) =>
                        ql.id !== "top-tracks" &&
                        ql.id !== "top-dates" &&
                        ql.label !== "69 CFP Topics" &&
                        ql.label !== "Important Dates"
                    )
                    .map((ql, idx, arr) => {
                      const isExtOrPdf = isExternalOrFileHref(
                        ql.href,
                        ql.isExternal
                      );
                      const isFileDownload =
                        /\.(?:pdf|zip|docx?|pptx?|xlsx?|tex)(?:[?#]|$)/i.test(
                          ql.href
                        ) || ql.href.startsWith("/api/images/");
                      const chip = (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[11.5px] font-semibold text-white/95 hover:text-white hover:bg-white/15 transition-colors whitespace-nowrap">
                          {isFileDownload && (
                            <FileDown className="w-3 h-3 text-white/90 shrink-0" />
                          )}
                          <span>{ql.label}</span>
                        </span>
                      );

                      return (
                        <React.Fragment key={ql.id}>
                          {isExtOrPdf ? (
                            <a
                              href={ql.href}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {chip}
                            </a>
                          ) : (
                            <Link href={ql.href}>{chip}</Link>
                          )}
                          {idx < arr.length - 1 && (
                            <span
                              className="h-3 w-px bg-white/25 mx-0.5 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </React.Fragment>
                      );
                    })}
                </div>
              )}
            </div>

            {/* Right Side: Rounded-Full Search Trigger (⌘K) & Sign In / Delegate Portal */}
            <div className="flex items-center gap-2 shrink-0">
              {showTopbarSearch && (
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="text-white/95 hover:text-white bg-white/15 hover:bg-white/25 focus-visible:bg-white/25 border border-white/25 hover:border-white/40 transition-all h-8 min-w-[175px] xl:min-w-[215px] px-3.5 rounded-full hidden sm:flex items-center justify-between gap-2 text-xs font-medium shrink-0 cursor-pointer select-none"
                  title={searchPlaceholder}
                  aria-label={searchPlaceholder}
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Search className="w-3.5 h-3.5 text-white shrink-0" />
                    <span className="truncate">{searchPlaceholder}</span>
                  </span>
                  <kbd className="hidden lg:inline-flex items-center text-[10px] font-bold text-white bg-[#0052CC]/80 border border-white/20 rounded px-1.5 py-0.5 ml-1 shrink-0">
                    ⌘K
                  </kbd>
                </button>
              )}

              <Link
                href={portalHref}
                onClick={closeMenu}
                className="inline-flex items-center justify-center gap-1.5 h-8 px-3.5 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#0066FF] border border-white/25 hover:border-white text-xs font-bold transition-all shrink-0 select-none whitespace-nowrap"
                title={portalLabel}
              >
                <User className="w-3.5 h-3.5 shrink-0" />
                <span>{portalLabel}</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ── Signature HCM-UTE White Sticky Header + Stripe Animated Mega-Menu ── */}
      <div
        className={cn(
          isSticky ? "sticky top-0 z-50 w-full" : "relative z-50 w-full"
        )}
      >
        <header
          ref={headerRef}
          className="navbar-header page-border-x-dark w-full bg-white shadow-[-8px_0_25px_-10px_rgba(0,0,0,0.05),8px_0_25px_-10px_rgba(0,0,0,0.05)] border-b border-slate-200/80 transition-shadow duration-200 ease-out relative"
        >
          <div className="w-full max-w-[var(--site-width)] mx-auto px-[var(--site-px)] lg:px-[var(--site-px-lg)] relative">
            {/* Mobile Header */}
            <div className="flex lg:hidden items-center justify-between w-full h-[60px] sm:h-[68px] gap-2">
              <Link
                href={logoHref}
                onClick={() => {
                  closeMenu();
                  if (logoHref === "/" && typeof window !== "undefined") {
                    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
                  }
                }}
                className="flex items-center gap-2 shrink-0"
                aria-label={brandTitle}
              >
                {showLogo && mobileLogoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={mobileLogoUrl}
                    alt={brandTitle}
                    className="h-9 w-auto sm:h-11 object-contain"
                  />
                ) : (
                  <span className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
                    {brandTitle}
                  </span>
                )}
              </Link>

              <div className="flex items-center gap-1.5 shrink-0">
                {showMobileSearch && (
                  <button
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    className="flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-[#0066FF] hover:text-white hover:border-[#0066FF] cursor-pointer transition-colors"
                    aria-label="Search conference"
                  >
                    <Search className="size-4" />
                  </button>
                )}

                <Link
                  href={portalHref}
                  onClick={closeMenu}
                  className="flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-[#0066FF] hover:text-white hover:border-[#0066FF] transition-colors"
                  aria-label={portalLabel}
                  title={portalLabel}
                >
                  <User className="size-4" />
                </Link>

                {showCta && (
                  <Link
                    href={ctaHref}
                    onClick={closeMenu}
                    className="inline-flex items-center gap-1 h-9 px-3 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold shadow-sm shadow-[#0066FF]/25 transition-colors"
                  >
                    <span>{ctaLabel}</span>
                  </Link>
                )}

                {/* Hamburger to X Button */}
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  className={cn(
                    "relative flex items-center justify-center w-10 h-9 rounded-xl transition-all duration-200 focus:outline-none cursor-pointer border active:scale-95 shrink-0",
                    mobileMenuOpen
                      ? "bg-[#0066FF] text-white border-[#0066FF]"
                      : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100"
                  )}
                  aria-label={
                    mobileMenuOpen
                      ? "Close navigation menu"
                      : "Open navigation menu"
                  }
                  aria-expanded={mobileMenuOpen}
                >
                  <div className="relative flex flex-col items-center justify-center w-6 h-5 shrink-0 pointer-events-none">
                    <motion.span
                      animate={
                        mobileMenuOpen
                          ? { rotate: 45, y: 0 }
                          : { rotate: 0, y: -3.5 }
                      }
                      transition={{ duration: 0.22, ease: "easeInOut" }}
                      className="w-5 sm:w-5.5 h-[2.5px] bg-current rounded-full origin-center absolute"
                    />
                    <motion.span
                      animate={
                        mobileMenuOpen
                          ? { rotate: -45, y: 0 }
                          : { rotate: 0, y: 3.5 }
                      }
                      transition={{ duration: 0.22, ease: "easeInOut" }}
                      className="w-5 sm:w-5.5 h-[2.5px] bg-current rounded-full origin-center absolute"
                    />
                  </div>
                </button>
              </div>
            </div>

            {/* Desktop Header — Variant Switcher */}
            {variant === "centered" ? (
              <div className="hidden lg:grid grid-cols-[1fr_auto_1fr] items-center w-full h-[4.5rem] gap-1 lg:gap-1.5 xl:gap-3 2xl:gap-5">
                <nav className="flex items-center justify-start w-full h-full min-w-0 relative z-[60]">
                  <NavItems
                    items={leftNavLinks}
                    allItems={navLinks}
                    pathname={pathname}
                    activeMenuId={activeMenuId}
                    align="start"
                    position="left"
                    handleMouseEnter={handleMouseEnter}
                    handleMouseLeave={handleMouseLeave}
                    handleClick={handleClick}
                    closeMenu={closeMenu}
                  />
                </nav>

                {showLogo && desktopLogoUrl ? (
                  <Link
                    href={logoHref}
                    onClick={() => {
                      closeMenu();
                      if (logoHref === "/" && typeof window !== "undefined") {
                        window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
                      }
                    }}
                    onMouseEnter={handleContentMouseEnter}
                    onMouseLeave={handleMouseLeave}
                    className={cn(
                      "flex items-center justify-center focus:outline-none shrink-0 h-16 z-20 transition-all duration-200 px-1 lg:px-1.5 xl:px-2.5",
                      isWideCenterLogo
                        ? "max-w-[120px] lg:max-w-[135px] xl:max-w-[165px] 2xl:max-w-[200px]"
                        : "max-w-[64px] xl:max-w-[76px] 2xl:max-w-[88px]"
                    )}
                    aria-label={brandTitle}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      key={desktopLogoUrl}
                      src={desktopLogoUrl}
                      alt={brandTitle}
                      onLoad={(e) => {
                        const img = e.currentTarget;
                        if (img.naturalHeight > 0) {
                          setCenterLogoRatio(
                            img.naturalWidth / img.naturalHeight
                          );
                        }
                      }}
                      className={cn(
                        "navbar-logo w-auto max-w-full max-h-full object-contain transition-transform duration-200",
                        isWideCenterLogo
                          ? "h-8 lg:h-9 xl:h-11 2xl:h-12 max-w-[110px] lg:max-w-[130px] xl:max-w-[160px] 2xl:max-w-[190px]"
                          : "h-10 lg:h-11 xl:h-13 2xl:h-14 max-w-[56px] xl:max-w-[68px]"
                      )}
                    />
                  </Link>
                ) : (
                  <Link
                    href={logoHref}
                    onClick={closeMenu}
                    className="font-extrabold text-base xl:text-lg text-slate-900 tracking-tight whitespace-nowrap px-2 shrink-0"
                  >
                    {brandTitle}
                  </Link>
                )}

                <div className="flex items-center justify-end w-full h-full min-w-0 gap-2 relative z-[60]">
                  <nav className="flex items-center justify-end h-full min-w-0">
                    <NavItems
                      items={rightNavLinks}
                      allItems={navLinks}
                      pathname={pathname}
                      activeMenuId={activeMenuId}
                      align="end"
                      position="right"
                      handleMouseEnter={handleMouseEnter}
                      handleMouseLeave={handleMouseLeave}
                      handleClick={handleClick}
                      closeMenu={closeMenu}
                    />
                  </nav>
                  {!showTopbar && (
                    <Link
                      href={portalHref}
                      onClick={closeMenu}
                      className="inline-flex items-center justify-center gap-1 h-9 px-2.5 text-xs font-bold text-slate-800 hover:bg-[#0066FF] hover:text-white rounded-lg transition-all whitespace-nowrap"
                    >
                      <User className="size-3.5 shrink-0" />
                      <span>{portalLabel}</span>
                    </Link>
                  )}
                  {showCta && (
                    <Link
                      href={ctaHref}
                      onClick={closeMenu}
                      className="inline-flex items-center justify-center gap-1 h-9 px-3.5 text-xs font-bold text-white bg-[#0066FF] hover:bg-[#0052CC] rounded-xl shadow-sm shadow-[#0066FF]/25 transition-all shrink-0 whitespace-nowrap"
                    >
                      <span>{ctaLabel}</span>
                      <ArrowUpRight className="size-3.5 shrink-0" />
                    </Link>
                  )}
                </div>
              </div>
            ) : variant === "stacked" ? (
              <div className="hidden lg:flex flex-col w-full">
                <div className="py-2.5 border-b border-slate-200/70 flex items-center justify-between gap-4">
                  <Link
                    href={logoHref}
                    onClick={() => {
                      closeMenu();
                      if (logoHref === "/" && typeof window !== "undefined") {
                        window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
                      }
                    }}
                    className="flex items-center shrink-0 focus:outline-none"
                    aria-label={brandTitle}
                  >
                    {showLogo && desktopLogoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={desktopLogoUrl}
                        alt={brandTitle}
                        className="navbar-logo h-12 xl:h-14 w-auto object-contain"
                      />
                    ) : (
                      <span className="font-extrabold text-lg text-slate-900 tracking-tight">
                        {brandTitle}
                      </span>
                    )}
                  </Link>
                  <div className="flex items-center gap-2 shrink-0">
                    {!showTopbar && (
                      <Link
                        href={portalHref}
                        onClick={closeMenu}
                        className="inline-flex items-center justify-center gap-1.5 h-9 px-3 text-xs font-bold text-slate-800 hover:bg-[#0066FF] hover:text-white rounded-lg transition-all duration-150 select-none whitespace-nowrap"
                      >
                        <User className="size-3.5 shrink-0" />
                        <span>{portalLabel}</span>
                      </Link>
                    )}
                    {showCta && (
                      <Link
                        href={ctaHref}
                        onClick={closeMenu}
                        className="inline-flex items-center justify-center gap-1.5 h-9 px-4 text-xs font-bold text-white bg-[#0066FF] hover:bg-[#0052CC] rounded-xl shadow-sm shadow-[#0066FF]/25 transition-all"
                      >
                        <span>{ctaLabel}</span>
                        <ArrowUpRight className="size-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
                <nav className="h-12 flex items-center justify-between w-full relative z-[60]">
                  <NavItems
                    items={navLinks}
                    allItems={navLinks}
                    pathname={pathname}
                    activeMenuId={activeMenuId}
                    align="between"
                    position="all"
                    handleMouseEnter={handleMouseEnter}
                    handleMouseLeave={handleMouseLeave}
                    handleClick={handleClick}
                    closeMenu={closeMenu}
                  />
                </nav>
              </div>
            ) : (
              /* Left-Aligned (default HCM-UTE variant) & Minimal */
              <div className="hidden lg:flex items-center justify-start w-full h-[4.5rem] gap-3 xl:gap-5">
                <Link
                  href={logoHref}
                  onClick={() => {
                    closeMenu();
                    if (logoHref === "/" && typeof window !== "undefined") {
                      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
                    }
                  }}
                  onMouseEnter={handleContentMouseEnter}
                  onMouseLeave={handleMouseLeave}
                  className="flex items-center justify-center focus:outline-none shrink-0 h-16 relative"
                  aria-label={brandTitle}
                >
                  {showLogo && desktopLogoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={desktopLogoUrl}
                      alt={brandTitle}
                      className="navbar-logo h-11 xl:h-12 w-auto max-w-[230px] xl:max-w-[260px] object-contain"
                    />
                  ) : (
                    <span className="font-extrabold text-base xl:text-lg text-slate-900 tracking-tight whitespace-nowrap">
                      {brandTitle}
                    </span>
                  )}
                </Link>

                <nav className="flex items-center justify-end flex-1 h-full min-w-0 relative z-[60]">
                  <NavItems
                    items={navLinks}
                    allItems={navLinks}
                    pathname={pathname}
                    activeMenuId={activeMenuId}
                    align="end"
                    position="all"
                    handleMouseEnter={handleMouseEnter}
                    handleMouseLeave={handleMouseLeave}
                    handleClick={handleClick}
                    closeMenu={closeMenu}
                  />
                </nav>

                {!showTopbar && variant !== "minimal" && (
                  <Link
                    href={portalHref}
                    onClick={closeMenu}
                    className="inline-flex items-center justify-center gap-1.5 h-9 px-3 text-xs font-bold text-slate-800 hover:bg-[#0066FF] hover:text-white rounded-lg transition-all duration-150 select-none whitespace-nowrap shrink-0"
                  >
                    <User className="size-3.5 shrink-0" />
                    <span>{portalLabel}</span>
                  </Link>
                )}

                {showCta && variant !== "minimal" && (
                  <div className="flex items-center gap-2 shrink-0 pl-1">
                    {isExternalOrFileHref(ctaHref) ? (
                      <a
                        href={ctaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeMenu}
                        className="inline-flex items-center justify-center gap-1.5 h-9.5 px-4 text-xs xl:text-[13px] font-bold text-white bg-[#0066FF] hover:bg-[#0052CC] rounded-xl shadow-sm shadow-[#0066FF]/25 transition-all duration-150 select-none whitespace-nowrap"
                      >
                        <span>{ctaLabel}</span>
                        <ArrowUpRight className="size-3.5 shrink-0" />
                      </a>
                    ) : (
                      <Link
                        href={ctaHref}
                        onClick={closeMenu}
                        className="inline-flex items-center justify-center gap-1.5 h-9.5 px-4 text-xs xl:text-[13px] font-bold text-white bg-[#0066FF] hover:bg-[#0052CC] rounded-xl shadow-sm shadow-[#0066FF]/25 transition-all duration-150 select-none whitespace-nowrap"
                      >
                        <span>{ctaLabel}</span>
                        <ArrowUpRight className="size-3.5 shrink-0" />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="navbar-bottom-line absolute bottom-0 left-0 right-0 h-px bg-slate-200/70" />
        </header>

        {/* ── Stripe Direction-Aware Animated Mega-Menu (Aligned to --site-width boundaries) ── */}
        <AnimatePresence>
          {Boolean(activeItem) && activeItem && (
            <div
              className="absolute left-0 right-0 top-full z-50 pointer-events-none"
              onMouseEnter={handleContentMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <div className="w-full max-w-[var(--site-width)] mx-auto pointer-events-auto">
                <motion.div
                  key="mega-menu-container"
                  initial={{ opacity: 0, y: -5 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.22, ease: SMOOTH_EASE },
                  }}
                  exit={{
                    opacity: 0,
                    y: -4,
                    transition: { duration: 0.08, ease: "easeOut" },
                  }}
                  className="w-full bg-white border-x border-b border-slate-200/90 border-t-2 border-t-[#0066FF] rounded-b-2xl shadow-[0_20px_40px_-10px_rgba(0,102,255,0.12),-8px_15px_25px_-10px_rgba(0,0,0,0.05),8px_15px_25px_-10px_rgba(0,0,0,0.05)] overflow-hidden will-change-[transform,opacity] max-h-[calc(100vh-5.5rem)] flex flex-col"
                >
                  <DynamicHeightMenu
                    activeItem={activeItem}
                    resolvedPromoCard={resolvedActivePromoCard}
                    direction={direction}
                    closeMenu={closeMenu}
                    columns={activeColumns}
                  />
                </motion.div>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Background Overlay for Desktop Mega Menu ── */}
      <AnimatePresence>
        {Boolean(activeItem) && activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { duration: 0.2, ease: "easeOut" },
            }}
            exit={{
              opacity: 0,
              transition: { duration: 0.08, ease: "easeOut" },
            }}
            onClick={closeMenu}
            className="fixed inset-0 z-40 bg-slate-900/10 pointer-events-auto"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* ── Top-to-Bottom Full Screen Mobile Navigation Overlay ── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-nav-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="lg:hidden fixed top-[60px] sm:top-[68px] left-0 right-0 bottom-0 bg-white z-[60] flex flex-col overflow-hidden shadow-xl border-t border-slate-200"
          >
            {/* Quick Filter inside Mobile Navigation */}
            <div className="px-4 pt-3 pb-2 border-b border-slate-100">
              <div className="relative flex items-center">
                <Search className="absolute left-3 size-4 text-slate-400" />
                <input
                  type="text"
                  value={mobileSearchFilter}
                  onChange={(e) => setMobileSearchFilter(e.target.value)}
                  placeholder={mobileSearchPlaceholder}
                  className="w-full h-9.5 pl-9 pr-4 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/15"
                />
              </div>
            </div>

            {/* Scrollable Tree Navigation Body */}
            <div className="flex-1 overflow-y-auto px-3.5 py-3 flex flex-col gap-1.5">
              <div className="flex flex-col gap-1">
                {filteredMobileNavItems.map((item) => {
                  const cols =
                    item.type === "link"
                      ? []
                      : item.columns && item.columns.length > 0
                        ? item.columns
                        : item.children && item.children.length > 0
                          ? [
                              {
                                id: `${item.id}-mob-col`,
                                title: item.name,
                                links: item.children,
                              },
                            ]
                          : [];
                  const hasCols = cols.length > 0;
                  const resolvedMobPromo =
                    item.promoCard || DEFAULT_NAV_PROMO_CARDS[item.id];
                  const hasDirectPromo =
                    item.type !== "link" && Boolean(resolvedMobPromo);
                  const isDirectLink =
                    item.type === "link" || (!hasCols && !hasDirectPromo);
                  const isExpanded = mobileExpandedIds.has(item.id);
                  const totalSubLinks = cols.reduce(
                    (acc, c) => acc + (c.links?.length || 0),
                    0
                  );

                  if (isDirectLink) {
                    const isExt = isExternalOrFileHref(
                      item.href || "",
                      item.isExternal
                    );
                    if (isExt) {
                      return (
                        <a
                          key={item.id}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setMobileMenuOpen(false)}
                          className="group/btn relative flex items-center justify-between px-4 py-3 rounded-xl text-[14px] font-bold text-slate-800 hover:bg-[#0066FF] hover:text-white transition-all border-b border-slate-100"
                        >
                          <span>{item.name}</span>
                          <ArrowUpRight className="size-3.5 text-slate-400 group-hover/btn:text-white shrink-0" />
                        </a>
                      );
                    }
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "group/btn relative flex items-center justify-between px-4 py-3 rounded-xl text-[14px] font-bold transition-all border-b border-slate-100",
                          pathname === item.href
                            ? "bg-[#0066FF] text-white"
                            : "text-slate-800 hover:bg-[#0066FF] hover:text-white"
                        )}
                      >
                        <span>{item.name}</span>
                        <ChevronRight
                          className={cn(
                            "w-4 h-4 shrink-0",
                            pathname === item.href
                              ? "text-white"
                              : "text-slate-400 group-hover/btn:text-white"
                          )}
                        />
                      </Link>
                    );
                  }

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col border-b border-slate-100 last:border-none"
                    >
                      <button
                        type="button"
                        onClick={() => toggleMobileAccordion(item.id)}
                        className={cn(
                          "group/btn relative flex items-center justify-between px-4 py-3 rounded-xl text-[14px] font-bold text-left transition-all cursor-pointer",
                          isExpanded
                            ? "bg-[#0066FF] text-white"
                            : "text-slate-800 hover:bg-[#0066FF] hover:text-white"
                        )}
                      >
                        <span className="truncate">{item.name}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          {totalSubLinks > 0 && (
                            <span
                              className={cn(
                                "text-[11px] font-mono",
                                isExpanded
                                  ? "text-white/90"
                                  : "text-slate-400 group-hover/btn:text-white/90"
                              )}
                            >
                              {totalSubLinks}
                            </span>
                          )}
                          <ChevronDown
                            className={cn(
                              "w-4 h-4 transition-transform duration-200",
                              isExpanded
                                ? "rotate-180 text-white"
                                : "text-slate-400 group-hover/btn:text-white"
                            )}
                          />
                        </div>
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{
                              duration: 0.24,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="overflow-hidden bg-slate-50/80 rounded-xl my-1.5 p-2 flex flex-col gap-2 border border-slate-200/60"
                          >
                            {hasDirectPromo && resolvedMobPromo && (
                              <MobilePromoCard
                                promo={resolvedMobPromo}
                                onClose={() => setMobileMenuOpen(false)}
                              />
                            )}

                            {cols.map((col) => (
                              <MobileCategoryBranch
                                key={col.id}
                                column={col}
                                showParentTitle={cols.length > 1}
                                onClose={() => setMobileMenuOpen(false)}
                              />
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Footer inside Mobile Menu */}
            <div className="p-4 border-t border-slate-200/80 bg-slate-50/90 flex flex-col gap-2 shrink-0">
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href={portalHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="h-10 inline-flex items-center justify-center gap-1.5 bg-white hover:bg-[#0066FF] text-slate-800 hover:text-white border border-slate-200 hover:border-[#0066FF] font-bold text-xs rounded-xl transition-colors"
                >
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span>{portalLabel}</span>
                </Link>

                <a
                  href="/cfp-ieee-smc-2027.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="h-10 inline-flex items-center justify-center gap-1.5 bg-white hover:bg-[#0066FF] text-slate-800 hover:text-white border border-slate-200 hover:border-[#0066FF] font-bold text-xs rounded-xl transition-colors"
                >
                  <FileDown className="w-3.5 h-3.5 shrink-0" />
                  <span>CFP PDF</span>
                </a>
              </div>

              {showCta && (
                <Link
                  href={ctaHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full h-11 inline-flex items-center justify-center gap-2 bg-[#0066FF] hover:bg-[#0052CC] text-white font-bold text-sm rounded-xl shadow-sm shadow-[#0066FF]/25 transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>{ctaLabel}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Live ⌘K Omnibox Search Modal (Crisp White + #0066FF Active Blue) ── */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[100] bg-slate-900/45 backdrop-blur-[2px] flex items-start justify-center pt-16 sm:pt-20 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 border-t-4 border-t-[#0066FF] animate-in fade-in zoom-in-95 duration-150 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#0066FF]/10 flex items-center justify-center shrink-0">
                  <Search className="w-4 h-4 text-[#0066FF]" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Search IEEE SMC 2027
                  </h3>
                  <p className="text-xs text-slate-500 font-normal">
                    69 technical topics, LaTeX & Word templates, registration, and travel
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-[#0066FF] transition-colors cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-4.5 h-4.5 text-[#0066FF] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search 69 CFP topics, .zip LaTeX, .docx Word, registration, e-Visa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const first = omniboxResults[0];
                    setSearchOpen(false);
                    if (first && searchQuery.trim()) {
                      if (first.isDownload || isExternalOrFileHref(first.href)) {
                        window.open(first.href, "_blank", "noopener,noreferrer");
                      } else {
                        router.push(first.href);
                      }
                      return;
                    }
                    const q = searchQuery.trim();
                    router.push(
                      q
                        ? `/submissions?q=${encodeURIComponent(q)}#tracks`
                        : "/submissions#tracks"
                    );
                  }
                }}
                className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl text-sm sm:text-base focus:outline-none focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/20 transition-all text-slate-900 placeholder:text-slate-400"
                autoFocus
              />
            </div>

            {/* Instant Results List */}
            <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 max-h-64 overflow-y-auto">
              {omniboxResults.length === 0 ? (
                <div className="px-4 py-4 text-xs text-slate-500">
                  No direct matches for &ldquo;{searchQuery.trim()}&rdquo; — press Enter to search all 69 CFP topics.
                </div>
              ) : (
                omniboxResults.map((item) => {
                  const isFile =
                    item.isDownload || isExternalOrFileHref(item.href);
                  const rowInner = (
                    <>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-sm font-bold text-slate-900 group-hover/omni:text-white truncate flex items-center gap-1.5">
                          {isFile && (
                            <FileDown className="w-3.5 h-3.5 text-[#0066FF] group-hover/omni:text-white shrink-0" />
                          )}
                          <span className="truncate">{item.title}</span>
                        </div>
                        {item.subtitle && (
                          <div className="text-[11px] text-slate-500 group-hover/omni:text-white/85 truncate mt-0.5">
                            {item.subtitle}
                          </div>
                        )}
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-[#0066FF]/10 text-[#0066FF] group-hover/omni:bg-white group-hover/omni:text-[#0066FF] text-[10.5px] font-bold shrink-0 transition-colors">
                        {item.tag}
                      </span>
                    </>
                  );

                  if (isFile) {
                    return (
                      <a
                        key={`${item.tag}-${item.title}`}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setSearchOpen(false)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#0066FF] transition-colors cursor-pointer group/omni no-underline"
                      >
                        {rowInner}
                      </a>
                    );
                  }

                  return (
                    <button
                      key={`${item.tag}-${item.title}`}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        router.push(item.href);
                      }}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#0066FF] transition-colors cursor-pointer group/omni"
                    >
                      {rowInner}
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 pt-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-bold text-slate-700">Quick:</span>
                {[
                  { label: "69 Topics", href: "/submissions#tracks" },
                  {
                    label: "LaTeX .zip",
                    href: "/templates/IEEE-SMC-2027-LaTeX-Template.zip",
                    external: true,
                  },
                  {
                    label: "Word .docx",
                    href: "/templates/IEEE-SMC-2027-Word-Template.docx",
                    external: true,
                  },
                  { label: "Registration", href: "/registration" },
                  { label: "e-Visa & Hotel", href: "/travel" },
                ].map((tag) =>
                  tag.external ? (
                    <a
                      key={tag.label}
                      href={tag.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setSearchOpen(false)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#0066FF] hover:text-white text-slate-700 font-semibold transition-colors cursor-pointer no-underline"
                    >
                      {tag.label}
                    </a>
                  ) : (
                    <button
                      key={tag.label}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        router.push(tag.href);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#0066FF] hover:text-white text-slate-700 font-semibold transition-colors cursor-pointer"
                    >
                      {tag.label}
                    </button>
                  )
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  const q = searchQuery.trim();
                  setSearchOpen(false);
                  router.push(
                    q
                      ? `/submissions?q=${encodeURIComponent(q)}#tracks`
                      : "/submissions#tracks"
                  );
                }}
                className="px-4 py-2 bg-[#0066FF] text-white font-bold text-xs sm:text-sm rounded-xl hover:bg-[#0052CC] shadow-sm shadow-[#0066FF]/25 cursor-pointer shrink-0 transition-colors self-end sm:self-auto"
              >
                Explore 69 Topics
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
