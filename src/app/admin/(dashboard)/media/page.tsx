"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { Upload, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatusAlertBanner } from "@/components/shared/StatusAlertBanner";
import { MediaFileGrid } from "@/components/admin/media/MediaFileGrid";
import { DEFAULT_ALL_MEDIA_ACCEPT } from "@/lib/media-types";
import type { StorageFolder } from "@/types";
import type { MediaFileItem } from "@/components/media/MediaLibraryModal";
import { toast } from "sonner";

export default function AdminMediaLibraryPage() {
  const [files, setFiles] = useState<MediaFileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [activeFolder, setActiveFolder] = useState<string>("all");
  const [activeCategory, setActiveCategory] = useState<"all" | "IMAGE" | "DOCUMENT">("all");
  const [uploadFolder, setUploadFolder] =
    useState<StorageFolder>("public/uploads");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<MediaFileItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadFiles = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (activeFolder !== "all") params.set("folder", activeFolder);
      if (activeCategory !== "all") params.set("category", activeCategory);
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`/api/media?${params.toString()}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setFiles(json.files || json.data?.files || []);
      } else {
        setError(json.error || "Unable to load media files");
      }
    } catch {
      setError("Network error while loading media catalog");
    } finally {
      setLoading(false);
    }
  }, [activeFolder, activeCategory, search]);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected || selected.length === 0) return;

    setUploading(true);
    setError("");
    try {
      for (let i = 0; i < selected.length; i++) {
        const formData = new FormData();
        formData.append("file", selected[i]);
        formData.append("folder", uploadFolder);

        const res = await fetch("/api/media", {
          method: "POST",
          body: formData,
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || `Failed to upload ${selected[i].name}`);
        }
      }
      toast.success(
        selected.length === 1
          ? `Uploaded ${selected[0].name}`
          : `Uploaded ${selected.length} files`
      );
      await loadFiles();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRequestDelete = (id: string) => {
    const target = files.find((item) => item.id === id) || null;
    if (target) setPendingDelete(target);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`/api/media/${pendingDelete.id}`, { method: "DELETE" });
      if (res.ok) {
        setFiles((prev) => prev.filter((item) => item.id !== pendingDelete.id));
        toast.success(`Deleted ${pendingDelete.filename}`);
        setPendingDelete(null);
      } else {
        setError("Unable to delete media file");
      }
    } catch {
      setError("Unable to delete media file");
    } finally {
      setDeleting(false);
    }
  };

  const UPLOAD_FOLDERS: Array<{ value: StorageFolder; label: string }> = [
    { value: "public/news", label: "News & CMS Assets" },
    { value: "public/uploads", label: "General Uploads" },
    { value: "public/avatars", label: "Delegate Avatars" },
    { value: "public/proofs", label: "IEEE & Student Proofs" },
    { value: "private/passports", label: "Passport Scans" },
    { value: "private/invoices", label: "Receipts & Invoices" },
    { value: "private/visa-letters", label: "Visa Support Letters" },
  ];

  const handleFolderFilterChange = (folder: string) => {
    setActiveFolder(folder);
    if (folder !== "all" && UPLOAD_FOLDERS.some((f) => f.value === folder)) {
      setUploadFolder(folder as StorageFolder);
    }
  };

  const handleCopyUrl = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs">
        <div className="flex items-center gap-2.5">
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            Media Library
          </h1>
          {!loading && (
            <span className="inline-flex items-center rounded-md bg-[#115EFF]/10 px-2 py-0.5 text-xs font-semibold text-[#115EFF]">
              {files.length} {files.length === 1 ? "file" : "files"}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <span>Target</span>
            <select
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value as StorageFolder)}
              aria-label="Upload destination folder"
              className="h-8 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 text-xs font-semibold text-slate-900 hover:border-slate-300 focus:bg-white focus:border-[#115EFF] focus:outline-none focus:ring-2 focus:ring-[#115EFF]/15 transition-colors cursor-pointer"
            >
              {UPLOAD_FOLDERS.map((folder) => (
                <option key={folder.value} value={folder.value}>
                  {folder.label}
                </option>
              ))}
            </select>
          </label>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={DEFAULT_ALL_MEDIA_ACCEPT}
            onChange={handleUpload}
            className="hidden"
          />
          <Button
            type="button"
            size="sm"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="h-8 px-3.5 rounded-lg bg-[#115EFF] hover:bg-[#0a4de6] text-white text-xs font-semibold gap-1.5 shadow-2xs"
          >
            {uploading ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Upload className="size-3.5" />
            )}
            <span>{uploading ? "Uploading..." : "Upload Files"}</span>
          </Button>
        </div>
      </div>

      <StatusAlertBanner
        variant="error"
        message={error}
        onDismiss={() => setError("")}
      />

      <MediaFileGrid
        files={files}
        loading={loading}
        activeFolder={activeFolder}
        onFolderChange={handleFolderFilterChange}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        search={search}
        onSearchChange={setSearch}
        copiedId={copiedId}
        onCopyUrl={handleCopyUrl}
        onDelete={handleRequestDelete}
        onRefresh={loadFiles}
        onUploadClick={() => fileInputRef.current?.click()}
      />

      <Dialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setPendingDelete(null);
        }}
      >
        <DialogContent className="sm:max-w-[400px] bg-white">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              Delete File
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-600">
              Permanently delete{" "}
              <span className="font-semibold text-slate-900 break-all">
                {pendingDelete?.filename}
              </span>
              ? Existing page references to this URL will stop loading.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={deleting}
              onClick={() => setPendingDelete(null)}
              className="text-slate-700 border-slate-200"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={deleting}
              onClick={handleConfirmDelete}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {deleting ? (
                <Loader2 className="size-3.5 animate-spin mr-1.5" />
              ) : (
                <Trash2 className="size-3.5 mr-1.5" />
              )}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
