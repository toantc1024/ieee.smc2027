"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import {
  User,
  QrCode,
  ChevronRight,
  Loader2,
  Search,
  Printer,
  FileText,
  Plane,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Save,
  Copy,
  Check,
  LogOut,
  Shield,
  Receipt,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageUploadField } from "@/components/media/ImageUploadField";
import {
  REGISTRATION_FEES,
  CONFERENCE_BANK_INFO,
  formatVND,
  formatUSD,
  getVietQrUrl,
  getTransferSyntax,
} from "@/lib/conference-registration";
import type { UnstructuredRegistrationFormData } from "@/types";
import {
  installSessionFetchInterceptor,
  broadcastAuthLogout,
} from "@/lib/session-guard";

interface BasicIdentityState {
  fullName: string;
  phone: string;
  affiliation: string;
  country: string;
  avatarUrl: string;
}

type PortalTab = "OVERVIEW" | "PROFILE" | "VISA" | "BILLING";
type ConferenceTrack = "SUBMITTER" | "SPEAKER" | "ATTENDEE";

const TRACK_OPTIONS: { id: ConferenceTrack; label: string }[] = [
  { id: "SUBMITTER", label: "Author" },
  { id: "SPEAKER", label: "Speaker" },
  { id: "ATTENDEE", label: "Delegate" },
];

function formatVisaLabel(status: string): {
  label: string;
  tone: "emerald" | "amber" | "rose" | "slate";
} {
  if (status === "APPROVED") {
    return { label: "Approved", tone: "emerald" };
  }
  if (status === "PENDING_APPROVAL") {
    return { label: "In Review", tone: "amber" };
  }
  if (status === "REJECTED") {
    return { label: "Action Needed", tone: "rose" };
  }
  return { label: "Not Requested", tone: "slate" };
}

function PortalContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";

  const [searchCode, setSearchCode] = useState(initialCode);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [simulatingPayoo, setSimulatingPayoo] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [regData, setRegData] = useState<any>(null);
  const [userRegistrations, setUserRegistrations] = useState<any[]>([]);
  const [sessionUser, setSessionUser] = useState<any>(null);
  const [qrBadgeDataUrl, setQrBadgeDataUrl] = useState<string>("");
  const [activeTab, setActiveTab] = useState<PortalTab>("OVERVIEW");
  const [paymentEnabled, setPaymentEnabled] = useState<boolean>(true);

  const [customKey, setCustomKey] = useState("");
  const [customVal, setCustomVal] = useState("");

  const [editBasic, setEditBasic] = useState<BasicIdentityState>({
    fullName: "",
    phone: "",
    affiliation: "",
    country: "",
    avatarUrl: "",
  });

  const [editJson, setEditJson] = useState<UnstructuredRegistrationFormData>({
    conferenceRole: "SUBMITTER",
    dietaryRequirement: "Normal",
    needsVisaSupport: false,
    customFields: {},
  });

  const hydrateStateFromRegistration = async (reg: any) => {
    if (!reg) return;
    setRegData(reg);
    const form: UnstructuredRegistrationFormData =
      reg.formData && typeof reg.formData === "object" ? reg.formData : {};

    setEditBasic({
      fullName: reg.fullName || "",
      phone: reg.phone || "",
      affiliation: reg.affiliation || "",
      country: reg.country || "",
      avatarUrl: reg.avatarUrl || "",
    });

    setEditJson((prev) => ({
      ...prev,
      ...form,
      conferenceRole:
        (form.conferenceRole as string) ||
        (prev.conferenceRole as string) ||
        "SUBMITTER",
      paperId: reg.paperId || form.paperId || "",
      paperTitle: reg.paperTitle || form.paperTitle || "",
      passportNumber: reg.passportNumber || form.passportNumber || "",
      needsVisaSupport: Boolean(reg.needsVisaSupport ?? form.needsVisaSupport),
      dietaryRequirement:
        reg.dietaryRequirement || form.dietaryRequirement || "Normal",
      travelNotes: reg.travelNotes || form.travelNotes || "",
      customFields: form.customFields || {},
    }));

    try {
      const qrSvg = await QRCode.toDataURL(
        JSON.stringify({
          code: reg.registrationCode,
          name: reg.fullName,
          type: reg.participantType,
        }),
        {
          margin: 1,
          width: 280,
          color: { dark: "#03406B", light: "#FFFFFF" },
        }
      );
      setQrBadgeDataUrl(qrSvg);
    } catch {
      setQrBadgeDataUrl("");
    }
  };

  const fetchByCode = async (codeToFetch: string) => {
    const clean = codeToFetch.trim();
    if (!clean) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(
        `/api/registration?code=${encodeURIComponent(clean)}`
      );
      const json = await res.json();
      const payload = json?.data ?? json;
      if (!res.ok || !json?.success || !payload?.registration) {
        throw new Error(
          json?.error || "No registration found for this code."
        );
      }
      setSearchCode(payload.registration.registrationCode);
      await hydrateStateFromRegistration(payload.registration);
      setActiveTab("OVERVIEW");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unable to look up registration."
      );
      setRegData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!sessionUser) return;
    const uninstall = installSessionFetchInterceptor({
      requireAdmin: false,
      redirectPath: "/login",
    });
    return uninstall;
  }, [sessionUser]);

  useEffect(() => {
    let active = true;

    const loadInitialState = async () => {
      setLoading(true);
      try {
        const [meRes, payRes] = await Promise.all([
          fetch("/api/auth/me", { cache: "no-store" }),
          fetch("/api/payment/settings", { cache: "no-store" }).catch(() => null),
        ]);
        if (payRes && payRes.ok) {
          const payJson = await payRes.json().catch(() => null);
          if (active && typeof payJson?.data?.paymentEnabled === "boolean") {
            setPaymentEnabled(payJson.data.paymentEnabled);
          }
        }
        const meJson = meRes.ok ? await meRes.json() : null;
        const meUser = meJson?.user ?? meJson?.data?.user ?? null;
        const profileRes = meUser
          ? await fetch("/api/profile", { cache: "no-store" })
          : null;
        if (profileRes && profileRes.ok) {
          const json = await profileRes.json();
          const payload = json?.data ?? json;
          if (active && json?.success && payload?.user) {
            const u = payload.user;
            setSessionUser(u);
            const p = (
              u.profileData && typeof u.profileData === "object"
                ? u.profileData
                : {}
            ) as Record<string, any>;

            setEditBasic({
              fullName: u.name || "",
              phone: String(p.phone || ""),
              affiliation: String(p.affiliation || ""),
              country: String(p.country || ""),
              avatarUrl: u.avatar || "",
            });

            setEditJson((prev) => ({
              ...prev,
              conferenceRole: p.conferenceRole || "SUBMITTER",
              paperId: p.paperId || "",
              paperTitle: p.paperTitle || "",
              bio: p.bio || "",
              ...p,
            }));

            const regs = Array.isArray(payload.registrations)
              ? payload.registrations
              : [];
            setUserRegistrations(regs);

            if (!initialCode && regs.length > 0) {
              setSearchCode(regs[0].registrationCode);
              await hydrateStateFromRegistration(regs[0]);
            } else if (!initialCode && regs.length === 0) {
              setActiveTab("PROFILE");
            }
          }
        }

        if (initialCode && active) {
          await fetchByCode(initialCode);
        }
      } catch {
        // Silent fallback to guest lookup view
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadInitialState();
    return () => {
      active = false;
    };
  }, [initialCode]);

  const handleSaveProfileAndJson = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      if (sessionUser) {
        const profRes = await fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: editBasic.fullName,
            avatar: editBasic.avatarUrl || null,
            profileData: {
              phone: editBasic.phone,
              affiliation: editBasic.affiliation,
              country: editBasic.country,
              ...editJson,
            },
          }),
        });

        const profJson = await profRes.json();
        const profPayload = profJson?.data ?? profJson;
        if (!profRes.ok || !profJson?.success) {
          throw new Error(profJson?.error || "Failed to update profile.");
        }
        if (profPayload?.user) {
          setSessionUser(profPayload.user);
        }
      }

      if (regData?.id) {
        const regRes = await fetch(`/api/registration/${regData.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            registrationCode: regData.registrationCode,
            fullName: editBasic.fullName,
            phone: editBasic.phone,
            affiliation: editBasic.affiliation,
            country: editBasic.country,
            avatarUrl: editBasic.avatarUrl || null,
            dietaryRequirement: editJson.dietaryRequirement,
            travelNotes: editJson.travelNotes,
            needsVisaSupport: editJson.needsVisaSupport,
            passportNumber: editJson.passportNumber,
            paperId: editJson.paperId,
            paperTitle: editJson.paperTitle,
            formData: editJson,
          }),
        });

        const regJson = await regRes.json();
        const regPayload = regJson?.data ?? regJson;
        if (!regRes.ok || !regJson?.success) {
          throw new Error(regJson?.error || "Failed to update registration.");
        }
        if (regPayload?.registration) {
          await hydrateStateFromRegistration(regPayload.registration);
        }
      }

      setSuccessMsg("Delegate profile and pass details saved.");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save changes."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSimulatePayoo = async () => {
    if (!regData) return;
    setSimulatingPayoo(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/payment/payoo/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationCode: regData.registrationCode,
          method: regData.paymentMethod || "PAYOO_VIETQR",
        }),
      });
      const json = await res.json();
      const payload = json?.data ?? json;
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Payment verification failed.");
      }
      if (payload?.registration) {
        await hydrateStateFromRegistration(payload.registration);
      }
      setSuccessMsg(
        `Payment verified with reference ${payload?.transactionRef || "PAYOO"}. Official receipt unlocked.`
      );
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Payment simulation failed."
      );
    } finally {
      setSimulatingPayoo(false);
    }
  };

  const handleGenerateDocument = async (
    documentType: "RECEIPT_INVOICE" | "VISA_SUPPORT_LETTER"
  ) => {
    if (!regData) return;
    setErrorMsg("");
    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationCode: regData.registrationCode,
          documentType,
        }),
      });
      const json = await res.json();
      const payload = json?.data ?? json;
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Document generation failed.");
      }
      if (payload?.document?.downloadUrl) {
        window.open(payload.document.downloadUrl, "_blank");
      }
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unable to generate document."
      );
    }
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      broadcastAuthLogout();
      setSessionUser(null);
      router.push("/login");
    } catch {
      router.push("/login");
    } finally {
      setSigningOut(false);
    }
  };

  const handleCopyCode = (code: string) => {
    if (!code || typeof navigator === "undefined") return;
    navigator.clipboard.writeText(code).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleAddCustomField = () => {
    const k = customKey.trim();
    if (!k) return;
    const currentFields = editJson.customFields || {};
    setEditJson({
      ...editJson,
      customFields: {
        ...currentFields,
        [k]: customVal.trim(),
      },
    });
    setCustomKey("");
    setCustomVal("");
  };

  const handleRemoveCustomField = (key: string) => {
    const next = { ...(editJson.customFields || {}) };
    delete next[key];
    setEditJson({ ...editJson, customFields: next });
  };

  const isPaid = regData?.paymentStatus === "PAID";
  const tierLabel = regData
    ? REGISTRATION_FEES[
        regData.participantType as keyof typeof REGISTRATION_FEES
      ]?.label || regData.participantType
    : "";

  const rawVisaStatus =
    (regData?.formData as UnstructuredRegistrationFormData)
      ?.visaApprovalStatus ||
    (regData?.needsVisaSupport || editJson.needsVisaSupport
      ? "PENDING_APPROVAL"
      : "NOT_REQUESTED");
  const visaMeta = formatVisaLabel(rawVisaStatus);

  const visibleTabs: { id: PortalTab; label: string }[] = regData
    ? [
        { id: "OVERVIEW", label: "Delegate Pass" },
        { id: "PROFILE", label: "Author & Paper" },
        { id: "VISA", label: "Visa & Travel" },
        { id: "BILLING", label: "Billing & Custom" },
      ]
    : [
        { id: "PROFILE", label: "Author & Paper" },
        { id: "VISA", label: "Visa & Travel" },
        { id: "BILLING", label: "Billing & Custom" },
      ];

  const customFieldEntries = Object.entries(editJson.customFields || {});

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#023051] pb-16">
      {/* Top Portal Header */}
      <header className="bg-white border-b border-[#C8D7E3]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#023051]">
              IEEE SMC 2027 · Delegate Hub
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#023051]">
              Pass & Registration Portal
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void fetchByCode(searchCode);
              }}
              className="flex items-center gap-2"
            >
              <div className="relative flex-1 sm:w-56">
                <Search className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  id="portal-pass-code"
                  name="registrationCode"
                  aria-label="Registration pass code"
                  type="text"
                  placeholder="SMC27-XXXXXX"
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value)}
                  className="pl-8 h-9 text-xs tabular-nums uppercase border-[#C8D7E3] bg-[#F8FAFC]/60 focus:bg-white focus:border-[#023051] focus:ring-[#023051]/15"
                />
              </div>
              <Button
                type="submit"
                size="sm"
                disabled={loading || !searchCode.trim()}
                className="h-9 px-3.5 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white font-semibold text-xs"
              >
                {loading ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <span>Find Pass</span>
                )}
              </Button>
            </form>

            <div className="flex items-center gap-2">
              {sessionUser?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-[#C8D7E3] bg-[#F8FAFC] text-[#03406B] hover:bg-[#E8EFF5] text-xs font-semibold transition-colors"
                >
                  <Shield className="size-3.5 text-[#023051]" />
                  <span>Admin Dashboard</span>
                </Link>
              )}

              {sessionUser ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={signingOut}
                  onClick={handleSignOut}
                  className="h-9 rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
                >
                  <LogOut className="size-3.5" />
                  <span>Sign Out</span>
                </Button>
              ) : regData ? (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors"
                >
                  <User className="size-3.5" />
                  <span>Sign In</span>
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-5">
        {errorMsg && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="size-4 shrink-0 text-rose-600" />
              <span className="font-medium">{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg("")}
              className="text-rose-500 hover:text-rose-800 cursor-pointer"
              aria-label="Dismiss alert"
            >
              <X className="size-4" />
            </button>
          </div>
        )}

        {successMsg && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
              <span className="font-medium">{successMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setSuccessMsg("")}
              className="text-emerald-600 hover:text-emerald-900 cursor-pointer"
              aria-label="Dismiss notice"
            >
              <X className="size-4" />
            </button>
          </div>
        )}

        {loading && !regData && !sessionUser && (
          <div className="rounded-2xl border border-[#C8D7E3] bg-white p-12 flex flex-col items-center justify-center gap-3">
            <Loader2 className="size-7 animate-spin text-[#023051]" />
            <p className="text-xs font-medium text-slate-500">
              Loading your delegate workspace...
            </p>
          </div>
        )}

        {/* Guest Empty State */}
        {!loading && !regData && !sessionUser && (
          <div className="max-w-xl mx-auto rounded-2xl border border-[#C8D7E3] bg-white p-6 sm:p-8 text-center space-y-4 shadow-2xs my-4">
            <div className="size-12 rounded-2xl bg-[#E8EFF5] text-[#023051] border border-[#023051]/15 flex items-center justify-center mx-auto">
              <QrCode className="size-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-[#023051]">
                Access Your Delegate Pass
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                Sign in with your conference email or enter your SMC27 code above to view your QR badge, receipt, and Vietnam visa letter.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white font-semibold text-xs sm:text-sm transition-colors shadow-xs"
              >
                <span>Sign In to Portal</span>
                <ChevronRight className="size-4" />
              </Link>
              {paymentEnabled && (
                <Link
                  href="/registration"
                  className="inline-flex items-center justify-center h-10 px-5 rounded-xl border border-[#C8D7E3] bg-[#F8FAFC] text-[#03406B] hover:bg-[#E8EFF5] font-semibold text-xs sm:text-sm transition-colors"
                >
                  Register for Pass
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Signed-in Author without a Registration Ticket yet */}
        {!loading && !regData && sessionUser && (
          <div className="rounded-2xl border border-[#C8D7E3] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
            <div className="flex items-center gap-3.5">
              {editBasic.avatarUrl ? (
                <img
                  src={editBasic.avatarUrl}
                  alt={sessionUser.name}
                  className="size-12 rounded-xl object-cover border border-[#C8D7E3] shrink-0"
                />
              ) : (
                <div className="size-12 rounded-xl bg-[#E8EFF5] text-[#023051] border border-[#023051]/20 flex items-center justify-center font-extrabold text-lg shrink-0">
                  {(sessionUser.name || "D").charAt(0).toUpperCase()}
                </div>
              )}
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base sm:text-lg font-bold text-[#023051]">
                    {sessionUser.name}
                  </h2>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E8EFF5] text-[#023051] border border-[#023051]/20">
                    {String(editJson.conferenceRole || "SUBMITTER")}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                    No Pass Issued
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {sessionUser.email} · Complete conference registration to generate your QR delegate pass.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {sessionUser?.role === "ADMIN" && (
                <Link href="/admin">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 rounded-xl border-[#C8D7E3] text-[#03406B] hover:bg-[#F8FAFC] font-semibold text-xs"
                  >
                    <span>Admin Dashboard</span>
                    <ChevronRight className="size-3.5" />
                  </Button>
                </Link>
              )}
              {paymentEnabled && (
                <Link href="/registration">
                  <Button
                    size="sm"
                    className="h-9 px-4 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white font-semibold text-xs"
                  >
                    <span>Register for Pass</span>
                    <ChevronRight className="size-3.5" />
                  </Button>
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Active Registration Top Banner */}
        {regData && (
          <div className="rounded-2xl border border-[#C8D7E3] bg-white p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
            <div className="flex items-center gap-3.5 min-w-0">
              {regData.avatarUrl ? (
                <img
                  src={regData.avatarUrl}
                  alt={regData.fullName}
                  className="size-12 rounded-xl object-cover border border-[#C8D7E3] shrink-0"
                />
              ) : (
                <div className="size-12 rounded-xl bg-[#E8EFF5] text-[#023051] border border-[#023051]/20 flex items-center justify-center font-extrabold text-lg shrink-0">
                  {(regData.fullName || "D").charAt(0).toUpperCase()}
                </div>
              )}

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-[#023051] truncate">
                    {regData.fullName}
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      isPaid
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${
                        isPaid ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                    />
                    {isPaid ? "Confirmed & Paid" : "Payment Pending"}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E8EFF5] text-[#023051] border border-[#023051]/20">
                    {tierLabel}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                  <span>{regData.affiliation}</span>
                  <span>·</span>
                  <span>{regData.country}</span>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(regData.registrationCode)}
                    className="inline-flex items-center gap-1 tabular-nums font-bold text-[#03406B] hover:text-[#023051] cursor-pointer"
                    title="Copy registration code"
                  >
                    <span>{regData.registrationCode}</span>
                    {copiedCode ? (
                      <Check className="size-3 text-emerald-600" />
                    ) : (
                      <Copy className="size-3 text-slate-400" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {userRegistrations.length > 1 && (
                <select
                  aria-label="Switch registration pass"
                  value={regData.registrationCode}
                  onChange={(e) => {
                    const target = userRegistrations.find(
                      (r) => r.registrationCode === e.target.value
                    );
                    if (target) {
                      setSearchCode(target.registrationCode);
                      void hydrateStateFromRegistration(target);
                    }
                  }}
                  className="h-9 rounded-xl border border-[#C8D7E3] bg-[#F8FAFC] px-2.5 text-xs tabular-nums font-semibold text-[#03406B] outline-none focus:border-[#023051]"
                >
                  {userRegistrations.map((r) => (
                    <option key={r.id} value={r.registrationCode}>
                      {r.registrationCode}
                    </option>
                  ))}
                </select>
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                className="h-9 rounded-xl border-[#C8D7E3] text-slate-700 hover:bg-[#F8FAFC] text-xs font-semibold"
              >
                <Printer className="size-3.5 text-[#023051]" />
                <span>Print Badge</span>
              </Button>

              <Button
                type="button"
                variant={isPaid ? "default" : "outline"}
                size="sm"
                disabled={!isPaid}
                onClick={() => handleGenerateDocument("RECEIPT_INVOICE")}
                className={
                  isPaid
                    ? "h-9 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white text-xs font-semibold"
                    : "h-9 rounded-xl border-slate-200 text-slate-400 text-xs font-semibold"
                }
              >
                <Receipt className="size-3.5" />
                <span>Official Receipt</span>
              </Button>

              {(regData.needsVisaSupport || editJson.needsVisaSupport) && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!isPaid}
                  onClick={() => handleGenerateDocument("VISA_SUPPORT_LETTER")}
                  className="h-9 rounded-xl border-[#C8D7E3] text-slate-700 hover:bg-[#F8FAFC] text-xs font-semibold disabled:text-slate-400"
                >
                  <Plane className="size-3.5 text-[#023051]" />
                  <span>Visa Letter</span>
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Navigation Pill Bar & Tab Views */}
        {(regData || sessionUser) && (
          <div className="space-y-5">
            <div
              role="tablist"
              aria-label="Delegate portal sections"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#E8EFF5]/80 p-1 border border-[#C8D7E3]"
            >
              {visibleTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      isActive
                        ? "text-white"
                        : "text-slate-600 hover:text-[#023051]"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="portal-section-tab-pill"
                        transition={{
                          type: "spring",
                          stiffness: 450,
                          damping: 34,
                        }}
                        className="absolute inset-0 rounded-lg bg-[#023051] shadow-2xs"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB 1: DELEGATE PASS & PAYMENT OVERVIEW */}
            {regData && activeTab === "OVERVIEW" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Apple-Wallet Style Conference Pass */}
                <div className="lg:col-span-5">
                  <div className="rounded-2xl border border-[#C8D7E3] bg-white shadow-[0_12px_32px_-16px_rgba(2, 48, 81,0.16)] overflow-hidden">
                    {/* Vibrant Active Blue Ticket Header */}
                    <div className="relative overflow-hidden bg-gradient-to-r from-[#03406B] to-[#023051] text-white p-5 space-y-3">
                      <img
                        src="/assets/flower-ute-white.png"
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none select-none absolute -right-10 -bottom-10 w-36 h-36 object-contain opacity-[0.14]"
                      />
                      <div className="relative z-10 flex items-center justify-between text-[11px] font-bold tracking-wider uppercase text-white/90">
                        <span>IEEE SMC 2027</span>
                        <span>OCT 6–10 · HCMC</span>
                      </div>
                      <div className="relative z-10 flex items-end justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-extrabold tracking-tight text-white">
                            DELEGATE PASS
                          </h3>
                          <p className="text-xs text-white/85 mt-0.5">
                            Sheraton Saigon Grand Opera
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-white/20 backdrop-blur-xs border border-white/25 text-white text-[11px] font-bold shrink-0">
                          {regData.participantType}
                        </span>
                      </div>
                    </div>

                    {/* Perforated Ticket Cutout */}
                    <div className="relative flex items-center justify-between bg-white px-2">
                      <span className="size-4 -ml-4 rounded-full bg-[#F8FAFC] border border-[#C8D7E3]" />
                      <div className="w-full border-t border-dashed border-[#C8D7E3] my-2.5" />
                      <span className="size-4 -mr-4 rounded-full bg-[#F8FAFC] border border-[#C8D7E3]" />
                    </div>

                    {/* Ticket Body */}
                    <div className="px-5 pb-5 pt-1 text-center space-y-4">
                      <div className="space-y-1">
                        <h4 className="text-lg font-extrabold text-[#023051]">
                          {regData.fullName}
                        </h4>
                        <p className="text-xs text-slate-600">
                          {regData.affiliation} · {regData.country}
                        </p>
                      </div>

                      {qrBadgeDataUrl ? (
                        <div className="inline-flex p-3 rounded-2xl border border-[#C8D7E3] bg-white shadow-2xs">
                          <img
                            src={qrBadgeDataUrl}
                            alt="Conference Check-In QR"
                            className="size-44 object-contain"
                          />
                        </div>
                      ) : (
                        <div className="size-44 mx-auto rounded-2xl border border-[#C8D7E3] bg-[#F8FAFC] flex items-center justify-center">
                          <QrCode className="size-10 text-[#023051]/40" />
                        </div>
                      )}

                      <div className="flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyCode(regData.registrationCode)
                          }
                          className="inline-flex items-center gap-2 rounded-xl bg-[#E8EFF5] hover:bg-[#C8D7E3]/70 border border-[#023051]/20 px-4 py-1.5 tabular-nums text-sm font-bold tracking-wider text-[#03406B] transition-colors cursor-pointer"
                        >
                          <span>{regData.registrationCode}</span>
                          {copiedCode ? (
                            <Check className="size-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="size-3.5 text-[#023051]" />
                          )}
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-left">
                        <div className="rounded-xl bg-[#F8FAFC] border border-[#C8D7E3]/70 p-2.5">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            PaperCept ID
                          </span>
                          <span className="text-xs font-bold text-[#023051] tabular-nums">
                            {editJson.paperId || "Not linked"}
                          </span>
                        </div>
                        <div className="rounded-xl bg-[#F8FAFC] border border-[#C8D7E3]/70 p-2.5">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Check-In Desk
                          </span>
                          <span className="text-xs font-bold text-[#03406B]">
                            {regData.checkInStatus === "CHECKED_IN"
                              ? "Checked In"
                              : "Ready for Scan"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Summary Metrics, Payment & Snapshot */}
                <div className="lg:col-span-7 space-y-4">
                  {/* 4 Scannable Metric Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                      <span className="text-[11px] font-semibold text-slate-500 block">
                        Registration Fee
                      </span>
                      <span className="text-sm sm:text-base font-extrabold text-[#023051] mt-1 block">
                        {regData.currency === "VND"
                          ? formatVND(regData.feeAmount)
                          : formatUSD(regData.feeAmount)}
                      </span>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                      <span className="text-[11px] font-semibold text-slate-500 block">
                        Payment
                      </span>
                      <span
                        className={`text-sm sm:text-base font-extrabold mt-1 block ${
                          isPaid ? "text-emerald-700" : "text-amber-600"
                        }`}
                      >
                        {isPaid ? "Paid" : "Pending"}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab("PROFILE")}
                      className="text-left rounded-xl border border-[#C8D7E3] bg-white hover:border-[#023051] p-3.5 transition-colors cursor-pointer"
                    >
                      <span className="text-[11px] font-semibold text-slate-500 block">
                        PaperCept ID
                      </span>
                      <span className="text-sm sm:text-base font-extrabold text-[#023051] mt-1 block truncate">
                        {editJson.paperId || "Add ID →"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("VISA")}
                      className="text-left rounded-xl border border-[#C8D7E3] bg-white hover:border-[#023051] p-3.5 transition-colors cursor-pointer"
                    >
                      <span className="text-[11px] font-semibold text-slate-500 block">
                        Vietnam Visa
                      </span>
                      <span
                        className={`text-sm sm:text-base font-extrabold mt-1 block ${
                          visaMeta.tone === "emerald"
                            ? "text-emerald-700"
                            : visaMeta.tone === "amber"
                            ? "text-amber-600"
                            : visaMeta.tone === "rose"
                            ? "text-rose-600"
                            : "text-slate-700"
                        }`}
                      >
                        {visaMeta.label}
                      </span>
                    </button>
                  </div>

                  {/* Payment & Official Receipt Module */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h3 className="text-sm font-bold text-[#023051]">
                        Payment & Official Documents
                      </h3>
                      <span className="text-xs tabular-nums text-slate-500">
                        {regData.paymentMethod || "PAYOO_VIETQR"}
                      </span>
                    </div>

                    {!isPaid ? (
                      paymentEnabled ? (
                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 rounded-xl bg-[#F8FAFC] border border-[#C8D7E3] p-4">
                          <img
                            src={getVietQrUrl(
                              regData.registrationCode,
                              regData.feeAmount,
                              regData.currency
                            )}
                            alt="VietQR Payment Code"
                            className="size-36 object-contain rounded-xl bg-white p-2 border border-[#C8D7E3] shrink-0"
                          />
                          <div className="space-y-2.5 text-xs flex-1">
                            <div>
                              <p className="font-bold text-[#023051] text-sm">
                                Complete Registration Payment
                              </p>
                              <p className="text-slate-600 mt-0.5 leading-relaxed">
                                Scan VietQR or transfer with memo{" "}
                                <strong className="tabular-nums text-[#03406B]">
                                  {getTransferSyntax(regData.registrationCode)}
                                </strong>{" "}
                                to {CONFERENCE_BANK_INFO.bankId}{" "}
                                {CONFERENCE_BANK_INFO.accountNo}.
                              </p>
                            </div>

                            <Button
                              type="button"
                              disabled={simulatingPayoo}
                              onClick={handleSimulatePayoo}
                              className="h-9 px-4 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white font-semibold text-xs"
                            >
                              {simulatingPayoo ? (
                                <>
                                  <Loader2 className="size-3.5 animate-spin" />
                                  <span>Verifying payment...</span>
                                </>
                              ) : (
                                <>
                                  <CreditCard className="size-3.5" />
                                  <span>Confirm Payoo Payment</span>
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-4 text-xs text-amber-900">
                          <p className="font-bold text-sm">
                            Online Fee Payment Currently Closed
                          </p>
                          <p className="mt-0.5 text-amber-800">
                            Online fee settlement is currently turned off by the Organizing Secretariat. You will be notified when the payment gateway opens.
                          </p>
                        </div>
                      )
                    ) : (
                      <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5 text-xs">
                          <p className="font-bold text-emerald-950 text-sm">
                            Payment Verified · Ref{" "}
                            {regData.transactionRef || "PAYOO"}
                          </p>
                          <p className="text-emerald-800">
                            Your official receipt and invitation documents are unlocked.
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <Button
                            type="button"
                            size="sm"
                            onClick={() =>
                              handleGenerateDocument("RECEIPT_INVOICE")
                            }
                            className="h-9 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white font-semibold text-xs"
                          >
                            <FileText className="size-3.5" />
                            <span>Receipt PDF</span>
                          </Button>
                          {(regData.needsVisaSupport ||
                            editJson.needsVisaSupport) && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                handleGenerateDocument("VISA_SUPPORT_LETTER")
                              }
                              className="h-9 rounded-xl border-emerald-300 bg-white text-slate-800 hover:bg-emerald-50 font-semibold text-xs"
                            >
                              <Plane className="size-3.5 text-[#023051]" />
                              <span>Visa Letter</span>
                            </Button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Delegate Logistics Snapshot */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#023051]">
                        Delegate Record Summary
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("PROFILE")}
                        className="text-xs font-bold text-[#023051] hover:text-[#03406B] hover:underline cursor-pointer"
                      >
                        Edit record →
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-xl bg-[#F8FAFC] border border-[#C8D7E3]/70 p-3">
                        <span className="text-slate-500 font-semibold block">
                          Accepted Paper
                        </span>
                        <span className="font-bold text-[#023051] mt-0.5 block truncate">
                          {editJson.paperTitle ||
                            editJson.paperId ||
                            "No paper linked"}
                        </span>
                      </div>

                      <div className="rounded-xl bg-[#F8FAFC] border border-[#C8D7E3]/70 p-3">
                        <span className="text-slate-500 font-semibold block">
                          Passport Number
                        </span>
                        <span className="font-bold text-[#023051] mt-0.5 block">
                          {editJson.passportNumber || "Not provided"}
                        </span>
                      </div>

                      <div className="rounded-xl bg-[#F8FAFC] border border-[#C8D7E3]/70 p-3">
                        <span className="text-slate-500 font-semibold block">
                          Dietary Preference
                        </span>
                        <span className="font-bold text-[#023051] mt-0.5 block">
                          {editJson.dietaryRequirement || "Normal"}
                        </span>
                      </div>

                      <div className="rounded-xl bg-[#F8FAFC] border border-[#C8D7E3]/70 p-3">
                        <span className="text-slate-500 font-semibold block">
                          Flight & Hotel
                        </span>
                        <span className="font-bold text-[#023051] mt-0.5 block truncate">
                          {editJson.arrivalFlight || "Flight TBD"} ·{" "}
                          {editJson.hotelName || "Hotel TBD"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TABS 2, 3, 4: COMPACT EDITING FORMS */}
            {activeTab !== "OVERVIEW" && (
              <form onSubmit={handleSaveProfileAndJson} className="space-y-5">
                {/* TAB 2: AUTHOR & PAPER */}
                {activeTab === "PROFILE" && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                      <div>
                        <h3 className="text-base font-bold text-[#023051]">
                          Delegate Identity & PaperCept Details
                        </h3>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Keep your badge name, institution, and accepted paper ID accurate.
                        </p>
                      </div>

                      <div className="inline-flex rounded-xl bg-[#F8FAFC] p-1 border border-[#C8D7E3] self-start">
                        {TRACK_OPTIONS.map((track) => {
                          const currentTrack =
                            (editJson.conferenceRole as string) || "SUBMITTER";
                          const isActive = currentTrack === track.id;
                          return (
                            <button
                              key={track.id}
                              type="button"
                              onClick={() =>
                                setEditJson({
                                  ...editJson,
                                  conferenceRole: track.id,
                                })
                              }
                              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                                isActive
                                  ? "bg-[#023051] text-white shadow-2xs"
                                  : "text-slate-600 hover:text-[#023051]"
                              }`}
                            >
                              {track.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Full Name on Badge
                        </Label>
                        <Input
                          value={editBasic.fullName}
                          onChange={(e) =>
                            setEditBasic({
                              ...editBasic,
                              fullName: e.target.value,
                            })
                          }
                          placeholder="Prof. Minh Nguyen"
                          className="border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Phone Number
                        </Label>
                        <Input
                          value={editBasic.phone}
                          onChange={(e) =>
                            setEditBasic({
                              ...editBasic,
                              phone: e.target.value,
                            })
                          }
                          placeholder="+84 90 123 4567"
                          className="border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Affiliation / University
                        </Label>
                        <Input
                          value={editBasic.affiliation}
                          onChange={(e) =>
                            setEditBasic({
                              ...editBasic,
                              affiliation: e.target.value,
                            })
                          }
                          placeholder="Ho Chi Minh City University of Technology and Engineering"
                          className="border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Country / Region
                        </Label>
                        <Input
                          value={editBasic.country}
                          onChange={(e) =>
                            setEditBasic({
                              ...editBasic,
                              country: e.target.value,
                            })
                          }
                          placeholder="Vietnam"
                          className="border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          PaperCept Paper ID
                        </Label>
                        <Input
                          value={editJson.paperId || ""}
                          onChange={(e) =>
                            setEditJson({
                              ...editJson,
                              paperId: e.target.value,
                            })
                          }
                          placeholder="SMC27-1042"
                          className="tabular-nums border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          IEEE Member Number
                        </Label>
                        <Input
                          value={editJson.ieeeMemberNumber || ""}
                          onChange={(e) =>
                            setEditJson({
                              ...editJson,
                              ieeeMemberNumber: e.target.value,
                            })
                          }
                          placeholder="98765432"
                          className="tabular-nums border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="sm:col-span-2 space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Accepted Paper Title
                        </Label>
                        <Input
                          value={editJson.paperTitle || ""}
                          onChange={(e) =>
                            setEditJson({
                              ...editJson,
                              paperTitle: e.target.value,
                            })
                          }
                          placeholder="Human-AI Symbiosis in Autonomous Cybernetic Systems"
                          className="border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="sm:col-span-2 space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Short Speaker Bio
                        </Label>
                        <textarea
                          rows={2}
                          value={String(editJson.bio || "")}
                          onChange={(e) =>
                            setEditJson({ ...editJson, bio: e.target.value })
                          }
                          placeholder="Research interests and session chair notes..."
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#023051] placeholder:text-slate-400 focus:border-[#023051] focus:ring-2 focus:ring-[#023051]/15 outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                      <ImageUploadField
                        label="Badge Portrait Photo"
                        value={editBasic.avatarUrl}
                        onChange={(url) =>
                          setEditBasic({ ...editBasic, avatarUrl: url })
                        }
                        folder="public/avatars"
                        accept="image/*"
                      />
                      <ImageUploadField
                        label="IEEE Membership or Student Proof"
                        value={editJson.proofDocumentUrl || ""}
                        onChange={(url) =>
                          setEditJson({ ...editJson, proofDocumentUrl: url })
                        }
                        folder="public/proofs"
                        accept="image/*,application/pdf"
                        aspect="document"
                      />
                    </div>
                  </div>
                )}

                {/* TAB 3: VISA & TRAVEL */}
                {activeTab === "VISA" && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[#F8FAFC] border border-[#C8D7E3] p-4">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#023051]">
                            Vietnam Visa Invitation Letter
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                              visaMeta.tone === "emerald"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : visaMeta.tone === "amber"
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-white text-slate-600 border-slate-200"
                            }`}
                          >
                            {visaMeta.label}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          Enable if you require an official stamped invitation letter for Vietnam entry.
                        </p>
                      </div>

                      <label className="inline-flex items-center gap-2.5 cursor-pointer select-none shrink-0">
                        <input
                          type="checkbox"
                          checked={Boolean(editJson.needsVisaSupport)}
                          onChange={(e) =>
                            setEditJson({
                              ...editJson,
                              needsVisaSupport: e.target.checked,
                            })
                          }
                          className="size-4 rounded border-[#C8D7E3] accent-[#023051]"
                        />
                        <span className="text-xs font-bold text-[#023051]">
                          Request Visa Letter
                        </span>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Passport Number
                        </Label>
                        <Input
                          value={editJson.passportNumber || ""}
                          onChange={(e) =>
                            setEditJson({
                              ...editJson,
                              passportNumber: e.target.value,
                            })
                          }
                          placeholder="C12345678"
                          className="tabular-nums uppercase border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Passport Issue Date
                        </Label>
                        <Input
                          type="date"
                          value={editJson.passportIssueDate || ""}
                          onChange={(e) =>
                            setEditJson({
                              ...editJson,
                              passportIssueDate: e.target.value,
                            })
                          }
                          className="border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Passport Expiry Date
                        </Label>
                        <Input
                          type="date"
                          value={editJson.passportExpiryDate || ""}
                          onChange={(e) =>
                            setEditJson({
                              ...editJson,
                              passportExpiryDate: e.target.value,
                            })
                          }
                          className="border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Nationality
                        </Label>
                        <Input
                          value={editJson.nationality || ""}
                          onChange={(e) =>
                            setEditJson({
                              ...editJson,
                              nationality: e.target.value,
                            })
                          }
                          placeholder="e.g. Japanese, German, American"
                          className="border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Consulate / Embassy City
                        </Label>
                        <Input
                          value={editJson.embassyCity || ""}
                          onChange={(e) =>
                            setEditJson({
                              ...editJson,
                              embassyCity: e.target.value,
                            })
                          }
                          placeholder="Tokyo / E-Visa"
                          className="border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Dietary Preference
                        </Label>
                        <Input
                          value={editJson.dietaryRequirement || ""}
                          onChange={(e) =>
                            setEditJson({
                              ...editJson,
                              dietaryRequirement: e.target.value,
                            })
                          }
                          placeholder="Normal, Vegetarian, Halal"
                          className="border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Arrival Flight
                        </Label>
                        <Input
                          value={editJson.arrivalFlight || ""}
                          onChange={(e) =>
                            setEditJson({
                              ...editJson,
                              arrivalFlight: e.target.value,
                            })
                          }
                          placeholder="VN301"
                          className="border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Hotel in Ho Chi Minh City
                        </Label>
                        <Input
                          value={editJson.hotelName || ""}
                          onChange={(e) =>
                            setEditJson({
                              ...editJson,
                              hotelName: e.target.value,
                            })
                          }
                          placeholder="Sheraton Saigon Grand Opera"
                          className="border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Travel & Arrival Notes
                        </Label>
                        <Input
                          value={editJson.travelNotes || ""}
                          onChange={(e) =>
                            setEditJson({
                              ...editJson,
                              travelNotes: e.target.value,
                            })
                          }
                          placeholder="Arrival time or accessibility needs"
                          className="border-slate-200 focus:border-[#023051]"
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 max-w-xl">
                      <ImageUploadField
                        label="Passport Bio Page Scan"
                        value={editJson.passportScanUrl || ""}
                        onChange={(url) =>
                          setEditJson({ ...editJson, passportScanUrl: url })
                        }
                        folder="private/passports"
                        accept="image/*,application/pdf"
                        aspect="document"
                      />
                    </div>
                  </div>
                )}

                {/* TAB 4: BILLING & CUSTOM */}
                {activeTab === "BILLING" && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
                    <div className="border-b border-slate-100 pb-3">
                      <h3 className="text-base font-bold text-[#023051]">
                        Institutional Tax Invoice & Custom Metadata
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Used on your official conference payment receipt for university reimbursement.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Billing Organization
                        </Label>
                        <Input
                          value={editJson.invoiceCompanyName || ""}
                          onChange={(e) =>
                            setEditJson({
                              ...editJson,
                              invoiceCompanyName: e.target.value,
                            })
                          }
                          placeholder="University or Research Lab"
                          className="border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Tax ID / VAT Code
                        </Label>
                        <Input
                          value={editJson.invoiceTaxCode || ""}
                          onChange={(e) =>
                            setEditJson({
                              ...editJson,
                              invoiceTaxCode: e.target.value,
                            })
                          }
                          placeholder="0301234567"
                          className="tabular-nums border-slate-200 focus:border-[#023051]"
                        />
                      </div>

                      <div className="sm:col-span-2 space-y-1">
                        <Label className="text-xs font-semibold text-[#023051]">
                          Billing Address
                        </Label>
                        <Input
                          value={editJson.invoiceAddress || ""}
                          onChange={(e) =>
                            setEditJson({
                              ...editJson,
                              invoiceAddress: e.target.value,
                            })
                          }
                          placeholder="Street, City, Postal Code, Country"
                          className="border-slate-200 focus:border-[#023051]"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 space-y-3">
                      <Label className="text-xs font-semibold text-[#023051] block">
                        Additional Grant or Reimbursement References
                      </Label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Input
                          placeholder="Field label, e.g. GrantCode"
                          value={customKey}
                          onChange={(e) => setCustomKey(e.target.value)}
                          className="sm:w-1/3 border-slate-200"
                        />
                        <Input
                          placeholder="Value, e.g. JSPS-2027-8821"
                          value={customVal}
                          onChange={(e) => setCustomVal(e.target.value)}
                          className="flex-1 border-slate-200"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleAddCustomField}
                          className="h-10 rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs"
                        >
                          <Plus className="size-4" />
                          <span>Add Field</span>
                        </Button>
                      </div>

                      {customFieldEntries.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {customFieldEntries.map(([k, v]) => (
                            <div
                              key={k}
                              className="inline-flex items-center gap-2 rounded-xl bg-[#E8EFF5] border border-[#023051]/20 px-3 py-1.5 text-xs"
                            >
                              <span className="font-bold text-[#03406B]">
                                {k}:
                              </span>
                              <span className="text-slate-700">{v}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveCustomField(k)}
                                className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                aria-label={`Remove ${k}`}
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Save Action Footer */}
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#C8D7E3] bg-white px-5 py-3.5">
                  <span className="text-xs text-slate-500">
                    Changes sync immediately to your delegate pass and official documents.
                  </span>
                  <Button
                    type="submit"
                    disabled={saving}
                    className="h-10 px-5 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white font-semibold text-xs sm:text-sm"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="size-4" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PortalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
          <Loader2 className="size-7 animate-spin text-[#023051]" />
        </div>
      }
    >
      <PortalContent />
    </Suspense>
  );
}
