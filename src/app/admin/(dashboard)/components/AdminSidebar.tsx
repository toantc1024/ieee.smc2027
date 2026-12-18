"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import {
  LogOut,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  LayoutDashboard,
  ExternalLink,
  Globe,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AUTH_CHANNEL_NAME } from "@/lib/session-guard";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import { ProgressiveBlur } from "@/components/ui/progressive-blur";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import {
  quickNavItems,
  sidebarMenuGroups,
  type SidebarMenuGroup,
} from "./sidebar-config";
import type { SessionUser } from "@/lib/auth";

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 18) return "Good afternoon";
  return "Good evening";
}

const LIGHT_AVATAR_COLORS = [
  { bg: "#115EFF", text: "#ffffff" },
  { bg: "#0d529c", text: "#ffffff" },
  { bg: "#0f766e", text: "#ffffff" },
  { bg: "#1e3a8a", text: "#ffffff" },
  { bg: "#0369a1", text: "#ffffff" },
  { bg: "#334155", text: "#ffffff" },
  { bg: "#15803d", text: "#ffffff" },
  { bg: "#854d0e", text: "#ffffff" },
  { bg: "#991b1b", text: "#ffffff" },
];

const NIGHT_AVATAR_COLORS = [
  { bg: "#1e293b", text: "#f8fafc" },
  { bg: "#1e3a8a", text: "#e0e7ff" },
  { bg: "#1e1b4b", text: "#c7d2fe" },
  { bg: "#134e4a", text: "#ccfbf1" },
  { bg: "#0c4a6e", text: "#e0f2fe" },
  { bg: "#1f2937", text: "#f9fafb" },
];

function getAvatarSolidColor(name: string, isNight: boolean) {
  const palette = isNight ? NIGHT_AVATAR_COLORS : LIGHT_AVATAR_COLORS;
  let hash = 0;
  const str = name || "User";
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  const idx = Math.abs(hash) % palette.length;
  return palette[idx];
}

interface AdminSidebarProps {
  user: SessionUser;
}

export function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname();
  const { state, isMobile, setOpenMobile, toggleSidebar } = useSidebar();

  const greeting = useMemo(() => getTimeGreeting(), []);
  const brandSiteName = "HCMUTE - IEEE SMC 2027";

  const isNightTime = useMemo(() => {
    const hour = new Date().getHours();
    return hour >= 18 || hour < 6;
  }, []);

  const avatarColor = useMemo(() => {
    const identifier = user?.name || user?.email || "Admin";
    return getAvatarSolidColor(identifier, isNightTime);
  }, [user?.name, user?.email, isNightTime]);

  const [canScrollDown, setCanScrollDown] = useState(false);
  const scrollContentRef = useRef<HTMLDivElement>(null);

  const checkScroll = useCallback(() => {
    const el = scrollContentRef.current;
    if (!el) return;
    const isDown = el.scrollTop + el.clientHeight < el.scrollHeight - 6;
    setCanScrollDown((prev) => (prev !== isDown ? isDown : prev));
  }, []);

  useEffect(() => {
    const el = scrollContentRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll]);

  const normalizeHref = (href: string) =>
    href.split("?")[0].replace(/\/$/, "") || "/";

  const activeHref = useMemo(() => {
    const candidates = [
      ...quickNavItems.map((item) => item.href),
      ...sidebarMenuGroups.flatMap((group) => group.items.map((item) => item.href)),
      "/admin/profile",
    ]
      .map(normalizeHref)
      .filter((href) => href !== "/admin")
      .sort((a, b) => b.length - a.length);

    return (
      candidates.find((href) => pathname === href || pathname.startsWith(`${href}/`)) ??
      (pathname === "/admin" ? "/admin" : null)
    );
  }, [pathname]);

  const isActive = (href: string) => normalizeHref(href) === activeHref;
  const isOverviewActive = pathname === "/admin";
  const isProfileActive =
    pathname === "/admin/profile" || pathname.startsWith("/admin/profile/");

  const getUserInitials = () => {
    const rawName = user?.name || "Admin";
    if (rawName.trim()) {
      const parts = rawName.trim().split(/\s+/);
      const lastPart = parts[parts.length - 1];
      return (lastPart ? lastPart[0] : parts[0][0]).toUpperCase();
    }
    return "A";
  };

  const displayName = user?.name || "Administrator";

  const handleItemClick = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      try {
        e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } catch {
        // ignore
      }
      if (isMobile) {
        setOpenMobile(false);
      }
    },
    [isMobile, setOpenMobile]
  );

  const handleLogout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore
    }
    try {
      const ch = new BroadcastChannel(AUTH_CHANNEL_NAME);
      ch.postMessage({ type: "LOGOUT" });
      ch.close();
    } catch {
      // ignore
    }
    window.location.replace("/admin/login");
  }, []);

  useEffect(() => {
    const scrollToActive = () => {
      if (!scrollContentRef.current) return;
      const activeEl = scrollContentRef.current.querySelector<HTMLElement>(
        '[data-active-item="true"], a.sidebar-nav-active, [data-active="true"]'
      );
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    };

    const timer1 = setTimeout(scrollToActive, 80);
    const timer2 = setTimeout(scrollToActive, 260);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [activeHref]);

  return (
    <Sidebar
      collapsible="icon"
      className="bg-white dark:bg-[#090e1a] group-data-[side=left]:border-r border-slate-200 dark:border-slate-800 shadow-none relative overflow-hidden"
    >
      {/* Brand Header */}
      <SidebarHeader
        className={cn(
          "shrink-0 h-14 flex items-center border-b border-slate-100 dark:border-slate-800/80",
          state === "collapsed"
            ? "p-0 justify-center w-full"
            : "px-3 justify-center"
        )}
      >
        {state === "collapsed" ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                href="/admin"
                className="size-9 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 hover:scale-105 outline-hidden aspect-square cursor-pointer"
              >
                <Image
                  src="/logo/square-logo.png"
                  alt={brandSiteName}
                  width={36}
                  height={36}
                  priority
                  className="size-8 object-contain"
                />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right" align="center">
              {brandSiteName}
            </TooltipContent>
          </Tooltip>
        ) : (
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                tooltip={brandSiteName}
                className="data-[state=open]:bg-transparent hover:bg-transparent rounded-xl transition-all h-auto py-0.5 px-1 justify-center"
                asChild
              >
                <Link href="/admin" className="flex items-center justify-center w-full">
                  <div className="relative h-9 w-full flex items-center justify-center">
                    <Image
                      src="/logo/rectangle-logo.png"
                      alt={brandSiteName}
                      width={240}
                      height={64}
                      priority
                      className="h-8.5 w-auto max-w-full object-contain dark:brightness-110"
                    />
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
      </SidebarHeader>

      {/* Compact Profile Greeting Card */}
      {state !== "collapsed" && (
        <div className="px-2.5 pt-2.5 pb-1.5 shrink-0 select-none">
          <Link
            href="/admin/profile"
            prefetch={true}
            onClick={handleItemClick}
            className={cn(
              "block relative overflow-hidden rounded-xl text-white py-3 px-3 shadow-xs border transition-all duration-200 group/greeting-card cursor-pointer",
              isProfileActive
                ? "ring-2 ring-[#115EFF] border-[#115EFF]"
                : "border-slate-200/30 hover:border-white/40 hover:shadow-sm"
            )}
            title="Account Profile"
          >
            <div className="absolute inset-0 select-none pointer-events-none">
              <Image
                src="/assets/sidebar-greeting-bg.jpg"
                alt="HCMUTE Innovation"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 260px"
                className="object-cover object-right"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/70 via-slate-900/45 to-slate-900/20 pointer-events-none" />
            </div>

            <div className="relative z-1 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <Avatar className="size-9 rounded-lg shrink-0 shadow-xs border border-white/30">
                  <AvatarFallback
                    style={{ backgroundColor: avatarColor.bg, color: avatarColor.text }}
                    className="rounded-lg font-bold text-xs select-none"
                  >
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <p className="text-[10.5px] font-medium text-white/80 leading-none">
                    {greeting}
                  </p>
                  <p className="text-xs font-bold tracking-tight text-white truncate mt-1">
                    {displayName}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="inline-flex items-center text-[9.5px] font-semibold px-2 py-0.5 rounded-md bg-[#115EFF]/85 border border-white/25 text-white leading-none">
                      {user.role === "ADMIN" ? "Admin" : "Organizer"}
                    </span>
                    <span className="text-[10px] font-medium text-white/85 truncate">
                      IEEE SMC 2027
                    </span>
                  </div>
                </div>
              </div>

              <ChevronRight
                className={cn(
                  "size-4 stroke-[2.4] shrink-0 text-white/80 transition-transform duration-200",
                  isProfileActive
                    ? "opacity-100"
                    : "opacity-70 group-hover/greeting-card:opacity-100 group-hover/greeting-card:translate-x-0.5"
                )}
              />
            </div>
          </Link>
        </div>
      )}

      {/* Scrollable Navigation Items Area */}
      <div id="admin-sidebar-nav" className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
        <SidebarContent
          ref={scrollContentRef}
          onScroll={checkScroll}
          className="gap-0.5 px-1 group-data-[collapsible=icon]:px-0 flex-1 overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-10"
        >
          {/* Top Operational Shortcuts: Overview & View Live Site */}
          {state === "collapsed" ? (
            <SidebarGroup className="p-0 py-1.5 flex flex-col items-center justify-center w-full">
              <div className="flex flex-col items-center gap-1 w-full">
                {/* Overview (/admin) */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link
                      href="/admin"
                      prefetch={true}
                      onClick={handleItemClick}
                      data-active-item={isOverviewActive ? "true" : undefined}
                      className={cn(
                        "size-9 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-150 outline-hidden cursor-pointer aspect-square",
                        isOverviewActive
                          ? "sidebar-nav-active !bg-[#115EFF] hover:!bg-[#0B4BE0] !text-white"
                          : "hover:bg-[#115EFF]/10 text-slate-600 dark:text-slate-300 hover:text-[#115EFF]"
                      )}
                    >
                      <LayoutDashboard
                        className={cn(
                          "size-4 shrink-0",
                          isOverviewActive ? "!text-white" : ""
                        )}
                      />
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="right" align="center">
                    Overview
                  </TooltipContent>
                </Tooltip>

                {/* 1-Click View Live Site */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link
                      href="/"
                      target="_blank"
                      rel="noreferrer"
                      className="size-9 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-150 outline-hidden cursor-pointer aspect-square hover:bg-[#115EFF]/10 text-slate-600 dark:text-slate-300 hover:text-[#115EFF]"
                    >
                      <Globe className="size-4 shrink-0" />
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="right" align="center">
                    View Live Site
                  </TooltipContent>
                </Tooltip>

                {quickNavItems.map((item) => {
                  const active = isActive(item.href);
                  const Icon = item.icon;

                  return (
                    <Tooltip key={item.id}>
                      <TooltipTrigger asChild>
                        <Link
                          href={item.href}
                          prefetch={true}
                          onClick={handleItemClick}
                          data-active-item={active ? "true" : undefined}
                          className={cn(
                            "size-9 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-150 outline-hidden cursor-pointer aspect-square",
                            active
                              ? "sidebar-nav-active !bg-[#115EFF] hover:!bg-[#0B4BE0] !text-white"
                              : "hover:bg-[#115EFF]/10 text-slate-600 dark:text-slate-300 hover:text-[#115EFF]"
                          )}
                        >
                          <Icon
                            className={cn(
                              "size-4 shrink-0",
                              active ? "!text-white" : ""
                            )}
                          />
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent side="right" align="center">
                        {item.title}
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </SidebarGroup>
          ) : (
            <SidebarGroup className="px-2 py-1">
              <SidebarGroupContent>
                <SidebarMenu className="gap-1">
                  {/* Overview (/admin) */}
                  <SidebarMenuItem className="w-full">
                    <SidebarMenuButton
                      asChild
                      isActive={isOverviewActive}
                      tooltip="Overview"
                      data-active-item={isOverviewActive ? "true" : undefined}
                      className={cn(
                        "relative overflow-hidden rounded-lg px-2.5 py-2 h-auto flex items-center gap-2.5 transition-colors duration-150 group/navitem border w-full shadow-none",
                        isOverviewActive
                          ? "sidebar-nav-active !bg-[#115EFF] hover:!bg-[#0B4BE0] !border-[#115EFF] font-semibold !text-white"
                          : "border-transparent hover:border-[#115EFF]/30 hover:bg-[#115EFF]/6 text-slate-700 dark:text-slate-200 hover:text-[#115EFF]"
                      )}
                    >
                      <Link
                        href="/admin"
                        prefetch={true}
                        onClick={handleItemClick}
                        className="relative z-1 min-w-0 flex items-center gap-2.5 w-full"
                      >
                        <div className="relative z-1 size-6 flex items-center justify-center shrink-0">
                          <LayoutDashboard
                            className={cn(
                              "size-4 shrink-0 transition-colors",
                              isOverviewActive
                                ? "!text-white"
                                : "text-slate-500 dark:text-slate-400 group-hover/navitem:text-[#115EFF]"
                            )}
                          />
                        </div>
                        <span
                          className={cn(
                            "relative z-1 truncate min-w-0 flex-1 text-xs",
                            isOverviewActive
                              ? "font-semibold !text-white"
                              : "font-medium group-hover/navitem:font-semibold"
                          )}
                        >
                          Overview
                        </span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  {/* 1-Click View Live Site */}
                  <SidebarMenuItem className="w-full">
                    <SidebarMenuButton
                      asChild
                      tooltip="View Live Site"
                      className="relative overflow-hidden rounded-lg px-2.5 py-1.5 h-auto flex items-center gap-2.5 transition-colors duration-150 group/navitem border w-full border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 hover:border-[#115EFF]/40 hover:bg-[#115EFF]/6 text-slate-700 dark:text-slate-200 hover:text-[#115EFF] cursor-pointer shadow-none"
                    >
                      <Link href="/" target="_blank" rel="noreferrer">
                        <div className="relative z-1 size-6 flex items-center justify-center shrink-0">
                          <Globe className="size-4 shrink-0 text-slate-500 dark:text-slate-400 group-hover/navitem:text-[#115EFF] transition-colors" />
                        </div>
                        <span className="relative z-1 truncate min-w-0 flex-1 text-xs font-semibold">
                          View Live Site
                        </span>
                        <ExternalLink className="relative z-1 size-3.5 text-slate-400 group-hover/navitem:text-[#115EFF] transition-colors shrink-0 mr-0.5" />
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  {quickNavItems.map((item) => {
                    const active = isActive(item.href);
                    const Icon = item.icon;

                    return (
                      <SidebarMenuItem key={item.id} className="w-full">
                        <SidebarMenuButton
                          asChild
                          isActive={active}
                          tooltip={item.title}
                          data-active-item={active ? "true" : undefined}
                          className={cn(
                            "relative overflow-hidden rounded-lg px-2.5 py-2 h-auto flex items-center gap-2.5 transition-colors duration-150 group/navitem border w-full shadow-none",
                            active
                              ? "sidebar-nav-active !bg-[#115EFF] hover:!bg-[#0B4BE0] !border-[#115EFF] font-semibold !text-white"
                              : "border-transparent hover:border-[#115EFF]/30 hover:bg-[#115EFF]/6 text-slate-700 dark:text-slate-200 hover:text-[#115EFF]"
                          )}
                        >
                          <Link
                            href={item.href}
                            prefetch={true}
                            onClick={handleItemClick}
                            className="relative z-1 min-w-0 flex items-center gap-2.5 w-full"
                          >
                            <div className="relative z-1 size-6 flex items-center justify-center shrink-0">
                              <Icon
                                className={cn(
                                  "size-4 shrink-0 transition-colors",
                                  active
                                    ? "!text-white"
                                    : "text-slate-500 dark:text-slate-400 group-hover/navitem:text-[#115EFF]"
                                )}
                              />
                            </div>
                            <span
                              className={cn(
                                "relative z-1 truncate min-w-0 flex-1 text-xs",
                                active
                                  ? "font-semibold !text-white"
                                  : "font-medium group-hover/navitem:font-semibold"
                              )}
                            >
                              {item.title}
                            </span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}

          {/* Collapsible Menu Groups */}
          {sidebarMenuGroups.map((group) => (
            <NavGroup
              key={group.id}
              group={group}
              isActive={isActive}
              onItemNavigate={() => {
                if (isMobile) setOpenMobile(false);
              }}
            />
          ))}
        </SidebarContent>

        {/* Bottom Progressive Blur */}
        <ProgressiveBlur
          position="bottom"
          height="48px"
          className={cn(
            "pointer-events-none group-data-[collapsible=icon]:hidden z-10 transition-opacity duration-200",
            canScrollDown ? "opacity-100" : "opacity-0"
          )}
        />

        {canScrollDown && state !== "collapsed" && (
          <button
            type="button"
            onClick={() => scrollContentRef.current?.scrollBy({ top: 140, behavior: "smooth" })}
            title="Scroll down"
            aria-label="Scroll down"
            className="absolute bottom-0 inset-x-0 z-20 h-9 w-full flex items-end justify-center bg-gradient-to-t from-white/95 via-white/75 to-transparent dark:from-[#090e1a]/95 dark:via-[#090e1a]/75 dark:to-transparent transition-colors cursor-pointer group-data-[collapsible=icon]:hidden pb-1.5"
          >
            <ChevronDown className="size-4.5 shrink-0 stroke-[2.4] text-slate-500 hover:text-[#115EFF] transition-all mb-1" />
          </button>
        )}
      </div>

      {/* Sidebar Footer: Collapse Toggle & Logout Action */}
      <SidebarFooter
        className={cn(
          "relative z-10 bg-white dark:bg-[#090e1a] border-t border-slate-200 dark:border-slate-800 shrink-0 shadow-none",
          state === "collapsed"
            ? "p-0 py-2 flex flex-col items-center justify-center gap-1.5 w-full"
            : "p-2"
        )}
      >
        {state === "collapsed" ? (
          <div className="flex flex-col items-center gap-1.5 w-full">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={toggleSidebar}
                  data-testid="sidebar-collapse-toggle"
                  aria-label="Expand sidebar"
                  className="size-9 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-150 outline-hidden cursor-pointer aspect-square bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-[#115EFF]/10 hover:border-[#115EFF]/40 hover:text-[#115EFF] group/toggle shadow-none"
                >
                  <ChevronRight className="size-4 stroke-[2.2] transition-transform duration-150 group-hover/toggle:translate-x-0.5 shrink-0" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" align="center">
                Expand sidebar
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  className="size-9 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-150 outline-hidden cursor-pointer aspect-square bg-transparent hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-transparent hover:border-rose-200 dark:hover:border-rose-900/60 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 group/logout shadow-none"
                >
                  <LogOut className="size-4 shrink-0" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" align="center">
                Log out
              </TooltipContent>
            </Tooltip>
          </div>
        ) : (
          <SidebarMenu className="items-center w-full gap-1">
            <SidebarMenuItem className="w-full">
              <SidebarMenuButton
                onClick={toggleSidebar}
                data-testid="sidebar-collapse-toggle"
                tooltip="Collapse sidebar"
                className={cn(
                  "relative overflow-hidden rounded-lg px-2.5 py-1.5 h-8 flex items-center gap-2.5 w-full cursor-pointer transition-colors duration-150 border group/collapse shadow-none",
                  "bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-medium",
                  "hover:bg-[#115EFF]/10 hover:border-[#115EFF]/40 hover:text-[#115EFF]"
                )}
              >
                <div className="size-5 flex items-center justify-center shrink-0">
                  <ChevronLeft className="size-4 stroke-[2.2] transition-transform duration-150 group-hover/collapse:-translate-x-0.5 text-slate-500 group-hover/collapse:text-[#115EFF]" />
                </div>
                <span className="text-xs font-semibold">
                  Collapse sidebar
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem className="w-full">
              <SidebarMenuButton
                type="button"
                onClick={handleLogout}
                tooltip="Log out"
                className={cn(
                  "relative overflow-hidden rounded-lg px-2.5 py-1.5 h-8 flex items-center gap-2.5 w-full cursor-pointer transition-colors duration-150 border group/logout shadow-none",
                  "bg-transparent border-transparent text-slate-600 dark:text-slate-400 font-medium",
                  "hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:border-rose-900/60 dark:hover:text-rose-400"
                )}
              >
                <div className="size-5 flex items-center justify-center shrink-0">
                  <LogOut className="size-4 text-slate-500 group-hover/logout:text-rose-600 dark:group-hover/logout:text-rose-400" />
                </div>
                <span className="text-xs font-semibold">
                  Log out
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}

interface NavGroupProps {
  group: SidebarMenuGroup;
  isActive: (href: string) => boolean;
  onItemNavigate?: () => void;
}

function NavGroup({ group, isActive, onItemNavigate }: NavGroupProps) {
  const Icon = group.icon;
  const groupLabel = group.title;
  const { state } = useSidebar();
  const hasActiveChild = group.items.some((item) => isActive(item.href));
  const [isOpen, setIsOpen] = useState(group.defaultOpen || hasActiveChild);
  const [prevHasActiveChild, setPrevHasActiveChild] = useState(hasActiveChild);
  if (hasActiveChild !== prevHasActiveChild) {
    setPrevHasActiveChild(hasActiveChild);
    if (hasActiveChild) {
      setIsOpen(true);
    }
  }
  const contentRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (hasActiveChild && isOpen) {
      const timer = setTimeout(() => {
        try {
          const activeChild = contentRef.current?.querySelector<HTMLElement>(
            '[data-active-item="true"], .sidebar-nav-active'
          );
          if (activeChild) {
            activeChild.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        } catch {
          // ignore
        }
      }, 160);
      return () => clearTimeout(timer);
    }
  }, [hasActiveChild, isOpen]);

  const handleItemClick = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      try {
        e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } catch {
        // ignore
      }
      onItemNavigate?.();
    },
    [onItemNavigate]
  );

  const handleOpenChange = useCallback((open: boolean) => {
    setIsOpen(open);
    if (open) {
      setTimeout(() => {
        try {
          const activeChild = contentRef.current?.querySelector<HTMLElement>(
            '[data-active-item="true"], .sidebar-nav-active'
          );
          if (activeChild) {
            activeChild.scrollIntoView({ behavior: "smooth", block: "nearest" });
          } else if (contentRef.current) {
            contentRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        } catch {
          // ignore
        }
      }, 160);
    }
  }, []);

  if (state === "collapsed") {
    return (
      <SidebarGroup className="p-0 py-0.5 flex justify-center items-center w-full">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              title={groupLabel}
              aria-label={groupLabel}
              data-active-item={hasActiveChild ? "true" : undefined}
              className={cn(
                "relative size-9 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-150 outline-hidden cursor-pointer aspect-square",
                hasActiveChild
                  ? "sidebar-nav-active !bg-[#115EFF] hover:!bg-[#0B4BE0] !text-white shadow-none"
                  : "hover:bg-[#115EFF]/10 text-slate-600 dark:text-slate-300 hover:text-[#115EFF]"
              )}
            >
              <Icon
                className={cn(
                  "size-4 shrink-0",
                  hasActiveChild ? "!text-white" : ""
                )}
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="right"
            align="start"
            sideOffset={10}
            className="w-56 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg space-y-1 z-50"
          >
            <div className="px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800">
              <span>{groupLabel}</span>
            </div>
            {group.items.map((item) => {
              const active = isActive(item.href);
              const ItemIcon = item.icon;

              return (
                <DropdownMenuItem
                  key={item.id}
                  asChild
                  className={cn(
                    "p-0 rounded-lg cursor-pointer",
                    active
                      ? "!bg-[#115EFF] focus:!bg-[#0B4BE0] data-[highlighted]:!bg-[#0B4BE0] !text-white focus:!text-white data-[highlighted]:!text-white"
                      : "focus:bg-[#115EFF]/10 focus:text-[#115EFF] data-[highlighted]:bg-[#115EFF]/10 data-[highlighted]:text-[#115EFF]"
                  )}
                >
                  <Link
                    href={item.href}
                    prefetch={true}
                    onClick={handleItemClick}
                    className={cn(
                      "flex items-center gap-2.5 px-2.5 py-1.5 text-xs rounded-lg w-full transition-colors",
                      active
                        ? "bg-[#115EFF] text-white font-semibold hover:bg-[#0B4BE0] hover:text-white"
                        : "text-slate-700 dark:text-slate-200 hover:bg-[#115EFF]/10 hover:text-[#115EFF]"
                    )}
                  >
                    <ItemIcon
                      className={cn(
                        "size-4 shrink-0 transition-colors",
                        active ? "!text-white" : "text-slate-500 dark:text-slate-400"
                      )}
                    />
                    <span className="truncate">{item.title}</span>
                  </Link>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarGroup>
    );
  }

  return (
    <SidebarGroup className="px-2 py-0.5">
      <SidebarMenu>
        <SidebarMenuItem className="w-full">
          <Collapsible
            open={isOpen}
            onOpenChange={handleOpenChange}
            className="group/collapsible w-full"
          >
            <CollapsibleTrigger asChild>
              <SidebarMenuButton
                className={cn(
                  "relative overflow-hidden rounded-lg px-2.5 py-1.75 h-auto flex items-center gap-2.5 transition-colors duration-150 group/navitem min-w-0 border cursor-pointer w-full shadow-none",
                  hasActiveChild
                    ? "bg-[#115EFF]/10 hover:bg-[#115EFF]/15 border-[#115EFF]/25 text-[#115EFF] hover:text-[#115EFF] font-semibold"
                    : "border-transparent hover:border-slate-200 dark:hover:border-slate-800 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white"
                )}
              >
                <div className="relative z-1 size-6 flex items-center justify-center shrink-0">
                  <Icon
                    className={cn(
                      "size-4 shrink-0 transition-colors",
                      hasActiveChild
                        ? "text-[#115EFF]"
                        : "text-slate-500 dark:text-slate-400 group-hover/navitem:text-[#115EFF]"
                    )}
                  />
                </div>
                <span
                  className={cn(
                    "relative z-1 truncate min-w-0 flex-1 text-left text-xs",
                    hasActiveChild
                      ? "font-bold text-[#115EFF]"
                      : "font-semibold"
                  )}
                >
                  {groupLabel}
                </span>
                <ChevronRight
                  className={cn(
                    "relative z-1 size-3.5 stroke-[2.2] shrink-0 ml-auto transition-transform duration-200 group-data-[collapsible=icon]:hidden group-data-[state=open]/collapsible:rotate-90",
                    hasActiveChild
                      ? "text-[#115EFF]"
                      : "text-slate-400 group-hover/navitem:text-slate-700 dark:group-hover/navitem:text-slate-200"
                  )}
                />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub
                ref={contentRef}
                className="mx-0 ml-4 mr-0 translate-x-0 border-l-2 border-slate-200 dark:border-slate-800 pl-2 pr-0 my-1 space-y-0.5 w-[calc(100%-1rem)] min-w-0 flex flex-col"
              >
                {group.items.map((item) => {
                  const active = isActive(item.href);
                  const ItemIcon = item.icon;

                  return (
                    <SidebarMenuSubItem key={item.id} className="w-full min-w-0 list-none">
                      <SidebarMenuSubButton
                        asChild
                        isActive={active}
                        data-active-item={active ? "true" : undefined}
                        className={cn(
                          "w-full h-auto relative overflow-hidden rounded-lg px-2.5 py-1.5 min-w-0 transition-colors duration-150 text-xs border group/subitem translate-x-0 shadow-none",
                          active
                            ? "sidebar-nav-active !bg-[#115EFF] hover:!bg-[#0B4BE0] !border-[#115EFF] font-semibold !text-white"
                            : "border-transparent hover:border-[#115EFF]/30 hover:bg-[#115EFF]/6 text-slate-600 dark:text-slate-300 hover:text-[#115EFF]"
                        )}
                      >
                        <Link
                          href={item.href}
                          prefetch={true}
                          onClick={handleItemClick}
                          className="relative z-1 min-w-0 flex items-center gap-2 w-full"
                        >
                          <ItemIcon
                            className={cn(
                              "size-3.5 shrink-0 transition-colors",
                              active
                                ? "!text-white"
                                : "text-slate-400 dark:text-slate-400 group-hover/subitem:text-[#115EFF]"
                            )}
                          />
                          <span
                            className={cn(
                              "relative z-1 truncate min-w-0 flex-1 text-left",
                              active
                                ? "font-semibold !text-white"
                                : "font-medium group-hover/subitem:text-[#115EFF]"
                            )}
                          >
                            {item.title}
                          </span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  );
                })}
              </SidebarMenuSub>
            </CollapsibleContent>
          </Collapsible>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  );
}
