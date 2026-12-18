import React from "react";
import Link from "next/link";
import {
  FileText,
  FileStack,
  CreditCard,
  Users,
  Plus,
  ExternalLink,
  LayoutTemplate,
  Mail,
  QrCode,
  ArrowUpRight,
  Image as ImageIcon,
  CheckCircle2,
  Clock,
} from "lucide-react";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

function formatCompactDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

export default async function AdminDashboardPage() {
  let totalRegistrations = 0;
  let paidRegistrations = 0;
  let checkedInCount = 0;
  let visaSupportCount = 0;

  let totalPosts = 0;
  let publishedPosts = 0;
  let draftPosts = 0;
  let totalViews = 0;

  let totalPages = 0;
  let publishedPages = 0;

  let totalUsers = 0;
  let adminUsers = 0;
  let totalMedia = 0;

  let recentRegistrations: Array<{
    id: string;
    registrationCode: string;
    fullName: string;
    affiliation: string;
    participantType: string;
    paymentStatus: string;
    checkInStatus: boolean;
    createdAt: Date;
  }> = [];

  let recentPosts: Array<{
    id: string;
    title: string;
    slug: string;
    status: string;
    category: string;
    views: number;
    updatedAt: Date;
  }> = [];

  try {
    const [
      regTotal,
      regPaid,
      regCheckedIn,
      regVisa,
      postTotal,
      postPublished,
      postDraft,
      postViewsAgg,
      pageTotal,
      pagePublished,
      userTotal,
      userAdmins,
      mediaTotal,
      latestRegs,
      latestPosts,
    ] = await Promise.all([
      prisma.registration.count(),
      prisma.registration.count({ where: { paymentStatus: "PAID" } }),
      prisma.registration.count({ where: { checkInStatus: true } }),
      prisma.registration.count({ where: { needsVisaSupport: true } }),
      prisma.post.count(),
      prisma.post.count({ where: { status: "PUBLISHED" } }),
      prisma.post.count({ where: { status: "DRAFT" } }),
      prisma.post.aggregate({ _sum: { views: true } }),
      prisma.page.count(),
      prisma.page.count({ where: { isPublished: true } }),
      prisma.user.count(),
      prisma.user.count({ where: { role: "ADMIN" } }),
      prisma.mediaFile.count(),
      prisma.registration.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          registrationCode: true,
          fullName: true,
          affiliation: true,
          participantType: true,
          paymentStatus: true,
          checkInStatus: true,
          createdAt: true,
        },
      }),
      prisma.post.findMany({
        orderBy: { updatedAt: "desc" },
        take: 5,
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          category: true,
          views: true,
          updatedAt: true,
        },
      }),
    ]);

    totalRegistrations = regTotal;
    paidRegistrations = regPaid;
    checkedInCount = regCheckedIn;
    visaSupportCount = regVisa;

    totalPosts = postTotal;
    publishedPosts = postPublished;
    draftPosts = postDraft;
    totalViews = postViewsAgg._sum.views ?? 0;

    totalPages = pageTotal;
    publishedPages = pagePublished;

    totalUsers = userTotal;
    adminUsers = userAdmins;
    totalMedia = mediaTotal;

    recentRegistrations = latestRegs;
    recentPosts = latestPosts;
  } catch {
    // Keep clean zero-state defaults if database is unreachable
  }

  const kpis = [
    {
      title: "Registrations",
      value: totalRegistrations,
      meta: `${paidRegistrations} paid · ${checkedInCount} checked in · ${visaSupportCount} visa`,
      href: "/admin/registrations",
      icon: CreditCard,
      pill: paidRegistrations > 0 ? `${paidRegistrations} Paid` : "Payoo Ready",
    },
    {
      title: "Posts & News",
      value: totalPosts,
      meta: `${publishedPosts} published · ${draftPosts} drafts · ${totalViews.toLocaleString()} views`,
      href: "/admin/posts",
      icon: FileText,
      pill: `${publishedPosts} Live`,
    },
    {
      title: "Website Pages",
      value: totalPages,
      meta: `${publishedPages} published · ${Math.max(0, totalPages - publishedPages)} unpublished`,
      href: "/admin/pages",
      icon: FileStack,
      pill: "Builder",
    },
    {
      title: "Users & Media",
      value: totalUsers,
      meta: `${adminUsers} admins · ${totalMedia} uploaded files`,
      href: "/admin/users",
      icon: Users,
      pill: `${adminUsers} Admins`,
    },
  ];

  const quickActions = [
    {
      label: "New Post",
      description: "Publish announcement",
      href: "/admin/posts/create",
      icon: Plus,
      primary: true,
    },
    {
      label: "Page Builder",
      description: "Edit visual pages",
      href: "/admin/pages",
      icon: FileStack,
      primary: false,
    },
    {
      label: "Header & Menus",
      description: "Navigation structure",
      href: "/admin/header",
      icon: LayoutTemplate,
      primary: false,
    },
    {
      label: "Registrations",
      description: "Delegates & Payoo",
      href: "/admin/registrations",
      icon: CreditCard,
      primary: false,
    },
    {
      label: "Check-in Desk",
      description: "Onsite badge scan",
      href: "/admin/checkin",
      icon: QrCode,
      primary: false,
    },
    {
      label: "Broadcast Email",
      description: "Delegate notices",
      href: "/admin/broadcast",
      icon: Mail,
      primary: false,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Compact Executive Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 shadow-2xs">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#115EFF]">
              <span className="size-1.5 rounded-full bg-[#115EFF]" />
              IEEE SMC 2027 · HCMUTE
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-0.5">
            Conference Operations Overview
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Live delegate registrations, editorial content, and website status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <span>View Live Site</span>
            <ExternalLink className="size-3.5 text-slate-500" />
          </Link>

          <Link
            href="/admin/media"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <ImageIcon className="size-3.5 text-slate-500" />
            <span>Media</span>
          </Link>

          <Link
            href="/admin/posts/create"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-semibold text-white bg-[#115EFF] hover:bg-[#0B4BE0] transition-colors shadow-2xs"
          >
            <Plus className="size-3.5" />
            <span>New Post</span>
          </Link>
        </div>
      </div>

      {/* High-Contrast KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.title}
              href={kpi.href}
              className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#115EFF]/50 rounded-xl p-4 transition-all shadow-2xs hover:shadow-sm flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="size-8 rounded-lg bg-[#115EFF]/10 text-[#115EFF] flex items-center justify-center shrink-0 group-hover:bg-[#115EFF] group-hover:text-white transition-colors">
                    <Icon className="size-4" />
                  </div>
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300 truncate">
                    {kpi.title}
                  </span>
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-[#115EFF]/10 group-hover:text-[#115EFF] transition-colors shrink-0">
                  {kpi.pill}
                </span>
              </div>

              <div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums tracking-tight">
                    {kpi.value.toLocaleString()}
                  </span>
                  <ArrowUpRight className="size-4 text-slate-400 group-hover:text-[#115EFF] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 truncate">
                  {kpi.meta}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Compact Quick Actions Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-2xs">
        <div className="flex items-center justify-between mb-2.5 px-0.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Quick Actions
          </h2>
          <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
            Direct workspace launchers
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className={
                  action.primary
                    ? "group flex flex-col justify-between rounded-lg p-3 bg-[#115EFF] hover:bg-[#0B4BE0] text-white border border-[#115EFF] transition-colors"
                    : "group flex flex-col justify-between rounded-lg p-3 bg-slate-50/80 dark:bg-slate-800/50 hover:bg-[#115EFF]/6 border border-slate-200/80 dark:border-slate-800 hover:border-[#115EFF]/40 transition-colors"
                }
              >
                <div className="flex items-center justify-between mb-2">
                  <Icon
                    className={
                      action.primary
                        ? "size-4 text-white"
                        : "size-4 text-[#115EFF]"
                    }
                  />
                  <ArrowUpRight
                    className={
                      action.primary
                        ? "size-3.5 text-white/80 group-hover:text-white"
                        : "size-3.5 text-slate-400 group-hover:text-[#115EFF]"
                    }
                  />
                </div>
                <div>
                  <p
                    className={
                      action.primary
                        ? "text-xs font-bold text-white leading-tight"
                        : "text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#115EFF] leading-tight"
                    }
                  >
                    {action.label}
                  </p>
                  <p
                    className={
                      action.primary
                        ? "text-[11px] text-white/85 mt-0.5 truncate"
                        : "text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 truncate"
                    }
                  >
                    {action.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Two Scannable Live Operational Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Panel 1: Recent Registrations */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Recent Registrations
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Latest delegate submissions and payment verification
              </p>
            </div>
            <Link
              href="/admin/registrations"
              className="text-xs font-semibold text-[#115EFF] hover:text-[#0B4BE0] hover:underline shrink-0"
            >
              View all
            </Link>
          </div>

          {recentRegistrations.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-600 dark:text-slate-400">
              No delegate registrations recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {recentRegistrations.map((reg) => {
                const isPaid = reg.paymentStatus === "PAID";
                return (
                  <Link
                    key={reg.id}
                    href="/admin/registrations"
                    className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {reg.fullName}
                        </p>
                        <span className="text-[10.5px] font-mono font-semibold text-slate-600 dark:text-slate-400 shrink-0">
                          {reg.registrationCode}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate mt-0.5">
                        {reg.affiliation} · {reg.participantType.replace("_", " ")}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={
                          isPaid
                            ? "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-amber-50 text-amber-700 border border-amber-200"
                        }
                      >
                        {isPaid ? (
                          <CheckCircle2 className="size-3" />
                        ) : (
                          <Clock className="size-3" />
                        )}
                        {reg.paymentStatus}
                      </span>
                      <span className="text-[11px] text-slate-500 tabular-nums w-12 text-right">
                        {formatCompactDate(reg.createdAt)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Panel 2: Recent News & Announcements */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Recent Posts &amp; News
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Quick editorial access to latest announcements
              </p>
            </div>
            <Link
              href="/admin/posts"
              className="text-xs font-semibold text-[#115EFF] hover:text-[#0B4BE0] hover:underline shrink-0"
            >
              All posts
            </Link>
          </div>

          {recentPosts.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-600 dark:text-slate-400">
              No news posts published yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {recentPosts.map((post) => {
                const isPublished = post.status === "PUBLISHED";
                return (
                  <Link
                    key={post.id}
                    href={`/admin/posts/${post.id}/edit`}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#115EFF] truncate transition-colors">
                        {post.title}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 truncate">
                        {post.category} · {post.views.toLocaleString()} views
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={
                          isPublished
                            ? "inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-[#115EFF]/10 text-[#115EFF] border border-[#115EFF]/25"
                            : "inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-slate-100 text-slate-700 border border-slate-200"
                        }
                      >
                        {post.status}
                      </span>
                      <span className="text-[11px] text-slate-500 tabular-nums w-12 text-right">
                        {formatCompactDate(post.updatedAt)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
