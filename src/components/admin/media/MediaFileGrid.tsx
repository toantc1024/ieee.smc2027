"use client";

import React from "react";
import {
  Upload,
  Search,
  Trash2,
  Copy,
  Check,
  FileText,
  FileArchive,
  Download,
  Image as ImageIcon,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  buildDownloadUrl,
  getFileBadgeLabel,
  isArchiveFile,
} from "@/lib/media-types";
import type { MediaFileItem } from "@/components/media/MediaLibraryModal";

export const MEDIA_FOLDERS: Array<{ value: string; label: string }> = [
  { value: "all", label: "All Folders" },
  { value: "public/avatars", label: "Delegate Avatars" },
  { value: "public/proofs", label: "IEEE & Student Proofs" },
  { value: "public/news", label: "News & CMS Assets" },
  { value: "public/uploads", label: "General Uploads" },
  { value: "private/passports", label: "Passport Scans" },
  { value: "private/invoices", label: "Receipts & Invoices" },
  { value: "private/visa-letters", label: "Visa Support Letters" },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface MediaFileGridProps {
  files: MediaFileItem[];
  loading: boolean;
  activeFolder: string;
  onFolderChange: (folder: string) => void;
  activeCategory?: "all" | "IMAGE" | "DOCUMENT";
  onCategoryChange?: (category: "all" | "IMAGE" | "DOCUMENT") => void;
  search: string;
  onSearchChange: (val: string) => void;
  copiedId: string | null;
  onCopyUrl: (id: string, url: string) => void;
  onDelete: (id: string) => void;
  onRefresh: () => void;
  onUploadClick: () => void;
}

export function MediaFileGrid({
  files,
  loading,
  activeFolder,
  onFolderChange,
  activeCategory = "all",
  onCategoryChange,
  search,
  onSearchChange,
  copiedId,
  onCopyUrl,
  onDelete,
  onRefresh,
  onUploadClick,
}: MediaFileGridProps) {
  return (
    <Card className="p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {onCategoryChange && (
            <>
              {(
                [
                  { value: "all", label: "All Types" },
                  { value: "IMAGE", label: "Images" },
                  { value: "DOCUMENT", label: "Files & ZIP" },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => onCategoryChange(cat.value)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    activeCategory === cat.value
                      ? "bg-[#EBF3FF] text-[#0066FF] border-[#0066FF]/25"
                      : "bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200/80 hover:text-slate-900"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
              <span className="mx-1 h-4 w-px bg-slate-200" />
            </>
          )}
          {MEDIA_FOLDERS.map((folder) => (
            <button
              key={folder.value}
              type="button"
              onClick={() => onFolderChange(folder.value)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                activeFolder === folder.value
                  ? "bg-[#EBF3FF] text-[#0066FF] border-[#0066FF]/25"
                  : "bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200/80 hover:text-slate-900"
              }`}
            >
              {folder.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-60">
            <Search className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search file name..."
              className="h-9 pl-8 text-xs"
            />
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onRefresh}>
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {loading ? (
        <div
          role="status"
          aria-label="Loading media catalog"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 py-4"
        >
          {Array.from({ length: 10 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200/75 bg-white overflow-hidden"
            >
              <Skeleton className="aspect-square w-full rounded-none" />
              <div className="p-2.5 space-y-2">
                <Skeleton className="h-3.5 w-4/5" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : files.length === 0 ? (
        <div className="w-full rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/3d/empty-state__hcmute-3d-icon.png"
              alt="No media files"
              className="w-16 h-16 object-contain shrink-0 select-none"
            />
            <div className="text-left">
              <p className="text-sm font-bold text-slate-900">
                No media files found in this view
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Upload images, PDFs, or ZIP archives to reuse across pages, header, and footer.
              </p>
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={onUploadClick}
            className="bg-[#0066FF] hover:bg-[#0052CC] text-white shrink-0"
          >
            <Upload className="size-3.5" />
            Upload First File
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {files.map((item) => {
            const isImage = item.mimeType.startsWith("image/");
            const isArchive = isArchiveFile(item.filename, item.mimeType);
            const badgeLabel = getFileBadgeLabel(item.filename, item.mimeType);
            const displayUrl = item.proxyUrl || item.url;
            const downloadHref = buildDownloadUrl(displayUrl, item.filename);

            return (
              <div
                key={item.id || item.key}
                className="group rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between shadow-2xs hover:shadow-md transition-all"
              >
                <div className="relative aspect-4/3 bg-slate-100 flex items-center justify-center overflow-hidden">
                  {isImage ? (
                    <img
                      src={displayUrl}
                      alt={item.filename}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-[#0066FF]">
                      {isArchive ? (
                        <FileArchive className="size-10" />
                      ) : (
                        <FileText className="size-10" />
                      )}
                      <span className="rounded-md border border-[#0066FF]/25 bg-[#EBF3FF] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#0066FF]">
                        {badgeLabel}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-3 space-y-2">
                  <div>
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {item.filename}
                    </p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[10px] text-slate-400">
                        {formatBytes(item.size)}
                      </span>
                      <Badge
                        variant="secondary"
                        className="border border-[#0066FF]/25 bg-[#EBF3FF] text-[#0066FF] text-[9px]"
                      >
                        {item.folder}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onCopyUrl(item.id, displayUrl)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0066FF] hover:underline cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="size-3 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-3" />
                          Copy URL
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <a
                        href={downloadHref}
                        download={item.filename}
                        className="p-1 text-slate-400 hover:text-[#0066FF]"
                        title="Download file"
                      >
                        <Download className="size-3.5" />
                      </a>
                      <a
                        href={displayUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1 text-slate-400 hover:text-slate-800"
                        title="Open file"
                      >
                        <ExternalLink className="size-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        title="Delete file"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
