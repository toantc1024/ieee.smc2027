import React, { Suspense } from "react";
import Link from "next/link";
import { PanelsTopLeft, ArrowUpRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { PageListView } from "./components/page-list-view";

function PageListSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-xl bg-white border border-slate-200 shadow-xs">
        <Skeleton className="h-8 w-full sm:w-80 rounded-lg" />
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Skeleton className="h-8 w-48 rounded-lg" />
          <Skeleton className="h-8 w-28 rounded-lg" />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="flex items-center justify-between px-4 h-12 gap-4">
            <div className="flex items-center gap-3 flex-1">
              <Skeleton className="size-4 rounded" />
              <Skeleton className="size-7 rounded-md" />
              <Skeleton className="h-4 w-48 rounded" />
              <Skeleton className="h-4 w-20 rounded" />
            </div>
            <div className="flex items-center gap-3">
              <Skeleton className="h-4 w-16 rounded" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PagesPage() {
  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-bold tracking-tight text-slate-900">
          Website Pages
        </h1>
        <Link
          href="/admin/header"
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-[#115EFF]/40 hover:text-[#115EFF] hover:bg-[#115EFF]/5 transition-colors shadow-2xs"
        >
          <PanelsTopLeft className="size-3.5 text-[#115EFF]" />
          <span>Header &amp; Footer</span>
          <ArrowUpRight className="size-3 text-slate-400" />
        </Link>
      </div>

      <Suspense fallback={<PageListSkeleton />}>
        <PageListView />
      </Suspense>
    </div>
  );
}
