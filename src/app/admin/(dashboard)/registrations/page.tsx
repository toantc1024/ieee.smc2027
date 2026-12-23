"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Download,
  Search,
  X,
  RotateCcw,
  CreditCard,
  Plane,
  ShieldCheck,
  Code2,
  Trash2,
  ExternalLink,
  QrCode,
  CheckCircle2,
  Clock,
  Users,
  Check,
  Copy,
  FileText,
  Loader2,
  Power,
} from "lucide-react";
import { broadcastCmsUpdate } from "@/lib/cms-live-sync";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusAlertBanner } from "@/components/shared/StatusAlertBanner";
import { JsonCodeEditorModal } from "@/components/shared/JsonCodeEditorModal";
import { formatVND, formatUSD } from "@/lib/conference-registration";
import type { UnstructuredRegistrationFormData } from "@/types";

type StatusTab = "ALL" | "PAID" | "PENDING" | "CHECKED_IN" | "VISA_QUEUE";
type CategoryFilter = "ALL" | "AUTHOR" | "IEEE_MEMBER" | "STUDENT" | "REGULAR";

interface RegistrationRecord {
  id: string;
  registrationCode: string;
  fullName: string;
  email: string;
  phone?: string | null;
  affiliation: string;
  country: string;
  participantType: string;
  paperId?: string | null;
  paperTitle?: string | null;
  passportNumber?: string | null;
  needsVisaSupport?: boolean;
  dietaryRequirement?: string | null;
  avatarUrl?: string | null;
  formData?: UnstructuredRegistrationFormData | null;
  feeAmount: number;
  currency: string;
  paymentStatus: string;
  paymentMethod?: string | null;
  transactionRef?: string | null;
  checkInStatus?: boolean;
  checkedInAt?: string | null;
}

const CATEGORY_LABELS: Record<string, string> = {
  AUTHOR: "Author",
  IEEE_MEMBER: "IEEE Member",
  STUDENT: "Student",
  REGULAR: "Regular",
};

function getFormData(reg: RegistrationRecord): UnstructuredRegistrationFormData {
  return reg?.formData && typeof reg.formData === "object" ? reg.formData : {};
}

function getVisaStatus(reg: RegistrationRecord): string {
  const form = getFormData(reg);
  return (
    form.visaApprovalStatus ||
    (reg.needsVisaSupport ? "PENDING_APPROVAL" : "NOT_REQUESTED")
  );
}

export default function AdminRegistrationsPage() {
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusTab>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("ALL");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [busyActionKey, setBusyActionKey] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  // Inspect / Edit JSON Modal
  const [inspectReg, setInspectReg] = useState<RegistrationRecord | null>(null);
  const [savingJson, setSavingJson] = useState(false);

  // Public Online Payment master toggle
  const [paymentEnabled, setPaymentEnabled] = useState<boolean>(true);
  const [togglingPayment, setTogglingPayment] = useState<boolean>(false);

  const loadRegistrations = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/registration");
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load registrations");
      }
      setRegistrations(json.data.registrations || []);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to load registrations"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        const [res, payRes] = await Promise.all([
          fetch("/api/registration"),
          fetch("/api/payment/settings", { cache: "no-store" }).catch(() => null),
        ]);
        if (payRes && payRes.ok) {
          const payJson = await payRes.json().catch(() => null);
          if (mounted && typeof payJson?.data?.paymentEnabled === "boolean") {
            setPaymentEnabled(payJson.data.paymentEnabled);
          }
        }
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load registrations");
        }
        if (mounted) {
          setRegistrations(json.data.registrations || []);
        }
      } catch (err: unknown) {
        if (mounted) {
          setErrorMsg(
            err instanceof Error ? err.message : "Failed to load registrations"
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };
    void init();
    return () => {
      mounted = false;
    };
  }, []);

  const counts = useMemo(() => {
    let paid = 0;
    let pending = 0;
    let checkedIn = 0;
    let visaQueue = 0;

    for (const r of registrations) {
      if (r.paymentStatus === "PAID") paid += 1;
      if (r.paymentStatus === "PENDING") pending += 1;
      if (r.checkInStatus) checkedIn += 1;
      if (getVisaStatus(r) === "PENDING_APPROVAL") visaQueue += 1;
    }

    return {
      ALL: registrations.length,
      PAID: paid,
      PENDING: pending,
      CHECKED_IN: checkedIn,
      VISA_QUEUE: visaQueue,
    };
  }, [registrations]);

  const filteredRegistrations = useMemo(() => {
    const q = search.trim().toLowerCase();

    return registrations.filter((reg) => {
      const form = getFormData(reg);
      const visaStatus = getVisaStatus(reg);

      if (statusFilter === "PAID" && reg.paymentStatus !== "PAID") return false;
      if (statusFilter === "PENDING" && reg.paymentStatus !== "PENDING") {
        return false;
      }
      if (statusFilter === "CHECKED_IN" && !reg.checkInStatus) return false;
      if (statusFilter === "VISA_QUEUE" && visaStatus !== "PENDING_APPROVAL") {
        return false;
      }

      if (
        categoryFilter !== "ALL" &&
        reg.participantType !== categoryFilter
      ) {
        return false;
      }

      if (q) {
        const paperId = String(reg.paperId || form.paperId || "").toLowerCase();
        const txRef = String(reg.transactionRef || "").toLowerCase();
        const passport = String(
          reg.passportNumber || form.passportNumber || ""
        ).toLowerCase();

        const matched =
          String(reg.registrationCode || "").toLowerCase().includes(q) ||
          String(reg.fullName || "").toLowerCase().includes(q) ||
          String(reg.email || "").toLowerCase().includes(q) ||
          String(reg.affiliation || "").toLowerCase().includes(q) ||
          String(reg.country || "").toLowerCase().includes(q) ||
          paperId.includes(q) ||
          txRef.includes(q) ||
          passport.includes(q);

        if (!matched) return false;
      }

      return true;
    });
  }, [registrations, statusFilter, categoryFilter, search]);

  const handleToggleOnlinePayment = async () => {
    if (togglingPayment) return;
    const nextEnabled = !paymentEnabled;
    setTogglingPayment(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/payment/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentEnabled: nextEnabled }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Failed to update payment status");
      }
      setPaymentEnabled(Boolean(json.data?.paymentEnabled));
      broadcastCmsUpdate("page", { id: "registration", slug: "registration" });
      setSuccessMsg(
        nextEnabled
          ? "Online fee payment & checkout is now OPEN on /registration and /portal."
          : "Online fee payment & checkout is now TURNED OFF on /registration and /portal."
      );
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to toggle online payment"
      );
    } finally {
      setTogglingPayment(false);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => null);
    setCopiedCode(code);
    setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 1500);
  };

  const handleConfirmPayoo = async (reg: RegistrationRecord) => {
    setErrorMsg("");
    setSuccessMsg("");
    setBusyActionKey(`payoo-${reg.id}`);
    try {
      const res = await fetch("/api/payment/payoo/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationCode: reg.registrationCode,
          method: reg.paymentMethod || "PAYOO_VIETQR",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Payoo confirmation failed");
      }
      setSuccessMsg(
        `Confirmed Payoo payment for ${reg.registrationCode} and sent receipt email.`
      );
      await loadRegistrations();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Payoo update failed");
    } finally {
      setBusyActionKey(null);
    }
  };

  const handleApproveVisa = async (reg: RegistrationRecord) => {
    setErrorMsg("");
    setSuccessMsg("");
    setBusyActionKey(`visa-${reg.id}`);
    try {
      const currentForm: UnstructuredRegistrationFormData = getFormData(reg);

      const res = await fetch(`/api/registration/${reg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          needsVisaSupport: true,
          formData: {
            ...currentForm,
            needsVisaSupport: true,
            visaApprovalStatus: "APPROVED",
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to approve Visa Support Letter");
      }
      setSuccessMsg(
        `Approved Visa Support Letter for ${reg.registrationCode} and dispatched milestone email.`
      );
      await loadRegistrations();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Visa approval failed");
    } finally {
      setBusyActionKey(null);
    }
  };

  const handleVerifyProof = async (reg: RegistrationRecord) => {
    setErrorMsg("");
    setSuccessMsg("");
    setBusyActionKey(`proof-${reg.id}`);
    try {
      const currentForm: UnstructuredRegistrationFormData = getFormData(reg);

      const res = await fetch(`/api/registration/${reg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formData: {
            ...currentForm,
            proofVerified: !currentForm.proofVerified,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to toggle proof verification");
      }
      setSuccessMsg(`Updated proof verification for ${reg.registrationCode}`);
      await loadRegistrations();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Proof update failed");
    } finally {
      setBusyActionKey(null);
    }
  };

  const handleSaveJsonModal = async (parsed: Record<string, unknown>) => {
    if (!inspectReg) return;

    setSavingJson(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch(`/api/registration/${inspectReg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formData: parsed,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save formData JSON");
      }

      setSuccessMsg(
        `Saved unstructured JSON formData for ${inspectReg.registrationCode}`
      );
      setInspectReg(null);
      await loadRegistrations();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSavingJson(false);
    }
  };

  const handleDelete = async (reg: RegistrationRecord) => {
    if (!window.confirm(`Delete registration ${reg.registrationCode}?`)) return;
    setBusyActionKey(`del-${reg.id}`);
    try {
      const res = await fetch(`/api/registration/${reg.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await loadRegistrations();
      } else {
        setErrorMsg("Failed to delete registration");
      }
    } catch {
      setErrorMsg("Failed to delete registration");
    } finally {
      setBusyActionKey(null);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "Code",
      "FullName",
      "Email",
      "Affiliation",
      "Country",
      "Category",
      "PaperID",
      "Fee",
      "Currency",
      "PaymentStatus",
      "TransactionRef",
      "VisaStatus",
      "Dietary",
      "InvoiceCompany",
      "InvoiceTaxCode",
    ];
    const rows = filteredRegistrations.map((r) => {
      const f: UnstructuredRegistrationFormData = getFormData(r);
      return [
        r.registrationCode,
        `"${(r.fullName || "").replace(/"/g, '""')}"`,
        r.email,
        `"${(r.affiliation || "").replace(/"/g, '""')}"`,
        r.country,
        r.participantType,
        r.paperId || f.paperId || "",
        r.feeAmount,
        r.currency,
        r.paymentStatus,
        r.transactionRef || "",
        f.visaApprovalStatus || "NOT_REQUESTED",
        f.dietaryRequirement || r.dietaryRequirement || "",
        `"${(f.invoiceCompanyName || "").replace(/"/g, '""')}"`,
        f.invoiceTaxCode || "",
      ].join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ieee-smc-2027-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const statusTabs: { id: StatusTab; label: string; count: number }[] = [
    { id: "ALL", label: "All", count: counts.ALL },
    { id: "PAID", label: "Paid", count: counts.PAID },
    { id: "PENDING", label: "Pending", count: counts.PENDING },
    { id: "CHECKED_IN", label: "Checked In", count: counts.CHECKED_IN },
    { id: "VISA_QUEUE", label: "Visa Queue", count: counts.VISA_QUEUE },
  ];

  const hasActiveFilters =
    statusFilter !== "ALL" || categoryFilter !== "ALL" || Boolean(search.trim());

  return (
    <div className="space-y-4">
      {/* ── Secretariat Header & Primary Actions ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Delegate Registrations & Payments
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleOnlinePayment}
            disabled={togglingPayment}
            title={
              paymentEnabled
                ? "Click to turn OFF public online fee payment"
                : "Click to turn ON public online fee payment"
            }
            className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 ${
              paymentEnabled
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700"
                : "border-amber-300 bg-amber-50 text-amber-900 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-800"
            }`}
          >
            {togglingPayment ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Power className="size-3.5" />
            )}
            <span>
              {paymentEnabled
                ? "Online Payment: ON"
                : "Online Payment: OFF"}
            </span>
          </button>

          <Link
            href="/admin/checkin"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
          >
            <QrCode className="size-3.5 text-[#115EFF]" />
            <span>QR Check-In Desk</span>
          </Link>

          <button
            type="button"
            onClick={loadRegistrations}
            disabled={loading}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            <RotateCcw
              className={`size-3.5 text-[#115EFF] ${loading ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#115EFF] hover:bg-[#0B4EDB] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <Download className="size-3.5" />
            <span>Export Financial CSV</span>
          </button>
        </div>
      </div>

      {/* ── Compact Operational KPI Strip ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setStatusFilter("ALL")}
          className={`text-left rounded-xl border p-3.5 bg-white transition-all cursor-pointer ${
            statusFilter === "ALL"
              ? "border-[#115EFF] ring-1 ring-[#115EFF]/20"
              : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Registered</span>
            <Users className="size-4 text-[#115EFF]" />
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
            {counts.ALL}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("PAID")}
          className={`text-left rounded-xl border p-3.5 bg-white transition-all cursor-pointer ${
            statusFilter === "PAID"
              ? "border-[#115EFF] ring-1 ring-[#115EFF]/20"
              : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Paid</span>
            <CheckCircle2 className="size-4 text-emerald-600" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-700 tabular-nums">
              {counts.PAID}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("PENDING")}
          className={`text-left rounded-xl border p-3.5 bg-white transition-all cursor-pointer ${
            statusFilter === "PENDING"
              ? "border-[#115EFF] ring-1 ring-[#115EFF]/20"
              : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Pending Payment</span>
            <Clock className="size-4 text-amber-600" />
          </div>
          <div className="mt-1.5 text-2xl font-bold text-amber-700 tabular-nums">
            {counts.PENDING}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("CHECKED_IN")}
          className={`text-left rounded-xl border p-3.5 bg-white transition-all cursor-pointer ${
            statusFilter === "CHECKED_IN"
              ? "border-[#115EFF] ring-1 ring-[#115EFF]/20"
              : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Checked In</span>
            <QrCode className="size-4 text-[#115EFF]" />
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {counts.CHECKED_IN}
            </span>
            {counts.VISA_QUEUE > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                <Plane className="size-3" />
                {counts.VISA_QUEUE} Visa
              </span>
            )}
          </div>
        </button>
      </div>

      <StatusAlertBanner
        variant="error"
        message={errorMsg}
        onDismiss={() => setErrorMsg("")}
      />
      <StatusAlertBanner
        variant="success"
        message={successMsg}
        onDismiss={() => setSuccessMsg("")}
      />

      {/* ── Main Secretariat Table Card ── */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        {/* Filter Tabs & Search Bar */}
        <div className="p-4 border-b border-slate-200/80 bg-slate-50/40 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {statusTabs.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-[#115EFF] text-white shadow-2xs"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[11px] font-bold tabular-nums leading-none ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as CategoryFilter)
              }
              aria-label="Filter by delegate category"
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#115EFF]"
            >
              <option value="ALL">All Categories</option>
              <option value="AUTHOR">Author</option>
              <option value="IEEE_MEMBER">IEEE Member</option>
              <option value="STUDENT">Student</option>
              <option value="REGULAR">Regular</option>
            </select>

            <div className="relative w-full sm:w-72">
              <Search className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search code, name, email, Paper ID..."
                className="h-8 pl-8 pr-8 text-xs bg-white border-slate-200 rounded-lg focus:border-[#115EFF] focus:ring-1 focus:ring-[#115EFF]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 size-5 rounded-full inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                  title="Clear search"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("ALL");
                  setCategoryFilter("ALL");
                  setSearch("");
                }}
                className="h-8 px-2.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Table Content */}
        {loading ? (
          <div className="p-4 space-y-2.5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={`skeleton-reg-${idx}`}
                className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/50"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-8 rounded-full" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-3.5 w-40 rounded" />
                    <Skeleton className="h-3 w-52 rounded" />
                  </div>
                </div>
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-5 w-20 rounded" />
                <Skeleton className="h-5 w-28 rounded-full" />
                <div className="flex items-center gap-1.5">
                  <Skeleton className="h-7 w-20 rounded-lg" />
                  <Skeleton className="h-7 w-16 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredRegistrations.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700">
              No matching delegate records
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("ALL");
                  setCategoryFilter("ALL");
                  setSearch("");
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#115EFF] text-white text-xs font-semibold cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-4">Delegate</th>
                  <th className="py-2.5 px-3">Category & Paper</th>
                  <th className="py-2.5 px-3">Fee & Payment</th>
                  <th className="py-2.5 px-3">Status & Documents</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRegistrations.map((reg) => {
                  const form = getFormData(reg);
                  const visaStatus = getVisaStatus(reg);
                  const paperId = reg.paperId || form.paperId;
                  const dietary =
                    form.dietaryRequirement || reg.dietaryRequirement;
                  const hasDietary =
                    dietary &&
                    String(dietary).trim().toLowerCase() !== "none";
                  const isPaid = reg.paymentStatus === "PAID";

                  return (
                    <tr
                      key={reg.id}
                      className="hover:bg-blue-50/30 transition-colors align-middle"
                    >
                      {/* Delegate Identity */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5 min-w-[220px]">
                          {reg.avatarUrl && !failedAvatars[reg.id] ? (
                            <Image
                              src={reg.avatarUrl}
                              alt={reg.fullName}
                              width={32}
                              height={32}
                              unoptimized
                              onError={() =>
                                setFailedAvatars((prev) => ({
                                  ...prev,
                                  [reg.id]: true,
                                }))
                              }
                              className="size-8 rounded-full object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="size-8 rounded-full bg-[#115EFF]/10 text-[#115EFF] font-bold flex items-center justify-center text-xs shrink-0 border border-[#115EFF]/20">
                              {(reg.fullName || "?").charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-slate-900 text-[13px] leading-tight">
                                {reg.fullName}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyCode(reg.registrationCode)
                                }
                                title="Copy registration code"
                                className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#115EFF] bg-[#115EFF]/8 hover:bg-[#115EFF]/15 border border-[#115EFF]/20 px-1.5 py-0.5 rounded transition-colors cursor-pointer"
                              >
                                <span>{reg.registrationCode}</span>
                                {copiedCode === reg.registrationCode ? (
                                  <Check className="size-2.5 text-emerald-600" />
                                ) : (
                                  <Copy className="size-2.5 opacity-60" />
                                )}
                              </button>
                            </div>
                            <div className="text-slate-500 text-[11px] truncate max-w-[280px] mt-0.5">
                              {reg.email} · {reg.affiliation} · {reg.country}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category & Paper */}
                      <td className="py-3 px-3">
                        <div className="flex flex-col items-start gap-1 min-w-[125px]">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-800 border border-slate-200/80">
                            {CATEGORY_LABELS[reg.participantType] ||
                              reg.participantType}
                          </span>
                          {paperId && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 font-mono">
                              <FileText className="size-3 text-[#115EFF]" />
                              #{paperId}
                            </span>
                          )}
                          {hasDietary && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 leading-none">
                              Dietary: {dietary}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Fee & Payment */}
                      <td className="py-3 px-3">
                        <div className="min-w-[130px]">
                          <div className="font-bold text-slate-900 text-[13px] tabular-nums">
                            {reg.currency === "VND"
                              ? formatVND(reg.feeAmount)
                              : formatUSD(reg.feeAmount)}
                          </div>
                          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide border ${
                                isPaid
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                  : reg.paymentStatus === "FAILED"
                                    ? "bg-red-50 text-red-800 border-red-300"
                                    : "bg-amber-50 text-amber-900 border-amber-300"
                              }`}
                            >
                              <span
                                className={`size-1.5 rounded-full ${
                                  isPaid
                                    ? "bg-emerald-600"
                                    : reg.paymentStatus === "FAILED"
                                      ? "bg-red-600"
                                      : "bg-amber-500"
                                }`}
                              />
                              {reg.paymentStatus}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-400">
                              {reg.paymentMethod || "PAYOO"}
                            </span>
                          </div>
                          {reg.transactionRef && (
                            <div className="text-[10px] font-mono text-slate-500 mt-0.5 truncate max-w-[150px]">
                              Ref: {reg.transactionRef}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Verification, Visa & Check-In Status */}
                      <td className="py-3 px-3">
                        <div className="space-y-1 min-w-[155px]">
                          <div className="flex flex-wrap items-center gap-1">
                            {reg.checkInStatus ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#115EFF]/10 text-[#115EFF] border border-[#115EFF]/30">
                                <Check className="size-2.5 stroke-[3]" />
                                CHECKED IN
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                                Not Checked In
                              </span>
                            )}

                            {form.proofVerified && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                                Proof OK
                              </span>
                            )}

                            {visaStatus === "APPROVED" && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                                Visa Approved
                              </span>
                            )}

                            {visaStatus === "PENDING_APPROVAL" && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-300">
                                Visa Pending
                              </span>
                            )}
                          </div>

                          {(form.proofDocumentUrl || form.passportScanUrl) && (
                            <div className="flex items-center gap-2.5 pt-0.5">
                              {form.proofDocumentUrl && (
                                <a
                                  href={form.proofDocumentUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[#115EFF] text-[11px] font-semibold hover:underline inline-flex items-center gap-0.5"
                                >
                                  Proof
                                  <ExternalLink className="size-2.5" />
                                </a>
                              )}
                              {form.passportScanUrl && (
                                <a
                                  href={form.passportScanUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[#115EFF] text-[11px] font-semibold hover:underline inline-flex items-center gap-0.5"
                                >
                                  Passport
                                  <ExternalLink className="size-2.5" />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Compact Secretariat Workflow Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5 flex-wrap">
                          {!isPaid && (
                            <button
                              type="button"
                              disabled={busyActionKey === `payoo-${reg.id}`}
                              onClick={() => handleConfirmPayoo(reg)}
                              className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg bg-[#115EFF] hover:bg-[#0B4EDB] text-white text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                            >
                              {busyActionKey === `payoo-${reg.id}` ? (
                                <Loader2 className="size-3 animate-spin" />
                              ) : (
                                <CreditCard className="size-3" />
                              )}
                              <span>Confirm Payoo</span>
                            </button>
                          )}

                          {visaStatus !== "APPROVED" && (
                            <button
                              type="button"
                              disabled={busyActionKey === `visa-${reg.id}`}
                              onClick={() => handleApproveVisa(reg)}
                              className={`inline-flex items-center gap-1 h-7 px-2.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                                visaStatus === "PENDING_APPROVAL"
                                  ? "border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900"
                                  : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                              }`}
                            >
                              {busyActionKey === `visa-${reg.id}` ? (
                                <Loader2 className="size-3 animate-spin" />
                              ) : (
                                <Plane className="size-3" />
                              )}
                              <span>Approve Visa</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={busyActionKey === `proof-${reg.id}`}
                            onClick={() => handleVerifyProof(reg)}
                            className={`inline-flex items-center gap-1 h-7 px-2.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                              form.proofVerified
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            {busyActionKey === `proof-${reg.id}` ? (
                              <Loader2 className="size-3 animate-spin" />
                            ) : (
                              <ShieldCheck className="size-3" />
                            )}
                            <span>
                              {form.proofVerified ? "Unverify" : "Verify Proof"}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setInspectReg(reg)}
                            title="Inspect JSON formData"
                            className="inline-flex items-center gap-1 h-7 px-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Code2 className="size-3" />
                            <span>JSON</span>
                          </button>

                          <button
                            type="button"
                            disabled={busyActionKey === `del-${reg.id}`}
                            onClick={() => handleDelete(reg)}
                            className="size-7 inline-flex items-center justify-center text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
                            title="Delete registration"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {inspectReg && (
        <JsonCodeEditorModal
          open={Boolean(inspectReg)}
          title={`Registration JSON — ${inspectReg.registrationCode}`}
          subtitle={`${inspectReg.fullName} · ${inspectReg.email}`}
          initialJson={getFormData(inspectReg)}
          onSave={handleSaveJsonModal}
          onClose={() => setInspectReg(null)}
          saving={savingJson}
        />
      )}
    </div>
  );
}
