"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { AdminNavClient } from "./AdminNavClient";

interface BreadcrumbItemData {
  label: string;
  href?: string;
}

function getBreadcrumbs(pathname: string): BreadcrumbItemData[] {
  const items: BreadcrumbItemData[] = [
    { label: "Console", href: "/admin" },
  ];

  if (pathname === "/admin") {
    items.push({ label: "Overview" });
    return items;
  }

  if (pathname.startsWith("/admin/posts")) {
    items.push({ label: "Content", href: "/admin/posts" });
    items.push({ label: "Posts & News", href: "/admin/posts" });
    if (pathname === "/admin/posts/create" || pathname === "/admin/posts/new") {
      items.push({ label: "New Post" });
    } else if (pathname.endsWith("/edit")) {
      items.push({ label: "Edit Post" });
    } else if (pathname !== "/admin/posts") {
      items.push({ label: "Post Preview" });
    }
    return items;
  }

  if (pathname.startsWith("/admin/media")) {
    items.push({ label: "Content", href: "/admin/posts" });
    items.push({ label: "Media Library", href: "/admin/media" });
    return items;
  }

  if (pathname.startsWith("/admin/pages")) {
    items.push({ label: "Website", href: "/admin/pages" });
    items.push({ label: "Pages", href: "/admin/pages" });
    if (pathname !== "/admin/pages") {
      items.push({ label: "Visual Page Builder" });
    }
    return items;
  }

  if (pathname.startsWith("/admin/header")) {
    items.push({ label: "Website", href: "/admin/pages" });
    items.push({ label: "Header & Navigation", href: "/admin/header" });
    return items;
  }

  if (pathname.startsWith("/admin/registrations")) {
    items.push({ label: "Conference", href: "/admin/registrations" });
    items.push({ label: "Registrations & Payoo", href: "/admin/registrations" });
    return items;
  }

  if (pathname.startsWith("/admin/checkin")) {
    items.push({ label: "Conference", href: "/admin/registrations" });
    items.push({ label: "Check-in Desk", href: "/admin/checkin" });
    return items;
  }

  if (pathname.startsWith("/admin/broadcast")) {
    items.push({ label: "Conference", href: "/admin/registrations" });
    items.push({ label: "Broadcast Emails", href: "/admin/broadcast" });
    return items;
  }

  if (pathname.startsWith("/admin/analytics")) {
    items.push({ label: "Analytics", href: "/admin/analytics" });
    return items;
  }

  if (pathname.startsWith("/admin/users")) {
    items.push({ label: "Administration", href: "/admin/users" });
    items.push({ label: "Users & Roles", href: "/admin/users" });
    return items;
  }

  if (pathname.startsWith("/admin/oauth")) {
    items.push({ label: "Administration", href: "/admin/users" });
    items.push({ label: "Google OAuth", href: "/admin/oauth" });
    return items;
  }

  if (pathname.startsWith("/admin/profile")) {
    items.push({ label: "Account Profile", href: "/admin/profile" });
    return items;
  }

  items.push({ label: "Overview" });
  return items;
}

export function AdminHeader() {
  const pathname = usePathname();
  const breadcrumbs = getBreadcrumbs(pathname);

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090e1a]/95 backdrop-blur-sm px-4">
      <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
        <SidebarTrigger className="-ml-1 mr-1 text-slate-600 hover:text-[#115EFF] hover:bg-[#115EFF]/8" />

        <Breadcrumb className="min-w-0 overflow-hidden">
          <BreadcrumbList className="flex-nowrap whitespace-nowrap overflow-hidden text-xs">
            {breadcrumbs.map((item, index) => {
              const isLast = index === breadcrumbs.length - 1;

              return (
                <div
                  key={item.label + index}
                  className="flex items-center gap-1.5 min-w-0 shrink-0"
                >
                  {index > 0 && <BreadcrumbSeparator className="shrink-0 text-slate-400" />}
                  <BreadcrumbItem className="min-w-0">
                    {item.href && !isLast ? (
                      <BreadcrumbLink asChild>
                        <Link
                          href={item.href}
                          className="text-slate-600 dark:text-slate-400 hover:text-[#115EFF] font-medium transition-colors max-w-[140px] truncate block"
                          title={item.label}
                        >
                          {item.label}
                        </Link>
                      </BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage
                        className="font-semibold text-slate-900 dark:text-slate-100 max-w-[210px] truncate block"
                        title={item.label}
                      >
                        {item.label}
                      </BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                </div>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <AdminNavClient />

        <Link
          href="/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 hover:bg-[#115EFF] hover:text-white hover:border-[#115EFF] rounded-lg transition-colors border border-slate-200 dark:border-slate-700 shadow-2xs group"
        >
          <span>View Live Site</span>
          <ExternalLink className="size-3.5 text-slate-500 dark:text-slate-400 group-hover:text-white transition-colors" />
        </Link>
      </div>
    </header>
  );
}
