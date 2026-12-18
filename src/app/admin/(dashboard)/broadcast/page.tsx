"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Save,
  Eye,
  Code2,
  FileText,
  Mail,
  Send,
  Loader2,
  Check,
  Copy,
  RotateCcw,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { StatusAlertBanner } from "@/components/shared/StatusAlertBanner";
import type { MilestoneTemplateItem } from "@/components/admin/broadcast/MilestoneTemplateSelector";
import { Skeleton } from "@/components/ui/skeleton";

type EditorTab = "PREVIEW" | "TEXT" | "HTML";

interface BroadcastRecipientSummary {
  id: string;
  paymentStatus: string;
  participantType: string;
}

const TARGET_GROUPS: { id: string; label: string }[] = [
  { id: "ALL", label: "All Registered Delegates" },
  { id: "PAID", label: "Paid Delegates" },
  { id: "PENDING", label: "Pending Payment" },
  { id: "AUTHOR", label: "PaperCept Authors" },
  { id: "STUDENT", label: "Student Delegates" },
];

function formatMilestoneTag(raw: string): string {
  const clean = String(raw || "").trim();
  const match = clean.match(/^(M\d+)/i);
  if (match) return match[1].toUpperCase();
  return clean.replace(/_/g, " ");
}

export default function AdminBroadcastPage() {
  const [templates, setTemplates] = useState<MilestoneTemplateItem[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [editorTab, setEditorTab] = useState<EditorTab>("PREVIEW");
  const [copiedVar, setCopiedVar] = useState<string | null>(null);

  // Editable fields for the selected DB template
  const [editSubject, setEditSubject] = useState("");
  const [editHtml, setEditHtml] = useState("");
  const [editText, setEditText] = useState("");

  // Broadcast Dispatch Controls
  const [targetGroup, setTargetGroup] = useState<string>("ALL");
  const [sendingBroadcast, setSendingBroadcast] = useState(false);
  const [registrations, setRegistrations] = useState<
    BroadcastRecipientSummary[] | null
  >(null);
  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadTemplates = useCallback(async () => {
    setLoadingTemplates(true);
    try {
      const res = await fetch("/api/admin/email-templates");
      const json = await res.json();
      if (res.ok && json.success) {
        const list: MilestoneTemplateItem[] = json.data.templates || [];
        setTemplates(list);
        if (list.length > 0 && !selectedSlug) {
          const first = list[0];
          setSelectedSlug(first.slug);
          setEditSubject(first.subject);
          setEditHtml(first.htmlContent);
          setEditText(first.textContent);
        }
      }
    } catch {
      setStatusBanner({
        type: "error",
        text: "Failed to load milestone email templates.",
      });
    } finally {
      setLoadingTemplates(false);
    }
  }, [selectedSlug]);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        const res = await fetch("/api/admin/email-templates");
        const json = await res.json();
        if (mounted && res.ok && json.success) {
          const list: MilestoneTemplateItem[] = json.data.templates || [];
          setTemplates(list);
          if (list.length > 0) {
            const first = list[0];
            setSelectedSlug(first.slug);
            setEditSubject(first.subject);
            setEditHtml(first.htmlContent);
            setEditText(first.textContent);
          }
        }
      } catch {
        if (mounted) {
          setStatusBanner({
            type: "error",
            text: "Failed to load milestone email templates.",
          });
        }
      } finally {
        if (mounted) {
          setLoadingTemplates(false);
        }
      }
    };
    void init();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    fetch("/api/registration")
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && Array.isArray(json.data?.registrations)) {
          setRegistrations(json.data.registrations);
        }
      })
      .catch(() => null);
  }, []);

  const groupCounts = useMemo(() => {
    if (!registrations) return null;
    return {
      ALL: registrations.length,
      PAID: registrations.filter((r) => r.paymentStatus === "PAID").length,
      PENDING: registrations.filter((r) => r.paymentStatus === "PENDING").length,
      AUTHOR: registrations.filter((r) => r.participantType === "AUTHOR").length,
      STUDENT: registrations.filter((r) => r.participantType === "STUDENT")
        .length,
    } as Record<string, number>;
  }, [registrations]);

  const activeTemplate = useMemo(
    () => templates.find((t) => t.slug === selectedSlug),
    [templates, selectedSlug]
  );

  const isDirty = useMemo(() => {
    if (!activeTemplate) return false;
    return (
      editSubject !== activeTemplate.subject ||
      editHtml !== activeTemplate.htmlContent ||
      editText !== activeTemplate.textContent
    );
  }, [activeTemplate, editSubject, editHtml, editText]);

  const handleSelectTemplate = (tpl: MilestoneTemplateItem) => {
    setSelectedSlug(tpl.slug);
    setEditSubject(tpl.subject);
    setEditHtml(tpl.htmlContent);
    setEditText(tpl.textContent);
    setStatusBanner(null);
  };

  const handleRevertChanges = () => {
    if (!activeTemplate) return;
    setEditSubject(activeTemplate.subject);
    setEditHtml(activeTemplate.htmlContent);
    setEditText(activeTemplate.textContent);
  };

  const handleCopyMergeTag = (variable: string) => {
    const token = `{{${variable}}}`;
    navigator.clipboard?.writeText(token).catch(() => null);
    setCopiedVar(variable);
    setTimeout(() => {
      setCopiedVar((prev) => (prev === variable ? null : prev));
    }, 1400);
  };

  const handleSaveTemplate = async () => {
    if (!selectedSlug) return;
    setSavingTemplate(true);
    setStatusBanner(null);
    try {
      const res = await fetch("/api/admin/email-templates", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: selectedSlug,
          subject: editSubject,
          htmlContent: editHtml,
          textContent: editText,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save template");
      }
      setStatusBanner({
        type: "success",
        text: `Saved template "${selectedSlug}".`,
      });
      await loadTemplates();
    } catch (err: unknown) {
      setStatusBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Save failed",
      });
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleBroadcastTemplate = async () => {
    setSendingBroadcast(true);
    setStatusBanner(null);
    try {
      const res = await fetch("/api/registration/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetGroup,
          templateSlug: selectedSlug,
          subject: editSubject,
          message: editText,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Broadcast dispatch failed");
      }
      setStatusBanner({
        type: "success",
        text:
          json.data?.message ||
          `Dispatched milestone email to ${json.data?.sentCount || 0} delegates.`,
      });
    } catch (err: unknown) {
      setStatusBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Broadcast failed",
      });
    } finally {
      setSendingBroadcast(false);
    }
  };

  const selectedCount = groupCounts ? groupCounts[targetGroup] ?? 0 : null;

  return (
    <div className="space-y-4">
      {/* ── Secretariat Header & Editor Mode Toolbar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Email Templates & Broadcast
          </h1>
          {isDirty && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
              <span className="size-1.5 rounded-full bg-amber-500" />
              Unsaved
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented View Tabs */}
          <div className="inline-flex items-center p-0.5 rounded-xl border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setEditorTab("PREVIEW")}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                editorTab === "PREVIEW"
                  ? "bg-[#115EFF] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Eye className="size-3.5" />
              <span>Preview</span>
            </button>

            <button
              type="button"
              onClick={() => setEditorTab("TEXT")}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                editorTab === "TEXT"
                  ? "bg-[#115EFF] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FileText className="size-3.5" />
              <span>Message Text</span>
            </button>

            <button
              type="button"
              onClick={() => setEditorTab("HTML")}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                editorTab === "HTML"
                  ? "bg-[#115EFF] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Code2 className="size-3.5" />
              <span>HTML Source</span>
            </button>
          </div>

          {isDirty && (
            <button
              type="button"
              onClick={handleRevertChanges}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
              <span>Discard</span>
            </button>
          )}

          <button
            type="button"
            disabled={savingTemplate || !selectedSlug}
            onClick={handleSaveTemplate}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#115EFF] hover:bg-[#0B4EDB] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
          >
            {savingTemplate ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Save className="size-3.5" />
            )}
            <span>{savingTemplate ? "Saving..." : "Save Template"}</span>
          </button>
        </div>
      </div>

      {statusBanner && (
        <StatusAlertBanner
          variant={statusBanner.type}
          message={statusBanner.text}
          onDismiss={() => setStatusBanner(null)}
        />
      )}

      {loadingTemplates ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 space-y-3">
            <Skeleton className="h-56 w-full rounded-2xl" />
            <Skeleton className="h-52 w-full rounded-2xl" />
          </div>
          <div className="lg:col-span-8 space-y-3">
            <Skeleton className="h-[460px] w-full rounded-2xl" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* ── Left Column: Templates & Audience Dispatch ── */}
          <div className="lg:col-span-4 space-y-4">
            {/* Milestone Templates Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Milestone Templates
                </h2>
                <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                  {templates.length}
                </span>
              </div>

              <div className="space-y-1.5">
                {templates.map((tpl) => {
                  const isSelected = tpl.slug === selectedSlug;
                  return (
                    <button
                      key={tpl.slug}
                      type="button"
                      onClick={() => handleSelectTemplate(tpl)}
                      className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? "border-[#115EFF] bg-[#115EFF]/6 ring-1 ring-[#115EFF]/20"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide ${
                            isSelected
                              ? "bg-[#115EFF] text-white"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {formatMilestoneTag(tpl.milestone)}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400 truncate">
                          {tpl.slug}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-900 mt-1.5 leading-snug">
                        {tpl.name}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dispatch Broadcast Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3.5">
              <div className="flex items-center gap-2">
                <div className="size-7 rounded-lg bg-[#115EFF]/10 text-[#115EFF] flex items-center justify-center shrink-0">
                  <Mail className="size-4" />
                </div>
                <h2 className="text-sm font-bold text-slate-900">
                  Target Audience & Dispatch
                </h2>
              </div>

              <div className="space-y-1.5">
                {TARGET_GROUPS.map((grp) => {
                  const active = targetGroup === grp.id;
                  const count = groupCounts ? groupCounts[grp.id] : null;
                  return (
                    <button
                      key={grp.id}
                      type="button"
                      onClick={() => setTargetGroup(grp.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? "border-[#115EFF] bg-[#115EFF] text-white shadow-2xs"
                          : "border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span>{grp.label}</span>
                      {count !== null && (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[11px] font-bold tabular-nums leading-none ${
                            active
                              ? "bg-white/20 text-white"
                              : "bg-white text-slate-600 border border-slate-200"
                          }`}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={
                  sendingBroadcast ||
                  !selectedSlug ||
                  (selectedCount !== null && selectedCount === 0)
                }
                onClick={handleBroadcastTemplate}
                className="w-full h-10 px-4 rounded-xl bg-[#115EFF] hover:bg-[#0B4EDB] text-white text-xs font-bold shadow-2xs transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                {sendingBroadcast ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-3.5" />
                )}
                <span>
                  {sendingBroadcast
                    ? "Sending Broadcast..."
                    : selectedCount !== null
                      ? `Send Broadcast · ${selectedCount} Delegates`
                      : "Send Broadcast"}
                </span>
              </button>
            </div>
          </div>

          {/* ── Right Column: Active Template Workspace ── */}
          <div className="lg:col-span-8">
            {activeTemplate && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                {/* Active Template Title & Merge Variable Chips */}
                <div className="space-y-2 border-b border-slate-100 pb-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      {activeTemplate.name}
                    </h2>
                    <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {activeTemplate.slug}
                    </span>
                  </div>

                  {(activeTemplate.variables || []).length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-slate-500 mr-0.5">
                        Merge tags:
                      </span>
                      {(activeTemplate.variables || []).map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => handleCopyMergeTag(v)}
                          title="Copy merge tag"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#115EFF]/8 hover:bg-[#115EFF]/15 border border-[#115EFF]/20 text-[#115EFF] font-mono text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          <span>{`{{${v}}}`}</span>
                          {copiedVar === v ? (
                            <Check className="size-2.5 text-emerald-600" />
                          ) : (
                            <Copy className="size-2.5 opacity-60" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Subject Line */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Subject Line
                  </label>
                  <Input
                    value={editSubject}
                    onChange={(e) => setEditSubject(e.target.value)}
                    className="h-9 text-xs font-medium border-slate-200 rounded-xl focus:border-[#115EFF] focus:ring-1 focus:ring-[#115EFF]"
                  />
                </div>

                {/* Editor / Preview Body */}
                {editorTab === "PREVIEW" && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-700">
                          Broadcast Message Body
                        </label>
                        <button
                          type="button"
                          onClick={() => setEditorTab("TEXT")}
                          className="text-[11px] font-semibold text-[#115EFF] hover:underline cursor-pointer"
                        >
                          Expand Editor
                        </button>
                      </div>
                      <Textarea
                        rows={4}
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="font-mono text-xs bg-slate-50 focus:bg-white border-slate-200 rounded-xl focus:border-[#115EFF]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        Branded HTML Preview
                      </label>
                      <div
                        className="rounded-xl border border-slate-200 bg-slate-100/80 p-4 overflow-x-auto max-h-[520px] overflow-y-auto"
                        dangerouslySetInnerHTML={{ __html: editHtml }}
                      />
                    </div>
                  </div>
                )}

                {editorTab === "TEXT" && (
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      Broadcast & Plain-Text Body
                    </label>
                    <Textarea
                      rows={14}
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="font-mono text-xs leading-relaxed bg-slate-50 focus:bg-white border-slate-200 rounded-xl focus:border-[#115EFF]"
                    />
                  </div>
                )}

                {editorTab === "HTML" && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        HTML Template Source
                      </label>
                      <Textarea
                        rows={14}
                        value={editHtml}
                        onChange={(e) => setEditHtml(e.target.value)}
                        className="font-mono text-xs leading-relaxed bg-slate-950 text-slate-100 border-slate-800 rounded-xl focus:border-[#115EFF]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        Plain-Text Fallback
                      </label>
                      <Textarea
                        rows={5}
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="font-mono text-xs bg-slate-50 focus:bg-white border-slate-200 rounded-xl focus:border-[#115EFF]"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
