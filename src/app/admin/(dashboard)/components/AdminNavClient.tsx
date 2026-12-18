"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { LayoutDashboard, FileText, FileStack, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  {
    name: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    name: "Posts",
    href: "/admin/posts",
    icon: FileText,
    exact: false,
  },
  {
    name: "Pages",
    href: "/admin/pages",
    icon: FileStack,
    exact: false,
  },
  {
    name: "Registrations",
    href: "/admin/registrations",
    icon: CreditCard,
    exact: false,
  },
] as const;

export function AdminNavClient() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Quick Admin Navigation"
      className="hidden xl:flex items-center gap-1 p-1 rounded-lg bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80"
    >
      {NAV_ITEMS.map((item) => {
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "relative inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors",
              isActive
                ? "text-white"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-700/60"
            )}
          >
            {isActive && (
              <motion.span
                layoutId="admin-header-quick-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-md bg-[#115EFF] hover:bg-[#0B4BE0] shadow-2xs"
              />
            )}
            <Icon className="relative z-10 size-3.5 shrink-0" />
            <span className="relative z-10">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
