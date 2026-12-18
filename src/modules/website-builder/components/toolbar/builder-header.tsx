"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  EyeOff,
  Loader2,
  Pencil,
  Globe,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBuilderStore } from "../../store/builder-store";
import { broadcastCmsUpdate } from "@/lib/cms-live-sync";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface BuilderHeaderProps {
  onSave?: () => Promise<void>;
  saving?: boolean;
}

export function BuilderHeader({ onSave, saving = false }: BuilderHeaderProps) {
  const {
    pageId,
    pageTitle,
    pageSlug,
    pageVersion,
    isPublished,
    isDirty,
    studioTab,
    setStudioTab,
    updatePageMeta,
    setPublished,
  } = useBuilderStore();

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(pageTitle);
  const [publishing, setPublishing] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTitleInput(pageTitle);
  }, [pageTitle]);

  useEffect(() => {
    if (editingTitle) {
      titleInputRef.current?.focus();
      titleInputRef.current?.select();
    }
  }, [editingTitle]);

  const handleTitleSubmit = () => {
    setEditingTitle(false);
    const trimmed = titleInput.trim();
    if (trimmed && trimmed !== pageTitle) {
      updatePageMeta({ title: trimmed });
    } else {
      setTitleInput(pageTitle);
    }
  };

  const handleTogglePublish = async () => {
    if (!pageId || publishing) return;
    setPublishing(true);
    const nextPublished = !isPublished;
    try {
      if (isDirty && nextPublished && onSave) {
        await onSave();
      }
      const res = await fetch(`/api/admin/pages/${pageId}/publish`, {
        method: "POST",
        cache: "no-store",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: nextPublished }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to update publish status");
      }
      setPublished(nextPublished, json.page?.version);
      broadcastCmsUpdate("page", {
        id: json.page?.id || pageId,
        slug: json.page?.slug || pageSlug,
      });
      toast.success(
        nextPublished ? "Page published to live website" : "Page switched to draft"
      );
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update publish status"
      );
    } finally {
      setPublishing(false);
    }
  };

  // Keyboard shortcut: Cmd+S / Ctrl+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (onSave) void onSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onSave]);

  return (
    <header className="h-13 min-h-[52px] border-b border-blue-100/80 bg-white px-3 sm:px-4 flex items-center justify-between gap-3 overflow-x-auto [scrollbar-width:none] select-none shrink-0 z-30">
      {/* Left: Back Button + HCM-UTE Full-Flex Clickable Title Bar */}
      <div className="flex items-center gap-2.5 flex-1 min-w-[200px] max-w-xl">
        <Link
          href="/admin/pages"
          onClick={(e) => {
            if (
              isDirty &&
              !window.confirm("Discard unsaved changes and leave Page Studio?")
            ) {
              e.preventDefault();
            }
          }}
          className="h-8 w-8 rounded-lg border border-blue-100/90 bg-white text-slate-600 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50/40 flex items-center justify-center transition-colors shrink-0"
          title="Back to Pages"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        {/* Full-Flex Clickable Title Input Bar */}
        <div
          onClick={() => {
            if (!editingTitle) setEditingTitle(true);
          }}
          className={cn(
            "flex-1 min-w-0 h-8 rounded-lg border px-2.5 flex items-center justify-between gap-2 transition-colors cursor-text",
            editingTitle
              ? "border-blue-600 bg-white ring-2 ring-blue-500/15"
              : "border-blue-100/90 bg-blue-50/40 hover:bg-blue-50/70 hover:border-blue-300"
          )}
        >
          {editingTitle ? (
            <input
              ref={titleInputRef}
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onBlur={handleTitleSubmit}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleTitleSubmit();
                if (e.key === "Escape") {
                  setTitleInput(pageTitle);
                  setEditingTitle(false);
                }
              }}
              className="w-full min-w-0 bg-transparent text-xs sm:text-sm font-bold text-slate-900 outline-none"
            />
          ) : (
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                {pageTitle}
              </span>
              <span className="hidden md:inline-block rounded bg-white border border-blue-100/90 px-1.5 py-0.2 text-xs font-medium text-slate-500 truncate">
                /{pageSlug}
              </span>
            </div>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="hidden lg:inline text-xs font-semibold text-slate-500">
              v{pageVersion}
            </span>
            <Pencil className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </div>
        </div>
      </div>

      {/* Center: Segmented Studio View Switcher */}
      <div className="flex items-center h-9 p-0.5 rounded-lg bg-blue-50/60 border border-blue-100/90 text-xs font-bold text-slate-600 shrink-0">
        <button
          type="button"
          onClick={() => setStudioTab("content")}
          className={cn(
            "h-8 px-3.5 rounded-md transition-colors flex items-center justify-center cursor-pointer",
            studioTab === "content"
              ? "bg-[#115eff] text-white shadow-xs font-bold"
              : "text-slate-700 hover:text-slate-900"
          )}
        >
          <span>Page Content</span>
        </button>
        <button
          type="button"
          onClick={() => setStudioTab("info")}
          className={cn(
            "h-8 px-3.5 rounded-md transition-colors flex items-center justify-center cursor-pointer",
            studioTab === "info"
              ? "bg-[#115eff] text-white shadow-xs font-bold"
              : "text-slate-700 hover:text-slate-900"
          )}
        >
          <span>Page Info</span>
        </button>
        <button
          type="button"
          onClick={() => setStudioTab("history")}
          className={cn(
            "h-8 px-3.5 rounded-md transition-colors flex items-center justify-center cursor-pointer",
            studioTab === "history"
              ? "bg-[#115eff] text-white shadow-xs font-bold"
              : "text-slate-700 hover:text-slate-900"
          )}
        >
          <span>History</span>
        </button>
      </div>

      {/* Right: Status Pill + Publish/Unpublish + Save */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Published / Draft Status Dot Pill (visible across laptop & desktop viewports) */}
        <div
          className={cn(
            "hidden sm:flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs font-bold",
            isPublished
              ? "border-emerald-200 bg-emerald-50/60 text-emerald-800"
              : "border-amber-200 bg-amber-50/70 text-amber-800"
          )}
        >
          <span
            className={cn(
              "w-2 h-2 rounded-full",
              isPublished ? "bg-emerald-600" : "bg-amber-500"
            )}
          />
          <span>{isPublished ? "Published" : "Draft"}</span>
        </div>

        {isDirty && (
          <div className="hidden md:flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
            <span>Unsaved</span>
          </div>
        )}

        {/* Open Live / Draft Preview */}
        <a
          href={`/${pageSlug === "home" ? "" : pageSlug}${isPublished ? "" : "?preview=1"}`}
          target="_blank"
          rel="noopener noreferrer"
          title={isPublished ? "Open live page" : "Open draft preview"}
          className="hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-blue-100/90 bg-white text-xs font-bold text-slate-700 hover:bg-blue-50/50 hover:border-blue-300 hover:text-[#115eff] transition-colors shrink-0"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Live</span>
        </a>

        {/* Publish / Unpublish Action */}
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!pageId || publishing}
          onClick={handleTogglePublish}
          className={cn(
            "h-8 px-3 text-xs font-bold gap-1.5 cursor-pointer shadow-none border-blue-100/90 bg-white text-slate-800 hover:bg-blue-50/50 hover:border-blue-300",
            isPublished && "hover:text-rose-600 hover:border-rose-300 hover:bg-rose-50"
          )}
        >
          {publishing ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : isPublished ? (
            <EyeOff className="w-3.5 h-3.5" />
          ) : (
            <Globe className="w-3.5 h-3.5" />
          )}
          <span>{isPublished ? "Unpublish" : "Publish"}</span>
        </Button>

        {/* Save Button */}
        <Button
          type="button"
          size="sm"
          disabled={saving || !isDirty}
          onClick={onSave}
          className={cn(
            "h-8 px-3.5 text-xs font-bold min-w-[88px] gap-1.5 shadow-xs transition-colors cursor-pointer",
            isDirty
              ? "bg-[#115eff] hover:bg-[#0a4de6] text-white"
              : "border border-blue-100/90 bg-blue-50/40 text-slate-400 cursor-not-allowed hover:bg-blue-50/40"
          )}
        >
          {saving ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Saving…</span>
            </>
          ) : (
            <>
              <Save className="w-3.5 h-3.5" />
              <span>{isDirty ? "Save" : "Saved"}</span>
            </>
          )}
        </Button>
      </div>
    </header>
  );
}
