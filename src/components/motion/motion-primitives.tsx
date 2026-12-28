"use client";

import React, { useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  motion,
  AnimatePresence,
  LayoutGroup,
  useReducedMotion,
  type Transition,
  type MotionStyle,
} from "motion/react";
import {
  ChevronDown,
  FileDown,
  ArrowUpRight,
  Calendar,
  FileText,
  X,
  Send,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BuilderBlockContext } from "@/modules/website-builder/utils/sub-item-path";
import { CONFERENCE_INFO } from "@/data/conference";

export const SPRING_PILL: Transition = {
  type: "spring",
  stiffness: 440,
  damping: 34,
  mass: 0.75,
};

export const SPRING_LIFT: Transition = {
  type: "spring",
  stiffness: 320,
  damping: 26,
  mass: 0.85,
};

export const SPRING_DRAWER: Transition = {
  type: "spring",
  stiffness: 360,
  damping: 32,
  mass: 0.9,
};

export const ACCORDION_TRANSITION: Transition = {
  duration: 0.24,
  ease: [0.22, 1, 0.36, 1],
};

export const EASE_REVEAL: Transition = {
  duration: 0.45,
  ease: [0.16, 1, 0.3, 1],
};

export function useMotionSafe() {
  const prefersReduced = useReducedMotion();
  const builderCtx = useContext(BuilderBlockContext);
  const disableEntrance = Boolean(prefersReduced || (builderCtx && !builderCtx.isPreview));
  return { prefersReduced: Boolean(prefersReduced), disableEntrance, inBuilder: Boolean(builderCtx) };
}

/**
 * Crisp viewport entrance reveal that automatically disables inside Admin Website Builder
 * and under OS prefers-reduced-motion.
 */
export function ViewportReveal({
  children,
  className,
  delay = 0,
  y = 16,
  ...rest
}: React.ComponentPropsWithoutRef<typeof motion.div> & {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const { disableEntrance } = useMotionSafe();

  if (disableEntrance) {
    return (
      <div className={className} {...(rest as React.HTMLAttributes<HTMLDivElement>)}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      {...rest}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12, margin: "0px 0px -36px 0px" }}
      transition={{ ...EASE_REVEAL, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered grid/list reveal container.
 */
export function StaggerGroup({
  children,
  className,
  stagger = 0.055,
  ...rest
}: React.ComponentPropsWithoutRef<typeof motion.div> & {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  const { disableEntrance } = useMotionSafe();

  if (disableEntrance) {
    return (
      <div className={className} {...(rest as React.HTMLAttributes<HTMLDivElement>)}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      {...rest}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1, margin: "0px 0px -32px 0px" }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
  ...rest
}: React.ComponentPropsWithoutRef<typeof motion.div> & {
  children: React.ReactNode;
  className?: string;
}) {
  const { disableEntrance } = useMotionSafe();

  if (disableEntrance) {
    return (
      <div className={className} {...(rest as React.HTMLAttributes<HTMLDivElement>)}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      {...rest}
      variants={{
        hidden: { opacity: 0, y: 14 },
        visible: { opacity: 1, y: 0, transition: EASE_REVEAL },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Magic UI-style animated BorderBeam powered by motion/react.
 */
export function BorderBeam({
  className,
  size = 90,
  delay = 0,
  duration = 7,
  colorFrom = "#03406B",
  colorTo = "#023051",
  borderWidth = 1.5,
}: {
  className?: string;
  size?: number;
  delay?: number;
  duration?: number;
  colorFrom?: string;
  colorTo?: string;
  borderWidth?: number;
}) {
  const { prefersReduced } = useMotionSafe();
  if (prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] border-(length:--border-beam-width) border-transparent [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)] [mask-composite:intersect] [mask-clip:padding-box,border-box]"
      style={{ "--border-beam-width": `${borderWidth}px` } as React.CSSProperties}
    >
      <motion.div
        className={cn(
          "absolute aspect-square bg-gradient-to-l from-(--color-from) via-(--color-to) to-transparent",
          className
        )}
        style={
          {
            width: size,
            offsetPath: `rect(0 auto auto 0 round ${size}px)`,
            "--color-from": colorFrom,
            "--color-to": colorTo,
          } as MotionStyle
        }
        initial={{ offsetDistance: "0%" }}
        animate={{ offsetDistance: ["0%", "100%"] }}
        transition={{
          repeat: Infinity,
          ease: "linear",
          duration,
          delay: -delay,
        }}
      />
    </div>
  );
}

/**
 * Shared-layout spring pill tabs (`layoutId`).
 */
export interface PillTabOption<T extends string = string> {
  id: T;
  label: string;
  count?: number;
  accentBgClass?: string;
  dotColorClass?: string;
}

export function MotionPillTabs<T extends string = string>({
  groupId,
  tabs,
  activeId,
  onChange,
  className,
  variant = "light",
}: {
  groupId: string;
  tabs: PillTabOption<T>[];
  activeId: T;
  onChange: (id: T) => void;
  className?: string;
  variant?: "light" | "dark";
}) {
  return (
    <LayoutGroup id={groupId}>
      <div
        role="tablist"
        className={cn(
          "inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border",
          variant === "dark"
            ? "bg-white/[0.06] border-white/15 backdrop-blur-md"
            : "bg-slate-100/90 border-slate-200/80",
          className
        )}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={cn(
                "relative z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] sm:text-sm font-semibold transition-colors cursor-pointer select-none",
                isActive
                  ? "text-white"
                  : variant === "dark"
                    ? "text-slate-200 hover:text-white"
                    : "text-slate-600 hover:text-[#023051]"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={`${groupId}-active-pill`}
                  transition={SPRING_PILL}
                  className={cn(
                    "absolute inset-0 -z-10 rounded-lg text-white shadow-md shadow-[#023051]/25",
                    tab.accentBgClass || "bg-[#023051]"
                  )}
                />
              )}
              {tab.dotColorClass && !isActive && (
                <span className={cn("w-2 h-2 rounded-full shrink-0", tab.dotColorClass)} />
              )}
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span
                  className={cn(
                    "px-1.5 py-0.5 rounded-md text-[11px] font-semibold leading-none",
                    isActive
                      ? "bg-white/20 text-white"
                      : variant === "dark"
                        ? "bg-white/10 text-slate-300"
                        : "bg-white text-slate-500 border border-slate-200/70"
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

/**
 * 60fps Accessible Smooth Accordion where the answer sits OUTSIDE `<button>`
 * so text selection and embedded links always work without collapsing!
 */
export function SmoothAccordionItem({
  isOpen,
  onToggle,
  title,
  badge,
  children,
  className,
  itemProps,
}: {
  isOpen: boolean;
  onToggle: () => void;
  title: React.ReactNode;
  badge?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  itemProps?: Record<string, unknown>;
}) {
  return (
    <div
      {...itemProps}
      className={cn(
        "rounded-xl border transition-colors duration-200 overflow-hidden",
        isOpen
          ? "bg-white border-[#023051]/40 shadow-sm"
          : "bg-white border-slate-200/90 hover:border-slate-300",
        className
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer group"
      >
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 min-w-0">
          {badge !== undefined &&
            badge !== null &&
            badge !== false &&
            badge !== "" &&
            (React.isValidElement(badge) ? (
              badge
            ) : (
              <span
                className={cn(
                  "inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold shrink-0 transition-colors",
                  isOpen
                    ? "bg-[#023051] text-white"
                    : "bg-slate-100 text-slate-700 border border-slate-200"
                )}
              >
                {badge}
              </span>
            ))}
          <span className="text-[15px] sm:text-[17px] font-semibold text-[#023051] group-hover:text-[#023051] transition-colors leading-snug">
            {title}
          </span>
        </div>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={SPRING_PILL}
          className={cn(
            "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors",
            isOpen
              ? "bg-[#023051] text-white"
              : "bg-slate-100 text-slate-500 group-hover:bg-slate-200 group-hover:text-slate-800"
          )}
        >
          <ChevronDown className="w-4 h-4" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={ACCORDION_TRANSITION}
            className="overflow-hidden"
          >
            <div className="w-full border-t border-slate-100 px-5 pb-4 pt-3.5">
              <div className="max-w-3xl text-[14.5px] sm:text-[15.5px] text-slate-600 leading-relaxed">
                {children}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const CFP_TRACK_TYPES = [
  {
    id: "regular",
    label: "Regular Paper",
    deadline: "Apr 08, 2027",
    notification: "May 30, 2027",
    cameraReady: "Jul 15, 2027",
    format: "Full English PDF via PaperCept • IEEE Xplore Indexed",
  },
  {
    id: "special",
    label: "Special Session",
    deadline: "Feb 15, 2027",
    notification: "Mar 04, 2027",
    cameraReady: "Apr 08, 2027",
    format: "Proposal due Feb 15 • Full Papers due Apr 08, 2027",
  },
  {
    id: "workshop",
    label: "Workshop & Tutorial",
    deadline: "Feb 15, 2027",
    notification: "Mar 04, 2027",
    cameraReady: "Apr 08, 2027",
    format: "Proposal due Feb 15 • Workshop Papers due Apr 08, 2027",
  },
] as const;

/**
 * Floating CFP Quick-Apply Pill Dock + Interactive Spring Drawer.
 * Gives authors 1-click access to CFP deadlines, LaTeX/Word templates, CFP PDF, and submission from anywhere on the site.
 */
export function CfpQuickApplyDock() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<(typeof CFP_TRACK_TYPES)[number]["id"]>("regular");
  const [daysLeft, setDaysLeft] = useState<number | null>(null);

  const isHiddenRoute = Boolean(
    pathname?.startsWith("/admin") ||
      pathname?.startsWith("/login") ||
      pathname?.startsWith("/portal") ||
      pathname?.startsWith("/registration") ||
      pathname?.startsWith("/submissions")
  );

  useEffect(() => {
    const target = new Date("2027-04-09T11:59:59Z").getTime();
    const diff = Math.max(0, Math.floor((target - Date.now()) / (1000 * 60 * 60 * 24)));
    const frameId = window.requestAnimationFrame(() => {
      setDaysLeft(diff);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    if (isHiddenRoute) return;
    const onScroll = () => {
      if (window.scrollY > 460) {
        setVisible(true);
      } else {
        setVisible(false);
        setOpen(false);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHiddenRoute]);

  if (isHiddenRoute) return null;

  const activeTrack = CFP_TRACK_TYPES.find((t) => t.id === selectedType) || CFP_TRACK_TYPES[0];

  return (
    <AnimatePresence>
      {visible && (
        <div className="fixed bottom-5 left-4 right-20 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-40 pointer-events-none flex flex-col items-start sm:items-center">
          <AnimatePresence>
            {open && (
              <motion.div
                key="cfp-drawer"
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                transition={SPRING_DRAWER}
                className="pointer-events-auto mb-2.5 w-full sm:w-[460px] rounded-2xl bg-white/98 backdrop-blur-xl border border-[#023051]/20 shadow-[0_16px_44px_-10px_rgba(2, 48, 81,0.22)] p-4 sm:p-5 text-[#023051]"
              >
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#023051] animate-pulse" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#023051]">
                      IEEE SMC 2027 • CFP Quick Apply
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close CFP drawer"
                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-[#E8EFF5] text-slate-600 hover:text-[#023051] flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 3 Category Switcher */}
                <div className="mt-3">
                  <MotionPillTabs
                    groupId="quick-cfp-dock-tabs"
                    tabs={CFP_TRACK_TYPES.map((t) => ({ id: t.id, label: t.label }))}
                    activeId={selectedType}
                    onChange={setSelectedType}
                    className="w-full justify-between"
                  />
                </div>

                {/* Key Milestones for Selected Track */}
                <div className="mt-3 rounded-xl bg-[#F8FAFC] border border-[#023051]/15 p-3 space-y-2">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-white p-2 border border-slate-200/80">
                      <div className="text-[10px] font-semibold uppercase text-slate-500">Submission</div>
                      <div className="mt-0.5 text-xs font-bold tabular-nums text-[#023051]">
                        {activeTrack.deadline}
                      </div>
                    </div>
                    <div className="rounded-lg bg-white p-2 border border-slate-200/80">
                      <div className="text-[10px] font-semibold uppercase text-slate-500">Notification</div>
                      <div className="mt-0.5 text-xs font-bold tabular-nums text-[#023051]">
                        {activeTrack.notification}
                      </div>
                    </div>
                    <div className="rounded-lg bg-white p-2 border border-slate-200/80">
                      <div className="text-[10px] font-semibold uppercase text-slate-500">Next Step</div>
                      <div className="mt-0.5 text-xs font-bold tabular-nums text-[#023051]">
                        {activeTrack.cameraReady}
                      </div>
                    </div>
                  </div>
                  <p className="text-[11.5px] text-slate-600 text-center font-medium">
                    {activeTrack.format}
                  </p>
                </div>

                {/* 1-Click Template & Brochure Downloads */}
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <a
                    href="/templates/IEEE-SMC-2027-LaTeX-Template.zip"
                    download
                    className="flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-lg bg-[#F8FAFC] hover:bg-[#E8EFF5] border border-[#023051]/15 text-[#023051] text-xs font-semibold transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#023051]" />
                    <span>LaTeX .zip</span>
                  </a>
                  <a
                    href="/templates/IEEE-SMC-2027-Word-Template.docx"
                    download
                    className="flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-lg bg-[#F8FAFC] hover:bg-[#E8EFF5] border border-[#023051]/15 text-[#023051] text-xs font-semibold transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#023051]" />
                    <span>Word .docx</span>
                  </a>
                  <a
                    href={CONFERENCE_INFO.cfpPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-lg bg-[#F8FAFC] hover:bg-[#E8EFF5] border border-[#023051]/15 text-[#023051] text-xs font-semibold transition-colors"
                  >
                    <FileDown className="w-3.5 h-3.5 text-[#023051]" />
                    <span>CFP PDF</span>
                  </a>
                </div>

                {/* Primary Navigation / Apply Actions */}
                <div className="mt-3 flex items-center gap-2">
                  <Link
                    href="/submissions#tracks"
                    onClick={() => setOpen(false)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl border border-slate-200 hover:border-[#023051]/35 bg-white hover:bg-[#F8FAFC] text-[#023051] text-xs font-semibold transition-colors"
                  >
                    <Layers className="w-3.5 h-3.5 text-[#023051]" />
                    <span>69 CFP Topics</span>
                  </Link>
                  <Link
                    href="/submissions"
                    onClick={() => setOpen(false)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white text-xs font-bold shadow-md shadow-[#023051]/25 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Paper</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Compact Frosted White Glass Floating Pill Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={SPRING_DRAWER}
            className="pointer-events-auto relative inline-flex items-center gap-2 sm:gap-3 pl-3.5 pr-2 py-1.5 rounded-full bg-white/95 text-[#023051] border border-[#023051]/20 shadow-[0_12px_36px_-8px_rgba(2, 48, 81,0.24)] backdrop-blur-xl"
          >
            <BorderBeam size={70} duration={8} colorFrom="#03406B" colorTo="#023051" />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              className="flex items-center gap-2 text-xs cursor-pointer text-left"
            >
              <Calendar className="w-3.5 h-3.5 text-[#023051] shrink-0" />
              <span className="font-medium text-slate-600 hidden sm:inline">Paper Deadline:</span>
              <span className="font-bold tabular-nums text-[#023051]">Apr 08, 2027</span>
              {daysLeft !== null && (
                <span className="hidden md:inline-flex px-2.5 py-0.5 rounded-full bg-[#E8EFF5] text-[#023051] border border-[#023051]/20 text-[11px] tabular-nums font-bold">
                  {daysLeft}d left
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-[#023051] hover:bg-[#03406B] text-white text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-sm shadow-[#023051]/30"
            >
              <span>{open ? "Close" : "Submit Paper"}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-white" />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
