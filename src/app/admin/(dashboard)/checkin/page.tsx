"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  QrCode,
  AlertCircle,
  Check,
  X,
  RotateCcw,
  Users,
  CheckCircle2,
  Clock,
  FileText,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { formatVND, formatUSD } from "@/lib/conference-registration";

interface CheckInDelegateRecord {
  id: string;
  registrationCode: string;
  fullName: string;
  email: string;
  affiliation: string;
  country: string;
  participantType: string;
  paperId?: string | null;
  dietaryRequirement?: string | null;
  feeAmount: number;
  currency: string;
  paymentStatus: string;
  checkInStatus?: boolean;
  checkedInAt?: string | null;
}

const CATEGORY_LABELS: Record<string, string> = {
  AUTHOR: "Author",
  IEEE_MEMBER: "IEEE Member",
  STUDENT: "Student",
  REGULAR: "Regular",
};

export default function AdminCheckInPage() {
  const [inputCode, setInputCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [scannerFocused, setScannerFocused] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "SUCCESS" | "ALREADY" | "ERROR";
    message: string;
    delegate?: CheckInDelegateRecord;
  } | null>(null);

  const [recentCheckIns, setRecentCheckIns] = useState<CheckInDelegateRecord[]>([]);
  const [directory, setDirectory] = useState<CheckInDelegateRecord[]>([]);
  const [loadingDirectory, setLoadingDirectory] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const focusScanner = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  const loadDirectory = useCallback(async () => {
    setLoadingDirectory(true);
    try {
      const res = await fetch("/api/registration");
      const json = await res.json();
      if (res.ok && json.success) {
        setDirectory(json.data.registrations || []);
      }
    } catch {
      // Directory lookup is supplementary; core QR check-in remains independent
    } finally {
      setLoadingDirectory(false);
    }
  }, []);

  useEffect(() => {
    focusScanner();
    let mounted = true;
    const init = async () => {
      try {
        const res = await fetch("/api/registration");
        const json = await res.json();
        if (mounted && res.ok && json.success) {
          setDirectory(json.data.registrations || []);
        }
      } catch {
        // Directory lookup is supplementary
      }
    };
    void init();
    return () => {
      mounted = false;
    };
  }, [focusScanner]);

  const venueStats = useMemo(() => {
    const total = directory.length;
    const checkedIn = directory.filter((r) => r.checkInStatus).length;
    const remaining = Math.max(0, total - checkedIn);
    return { total, checkedIn, remaining };
  }, [directory]);

  const walkUpMatches = useMemo(() => {
    const q = inputCode.trim().toLowerCase();
    if (q.length < 2 || q.startsWith("{")) return [];

    return directory
      .filter((r) => {
        const code = String(r.registrationCode || "").toLowerCase();
        if (code === q) return false;
        return (
          code.includes(q) ||
          String(r.fullName || "").toLowerCase().includes(q) ||
          String(r.email || "").toLowerCase().includes(q) ||
          String(r.affiliation || "").toLowerCase().includes(q) ||
          String(r.paperId || "").toLowerCase().includes(q)
        );
      })
      .slice(0, 5);
  }, [directory, inputCode]);

  const handleProcessCheckIn = async (codeToSubmit: string) => {
    const trimmed = codeToSubmit.trim();
    if (!trimmed) return;

    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/registration/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({
          type: "ERROR",
          message: data.error || "Invalid or unregistered delegate code.",
        });
        return;
      }

      const updatedDelegate = data.registration;

      setFeedback({
        type: data.alreadyCheckedIn ? "ALREADY" : "SUCCESS",
        message: data.message,
        delegate: updatedDelegate,
      });

      setRecentCheckIns((prev) =>
        [
          updatedDelegate,
          ...prev.filter((d) => d.id !== updatedDelegate.id),
        ].slice(0, 12)
      );

      setDirectory((prev) =>
        prev.map((d) => (d.id === updatedDelegate.id ? updatedDelegate : d))
      );

      setInputCode("");
    } catch (e: unknown) {
      setFeedback({
        type: "ERROR",
        message:
          e instanceof Error
            ? e.message
            : "Unable to connect to the check-in server.",
      });
    } finally {
      setLoading(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 80);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleProcessCheckIn(inputCode);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setInputCode("");
      setFeedback(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* ── Desk Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/registrations"
            className="size-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 inline-flex items-center justify-center transition-colors"
            title="Back to Registrations"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            QR Check-In Desk
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={focusScanner}
            className={`inline-flex items-center gap-2 h-8 px-3 rounded-full text-xs font-bold border transition-all cursor-pointer ${
              scannerFocused
                ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                : "bg-[#115EFF] text-white border-[#115EFF] shadow-2xs"
            }`}
          >
            <span
              className={`size-2 rounded-full ${
                scannerFocused ? "bg-emerald-500 animate-pulse" : "bg-white"
              }`}
            />
            <span>{scannerFocused ? "Scanner Armed" : "Arm Scanner"}</span>
          </button>

          <button
            type="button"
            onClick={loadDirectory}
            disabled={loadingDirectory}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            <RotateCcw
              className={`size-3.5 text-[#115EFF] ${
                loadingDirectory ? "animate-spin" : ""
              }`}
            />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {/* ── Live Venue Attendance Strip ── */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Venue Checked In</span>
            <CheckCircle2 className="size-4 text-emerald-600" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-emerald-700 tabular-nums">
              {venueStats.checkedIn}
            </span>
            {venueStats.total > 0 && (
              <span className="text-xs font-semibold text-slate-400 tabular-nums">
                / {venueStats.total}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Awaiting Arrival</span>
            <Clock className="size-4 text-amber-600" />
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {venueStats.remaining}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Desk Session Scans</span>
            <Users className="size-4 text-[#115EFF]" />
          </div>
          <div className="mt-1 text-2xl font-bold text-[#115EFF] tabular-nums">
            {recentCheckIns.length}
          </div>
        </div>
      </div>

      {/* ── Main Two-Column Check-In Terminal ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column: QR Scanner & High-Contrast Verification Card */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-[#115EFF]/10 text-[#115EFF] flex items-center justify-center shrink-0">
                  <QrCode className="size-5" />
                </div>
                <h2 className="text-sm font-bold text-slate-900">
                  Scan Badge QR or Search Delegate
                </h2>
              </div>
              {feedback && (
                <button
                  type="button"
                  onClick={() => {
                    setFeedback(null);
                    setInputCode("");
                    focusScanner();
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Clear Result
                </button>
              )}
            </div>

            <div className="relative">
              <input
                ref={inputRef}
                type="text"
                placeholder="Scan QR or enter SMC27 code, delegate name, email..."
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => setScannerFocused(true)}
                onBlur={() => setScannerFocused(false)}
                disabled={loading}
                className="w-full pl-4 pr-36 py-3.5 text-sm sm:text-base font-semibold bg-slate-50 border-2 border-slate-300 rounded-xl focus:outline-none focus:border-[#115EFF] focus:bg-white transition-all"
                autoFocus
              />

              <div className="absolute right-2 top-2 bottom-2 flex items-center gap-1.5">
                {inputCode && (
                  <button
                    type="button"
                    onClick={() => {
                      setInputCode("");
                      focusScanner();
                    }}
                    className="size-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                    title="Clear input"
                  >
                    <X className="size-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleProcessCheckIn(inputCode)}
                  disabled={loading || !inputCode.trim()}
                  className="h-full px-4 rounded-lg bg-[#115EFF] hover:bg-[#0B4EDB] text-white text-xs font-bold cursor-pointer transition-colors disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  {loading ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      <span>Verifying</span>
                    </>
                  ) : (
                    <span>Check In</span>
                  )}
                </button>
              </div>
            </div>

            {/* Walk-Up Quick Search Results */}
            {walkUpMatches.length > 0 && (
              <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden bg-slate-50/50">
                {walkUpMatches.map((reg) => {
                  const isPaid = reg.paymentStatus === "PAID";
                  return (
                    <div
                      key={reg.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-white transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-slate-900">
                            {reg.fullName}
                          </span>
                          <span className="font-mono text-[11px] font-bold text-[#115EFF] bg-[#115EFF]/10 px-1.5 py-0.5 rounded">
                            {reg.registrationCode}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                              isPaid
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                : "bg-amber-50 text-amber-900 border border-amber-300"
                            }`}
                          >
                            {reg.paymentStatus}
                          </span>
                          {reg.checkInStatus && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-700">
                              CHECKED IN
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 truncate">
                          {reg.affiliation} · {reg.email}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={loading}
                        onClick={() =>
                          handleProcessCheckIn(reg.registrationCode)
                        }
                        className="shrink-0 h-7 px-3 rounded-lg bg-[#115EFF] hover:bg-[#0B4EDB] text-white text-xs font-bold cursor-pointer transition-colors disabled:opacity-50"
                      >
                        Check In
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* High-Contrast Pass Feedback Banner */}
            {feedback && (
              <div
                role="status"
                className={`p-5 rounded-xl border-2 transition-all ${
                  feedback.type === "SUCCESS"
                    ? "bg-emerald-50 border-emerald-400 text-emerald-950"
                    : feedback.type === "ALREADY"
                      ? "bg-amber-50 border-amber-400 text-amber-950"
                      : "bg-red-50 border-red-400 text-red-950"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${
                      feedback.type === "SUCCESS"
                        ? "bg-emerald-600 text-white"
                        : feedback.type === "ALREADY"
                          ? "bg-amber-500 text-white"
                          : "bg-red-600 text-white"
                    }`}
                  >
                    {feedback.type === "SUCCESS" ? (
                      <Check className="size-6 stroke-[3]" />
                    ) : (
                      <AlertCircle className="size-6 stroke-[2.5]" />
                    )}
                  </div>

                  <div className="space-y-1 grow min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-extrabold tracking-tight">
                        {feedback.type === "SUCCESS"
                          ? "CHECKED IN"
                          : feedback.type === "ALREADY"
                            ? "ALREADY CHECKED IN"
                            : "CHECK-IN ERROR"}
                      </h3>

                      {feedback.delegate && (
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold ${
                            feedback.delegate.paymentStatus === "PAID"
                              ? "bg-emerald-600 text-white"
                              : "bg-red-600 text-white"
                          }`}
                        >
                          {feedback.delegate.paymentStatus === "PAID"
                            ? "PAID"
                            : `UNPAID · ${
                                feedback.delegate.currency === "VND"
                                  ? formatVND(feedback.delegate.feeAmount)
                                  : formatUSD(feedback.delegate.feeAmount)
                              }`}
                        </span>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm font-semibold">
                      {feedback.message}
                    </p>

                    {feedback.delegate && (
                      <div className="mt-3 pt-3 border-t border-current/15 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div>
                          <span className="opacity-70 font-medium block text-[11px]">
                            Delegate
                          </span>
                          <strong className="text-sm font-extrabold block">
                            {feedback.delegate.fullName}
                          </strong>
                        </div>

                        <div>
                          <span className="opacity-70 font-medium block text-[11px]">
                            Badge Code
                          </span>
                          <strong className="font-mono text-sm font-extrabold">
                            {feedback.delegate.registrationCode}
                          </strong>
                        </div>

                        <div>
                          <span className="opacity-70 font-medium block text-[11px]">
                            Affiliation
                          </span>
                          <strong className="font-bold">
                            {feedback.delegate.affiliation} ·{" "}
                            {feedback.delegate.country}
                          </strong>
                        </div>

                        <div>
                          <span className="opacity-70 font-medium block text-[11px]">
                            Pass Category
                          </span>
                          <strong className="font-bold">
                            {CATEGORY_LABELS[
                              feedback.delegate.participantType
                            ] || feedback.delegate.participantType}
                          </strong>
                        </div>

                        {(feedback.delegate.paperId ||
                          (feedback.delegate.dietaryRequirement &&
                            feedback.delegate.dietaryRequirement !==
                              "None")) && (
                          <div className="sm:col-span-2 flex flex-wrap items-center gap-2 pt-1">
                            {feedback.delegate.paperId && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/80 text-slate-900 font-mono font-bold text-[11px] border border-current/20">
                                <FileText className="size-3 text-[#115EFF]" />
                                Paper #{feedback.delegate.paperId}
                              </span>
                            )}
                            {feedback.delegate.dietaryRequirement &&
                              feedback.delegate.dietaryRequirement !==
                                "None" && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded bg-white/80 text-slate-900 font-bold text-[11px] border border-current/20">
                                  Dietary:{" "}
                                  {feedback.delegate.dietaryRequirement}
                                </span>
                              )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Session Check-Ins Feed */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h2 className="text-sm font-bold text-slate-900">
              Recent Check-Ins
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#115EFF]/10 text-[#115EFF] tabular-nums">
              {recentCheckIns.length}
            </span>
          </div>

          {recentCheckIns.length === 0 ? (
            <div className="py-10 text-center text-xs font-medium text-slate-400">
              Scanned badges appear here immediately.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
              {recentCheckIns.map((item) => {
                const isPaid = item.paymentStatus === "PAID";
                return (
                  <div
                    key={item.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="size-8 rounded-lg bg-[#115EFF]/10 text-[#115EFF] flex items-center justify-center font-bold shrink-0">
                        {(item.fullName || "?").charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">
                          {item.fullName}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {CATEGORY_LABELS[item.participantType] ||
                            item.participantType}{" "}
                          · {item.affiliation}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 space-y-0.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                            isPaid
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 text-amber-800 border border-amber-300"
                          }`}
                        >
                          {item.paymentStatus}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-slate-900">
                          {item.registrationCode}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 block tabular-nums">
                        {item.checkedInAt
                          ? new Date(item.checkedInAt).toLocaleTimeString(
                              "en-US",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                                second: "2-digit",
                              }
                            )
                          : "Just now"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
