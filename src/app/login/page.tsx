"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  Mail,
  KeyRound,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  User,
  Building2,
  QrCode,
  FileText,
  Plane,
  ShieldCheck,
  Loader2,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg className={className || "size-4"} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

type PrimaryTab = "signin" | "signup";
type SignInMethod = "password" | "otp" | "google";
type ConferenceRole = "SUBMITTER" | "SPEAKER" | "ATTENDEE";

interface ActiveSessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

const ROLE_OPTIONS: { id: ConferenceRole; label: string }[] = [
  { id: "SUBMITTER", label: "Author" },
  { id: "SPEAKER", label: "Speaker" },
  { id: "ATTENDEE", label: "Delegate" },
];

const PORTAL_HIGHLIGHTS = [
  {
    icon: QrCode,
    title: "Digital Delegate Pass",
    desc: "Instant QR badge for fast venue check-in",
  },
  {
    icon: FileText,
    title: "PaperCept & Receipt",
    desc: "Link accepted papers and download tax receipts",
  },
  {
    icon: Plane,
    title: "Vietnam Visa Letter",
    desc: "Submit passport details for official invitation",
  },
] as const;

function LoginView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const reasonParam = searchParams.get("reason");

  const [primaryTab, setPrimaryTab] = useState<PrimaryTab>("signin");
  const [signInMethod, setSignInMethod] = useState<SignInMethod>("password");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [sessionUser, setSessionUser] = useState<ActiveSessionUser | null>(null);

  const [customError, setCustomError] = useState<string | null>(null);
  const [customSuccess, setCustomSuccess] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [conferenceRole, setConferenceRole] = useState<ConferenceRole>("SUBMITTER");

  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        const u = json?.data?.user || json?.user;
        if (active && u?.email) {
          setSessionUser(u);
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  const derivedError =
    errorParam === "missing_google_credentials"
      ? "Google sign-in is not configured yet. Please sign in with email."
      : errorParam === "invalid_oauth_state"
      ? "Your Google session expired. Please try again."
      : errorParam === "access_denied"
      ? "Google sign-in was cancelled."
      : errorParam
      ? `Authentication notice: ${errorParam}`
      : reasonParam === "session_expired"
      ? "Your session ended. Please sign in again."
      : null;

  const errorMessage = customError || derivedError;

  const clearMessages = () => {
    setCustomError(null);
    setCustomSuccess(null);
  };

  const handleGoogleLogin = () => {
    if (googleLoading || loading) return;
    setGoogleLoading(true);
    clearMessages();
    window.location.assign("/api/auth/google");
  };

  const handlePasswordLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const domEmail =
      (form.querySelector("#signin-email") as HTMLInputElement | null)?.value || "";
    const domPassword =
      (form.querySelector("#signin-password") as HTMLInputElement | null)?.value || "";
    const resolvedEmail = (email || domEmail).trim();
    const resolvedPassword = password || domPassword;
    if (!resolvedEmail || !resolvedPassword || loading) return;
    if (!email && domEmail) setEmail(domEmail);
    if (!password && domPassword) setPassword(domPassword);

    setLoading(true);
    clearMessages();

    try {
      const res = await fetch("/api/auth/login-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resolvedEmail, password: resolvedPassword }),
      });
      const json = await res.json();
      const payload = json?.data ?? json;
      if (res.ok) {
        router.push(payload?.redirectTo || "/portal");
      } else {
        setCustomError(json?.error || "Incorrect email or password.");
      }
    } catch {
      setCustomError("Unable to reach authentication server.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password || !name.trim() || loading) return;
    setLoading(true);
    clearMessages();

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          conferenceRole,
          affiliation: affiliation.trim(),
        }),
      });
      const json = await res.json();
      const payload = json?.data ?? json;
      if (res.ok) {
        setCustomSuccess("Account created. Opening your delegate portal...");
        setTimeout(() => {
          router.push(payload?.redirectTo || "/portal");
        }, 600);
      } else {
        setCustomError(json?.error || "Failed to create account.");
      }
    } catch {
      setCustomError("Unable to reach registration server.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || loading) return;
    setLoading(true);
    clearMessages();

    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const json = await res.json();
      if (res.ok) {
        setOtpSent(true);
        setCustomSuccess(
          json?.message || "Verification code sent to your email."
        );
      } else {
        setCustomError(json?.error || "Failed to send verification code.");
      }
    } catch {
      setCustomError("Unable to reach authentication server.");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtpCode = async (codeToVerify: string) => {
    if (!email.trim() || codeToVerify.length !== 6 || loading) return;
    setLoading(true);
    clearMessages();

    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), code: codeToVerify }),
      });
      const json = await res.json();
      const payload = json?.data ?? json;
      if (res.ok) {
        router.push(payload?.redirectTo || "/portal");
      } else {
        setCustomError(json?.error || "Invalid verification code.");
      }
    } catch {
      setCustomError("Unable to reach verification server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-[calc(100dvh-120px)] w-full bg-[#F8FAFC] flex items-center justify-center px-4 py-6 sm:py-10">
      <div className="w-full max-w-[940px] rounded-2xl border border-[#C8D7E3] bg-white shadow-[0_14px_40px_-18px_rgba(2, 48, 81,0.16)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Column: Vibrant Active Blue Delegate Brand Panel */}
        <div className="relative overflow-hidden lg:col-span-5 bg-gradient-to-br from-[#03406B] via-[#023051] to-[#023051] text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
          <img
            src="/assets/flower-ute-white.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-14 -bottom-14 w-64 h-64 object-contain opacity-[0.14]"
          />

          <div className="relative z-10 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-xs border border-white/25 px-3 py-1 text-[11px] font-bold tracking-wide text-white">
                <ShieldCheck className="size-3.5 text-[#023051] bg-white rounded-full p-0.5 shrink-0" />
                <span>IEEE SMC 2027</span>
              </span>
              <span className="inline-flex items-center rounded-full bg-white/15 backdrop-blur-xs border border-white/25 px-3 py-1 text-[11px] font-bold tracking-wide text-white">
                HCM-UTE · HCMC
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-white leading-tight">
                Author & Delegate Sign In
              </h1>
              <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                Manage your conference pass, PaperCept papers, official receipt, and Vietnam visa invitation letter in one workspace.
              </p>
            </div>

            <div className="hidden sm:grid grid-cols-1 gap-3 pt-1">
              {PORTAL_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 rounded-xl bg-white/12 backdrop-blur-xs border border-white/20 p-3"
                  >
                    <div className="size-8 rounded-lg bg-white text-[#023051] flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white leading-snug">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-white/85 mt-0.5 leading-snug">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 pt-3 border-t border-white/20 flex items-center justify-between gap-3 text-xs">
            <span className="text-white/85">Already have an SMC27 code?</span>
            <Link
              href="/portal"
              className="inline-flex items-center gap-1 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 px-2.5 py-1 font-bold text-white transition-colors shrink-0"
            >
              <span>Look up pass</span>
              <ChevronRight className="size-3.5" />
            </Link>
          </div>
        </div>

        {/* Right Column: Compact 1-Screen Auth Form */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 flex flex-col justify-center">
          <div className="w-full max-w-[430px] mx-auto space-y-4">
            {sessionUser && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#C8D7E3] bg-[#F8FAFC] px-3.5 py-2.5 text-xs">
                <div className="min-w-0 truncate text-slate-600">
                  Signed in as{" "}
                  <strong className="text-[#023051]">{sessionUser.name}</strong>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {sessionUser.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      className="font-semibold text-[#03406B] hover:text-[#023051] underline-offset-4 hover:underline"
                    >
                      Admin
                    </Link>
                  )}
                  <Link
                    href="/portal"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#023051] hover:bg-[#03406B] px-2.5 py-1 font-semibold text-white transition-colors"
                  >
                    <span>Open Portal</span>
                    <ArrowRight className="size-3" />
                  </Link>
                </div>
              </div>
            )}

            {/* Primary Mode Pill Switcher: Sign In vs Create Account */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 rounded-xl bg-[#F8FAFC] p-1 border border-[#C8D7E3]"
            >
              {(
                [
                  { id: "signin", label: "Sign In" },
                  { id: "signup", label: "Create Account" },
                ] as const
              ).map((tab) => {
                const isActive = primaryTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setPrimaryTab(tab.id);
                      clearMessages();
                    }}
                    className={`relative py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      isActive
                        ? "text-white"
                        : "text-slate-600 hover:text-[#023051]"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="login-primary-mode-pill"
                        transition={{ type: "spring", stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded-lg bg-[#023051] shadow-2xs"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
              >
                <AlertCircle className="size-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            {customSuccess && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                <CheckCircle2 className="size-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{customSuccess}</span>
              </div>
            )}

            {/* SIGN IN VIEW */}
            {primaryTab === "signin" && (
              <div className="space-y-3.5">
                {/* Crisp #023051 Active Auth Tabs: Password, Email OTP, Google */}
                <div
                  role="tablist"
                  aria-label="Sign-in method"
                  className="grid grid-cols-3 rounded-xl bg-[#F8FAFC] p-1 border border-[#C8D7E3]"
                >
                  {(
                    [
                      { id: "password", label: "Password" },
                      { id: "otp", label: "Email OTP" },
                      { id: "google", label: "Google" },
                    ] as const
                  ).map((method) => {
                    const isActive = signInMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => {
                          setSignInMethod(method.id);
                          clearMessages();
                        }}
                        className={`relative py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                          isActive
                            ? "text-white"
                            : "text-slate-600 hover:text-[#023051]"
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="login-auth-method-pill"
                            transition={{
                              type: "spring",
                              stiffness: 450,
                              damping: 34,
                            }}
                            className="absolute inset-0 rounded-lg bg-[#023051] shadow-2xs"
                          />
                        )}
                        <span className="relative z-10">{method.label}</span>
                      </button>
                    );
                  })}
                </div>

                {signInMethod === "password" && (
                  <div className="space-y-3">
                    <form onSubmit={handlePasswordLogin} className="space-y-3">
                      <div className="space-y-1">
                        <Label
                          htmlFor="signin-email"
                          className="text-xs font-semibold text-[#023051]"
                        >
                          Email Address
                        </Label>
                        <div className="relative">
                          <Input
                            id="signin-email"
                            type="email"
                            required
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="author@university.edu"
                            className="pl-9 h-10 text-sm border-slate-200 focus:border-[#023051] focus:ring-[#023051]/15"
                          />
                          <Mail className="absolute left-3 top-3 size-4 text-slate-400 pointer-events-none" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <Label
                            htmlFor="signin-password"
                            className="text-xs font-semibold text-[#023051]"
                          >
                            Password
                          </Label>
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#023051] hover:text-[#03406B] cursor-pointer"
                          >
                            {showPassword ? (
                              <>
                                <EyeOff className="size-3" />
                                <span>Hide</span>
                              </>
                            ) : (
                              <>
                                <Eye className="size-3" />
                                <span>Show</span>
                              </>
                            )}
                          </button>
                        </div>
                        <div className="relative">
                          <Input
                            id="signin-password"
                            type={showPassword ? "text" : "password"}
                            required
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Minimum 6 characters"
                            className="pl-9 h-10 text-sm border-slate-200 focus:border-[#023051] focus:ring-[#023051]/15"
                          />
                          <KeyRound className="absolute left-3 top-3 size-4 text-slate-400 pointer-events-none" />
                        </div>
                      </div>

                      <Button
                        type="submit"
                        disabled={loading}
                        className="w-full h-10 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white font-semibold text-sm shadow-2xs"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />
                            <span>Signing in...</span>
                          </>
                        ) : (
                          <>
                            <span>Sign In to Portal</span>
                            <ArrowRight className="size-4" />
                          </>
                        )}
                      </Button>
                    </form>

                    <div className="relative flex items-center pt-0.5">
                      <div className="grow border-t border-slate-200" />
                      <span className="mx-3 text-[11px] font-semibold text-slate-400">
                        or quick sign-in
                      </span>
                      <div className="grow border-t border-slate-200" />
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleLogin}
                      disabled={googleLoading || loading}
                      className="w-full h-10 flex items-center justify-center gap-2.5 px-4 rounded-xl border border-[#C8D7E3] bg-[#F8FAFC]/60 hover:bg-[#E8EFF5] text-[#023051] font-semibold text-xs sm:text-sm transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <GoogleLogo className="size-4 shrink-0" />
                      <span>
                        {googleLoading ? "Connecting to Google..." : "Continue with Google"}
                      </span>
                    </button>
                  </div>
                )}

                {signInMethod === "otp" && (
                  <div className="space-y-3">
                    {!otpSent ? (
                      <form onSubmit={handleSendOtp} className="space-y-3">
                        <div className="space-y-1">
                          <Label
                            htmlFor="otp-email"
                            className="text-xs font-semibold text-[#023051]"
                          >
                            Email Address
                          </Label>
                          <div className="relative">
                            <Input
                              id="otp-email"
                              type="email"
                              required
                              autoComplete="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="author@university.edu"
                              className="pl-9 h-10 text-sm border-slate-200 focus:border-[#023051] focus:ring-[#023051]/15"
                            />
                            <Mail className="absolute left-3 top-3 size-4 text-slate-400 pointer-events-none" />
                          </div>
                        </div>

                        <Button
                          type="submit"
                          disabled={loading}
                          className="w-full h-10 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white font-semibold text-sm shadow-2xs"
                        >
                          {loading ? (
                            <>
                              <Loader2 className="size-4 animate-spin" />
                              <span>Sending code...</span>
                            </>
                          ) : (
                            <>
                              <span>Send 6-Digit Code</span>
                              <ArrowRight className="size-4" />
                            </>
                          )}
                        </Button>
                      </form>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] border border-[#C8D7E3] px-3 py-2 text-xs text-slate-600">
                          <span className="truncate">
                            Code sent to{" "}
                            <strong className="text-[#023051]">{email}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setOtpSent(false);
                              setOtpCode("");
                              clearMessages();
                            }}
                            className="font-bold text-[#023051] hover:underline cursor-pointer ml-2 shrink-0"
                          >
                            Change
                          </button>
                        </div>

                        <div className="space-y-1">
                          <Label
                            htmlFor="otp-code"
                            className="text-xs font-semibold text-[#023051]"
                          >
                            6-Digit Verification Code
                          </Label>
                          <Input
                            id="otp-code"
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            required
                            maxLength={6}
                            value={otpCode}
                            onChange={(e) => {
                              const digits = e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 6);
                              setOtpCode(digits);
                              if (digits.length === 6) {
                                void verifyOtpCode(digits);
                              }
                            }}
                            placeholder="000000"
                            className="h-11 tracking-[0.35em] text-center tabular-nums font-bold text-lg border-slate-200 focus:border-[#023051] focus:ring-[#023051]/15"
                          />
                        </div>

                        <Button
                          type="button"
                          onClick={() => verifyOtpCode(otpCode)}
                          disabled={loading || otpCode.length !== 6}
                          className="w-full h-10 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white font-semibold text-sm shadow-2xs"
                        >
                          {loading ? (
                            <>
                              <Loader2 className="size-4 animate-spin" />
                              <span>Verifying...</span>
                            </>
                          ) : (
                            <span>Verify & Sign In</span>
                          )}
                        </Button>

                        <div className="text-center">
                          <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={loading}
                            className="text-xs font-semibold text-slate-500 hover:text-[#023051] cursor-pointer"
                          >
                            Resend verification code
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {signInMethod === "google" && (
                  <div className="rounded-xl border border-[#C8D7E3] bg-[#F8FAFC] p-4 space-y-3.5">
                    <div className="flex items-start gap-3">
                      <div className="size-9 rounded-xl bg-white border border-[#C8D7E3] flex items-center justify-center shrink-0 shadow-2xs">
                        <GoogleLogo className="size-4" />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-[#023051]">
                          One-Click Google Workspace & Academic Sign-In
                        </p>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Sign in with the same email used on your IEEE SMC 2027 registration to link your QR badge automatically.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleLogin}
                      disabled={googleLoading || loading}
                      className="w-full h-10 flex items-center justify-center gap-2.5 px-4 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer shadow-2xs disabled:opacity-50"
                    >
                      <span className="size-5 rounded-md bg-white flex items-center justify-center shrink-0">
                        <GoogleLogo className="size-3.5" />
                      </span>
                      <span>
                        {googleLoading ? "Connecting to Google..." : "Continue with Google"}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* CREATE ACCOUNT VIEW */}
            {primaryTab === "signup" && (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={googleLoading || loading}
                  className="w-full h-10 flex items-center justify-center gap-2.5 px-4 rounded-xl border border-[#C8D7E3] bg-[#F8FAFC]/60 hover:bg-[#E8EFF5] text-[#023051] font-semibold text-xs sm:text-sm transition-colors cursor-pointer disabled:opacity-50"
                >
                  <GoogleLogo className="size-4 shrink-0" />
                  <span>
                    {googleLoading ? "Connecting to Google..." : "Continue with Google"}
                  </span>
                </button>

                <div className="relative flex items-center">
                  <div className="grow border-t border-slate-200" />
                  <span className="mx-3 text-[11px] font-semibold text-slate-400">
                    or register with email
                  </span>
                  <div className="grow border-t border-slate-200" />
                </div>

                <form onSubmit={handleSignUp} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label
                        htmlFor="signup-name"
                        className="text-xs font-semibold text-[#023051]"
                      >
                        Full Name
                      </Label>
                      <div className="relative">
                        <Input
                          id="signup-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Dr. Minh Nguyen"
                          className="pl-9 h-10 text-sm border-slate-200 focus:border-[#023051] focus:ring-[#023051]/15"
                        />
                        <User className="absolute left-3 top-3 size-4 text-slate-400 pointer-events-none" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label
                        htmlFor="signup-affiliation"
                        className="text-xs font-semibold text-[#023051]"
                      >
                        Affiliation
                      </Label>
                      <div className="relative">
                        <Input
                          id="signup-affiliation"
                          type="text"
                          value={affiliation}
                          onChange={(e) => setAffiliation(e.target.value)}
                          placeholder="HCM-UTE / IEEE"
                          className="pl-9 h-10 text-sm border-slate-200 focus:border-[#023051] focus:ring-[#023051]/15"
                        />
                        <Building2 className="absolute left-3 top-3 size-4 text-slate-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label
                        htmlFor="signup-email"
                        className="text-xs font-semibold text-[#023051]"
                      >
                        Email Address
                      </Label>
                      <div className="relative">
                        <Input
                          id="signup-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="author@university.edu"
                          className="pl-9 h-10 text-sm border-slate-200 focus:border-[#023051] focus:ring-[#023051]/15"
                        />
                        <Mail className="absolute left-3 top-3 size-4 text-slate-400 pointer-events-none" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <Label
                          htmlFor="signup-password"
                          className="text-xs font-semibold text-[#023051]"
                        >
                          Password
                        </Label>
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#023051] hover:text-[#03406B] cursor-pointer"
                        >
                          {showPassword ? (
                            <>
                              <EyeOff className="size-3" />
                              <span>Hide</span>
                            </>
                          ) : (
                            <>
                              <Eye className="size-3" />
                              <span>Show</span>
                            </>
                          )}
                        </button>
                      </div>
                      <div className="relative">
                        <Input
                          id="signup-password"
                          type={showPassword ? "text" : "password"}
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="6+ characters"
                          className="pl-9 h-10 text-sm border-slate-200 focus:border-[#023051] focus:ring-[#023051]/15"
                        />
                        <KeyRound className="absolute left-3 top-3 size-4 text-slate-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-[#023051]">
                      Participation Track
                    </Label>
                    <div className="grid grid-cols-3 rounded-xl bg-[#F8FAFC] p-1 border border-[#C8D7E3]">
                      {ROLE_OPTIONS.map((role) => {
                        const isActive = conferenceRole === role.id;
                        return (
                          <button
                            key={role.id}
                            type="button"
                            onClick={() => setConferenceRole(role.id)}
                            className={`relative py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                              isActive
                                ? "text-white"
                                : "text-slate-600 hover:text-[#023051]"
                            }`}
                          >
                            {isActive && (
                              <motion.div
                                layoutId="signup-track-pill"
                                transition={{
                                  type: "spring",
                                  stiffness: 450,
                                  damping: 34,
                                }}
                                className="absolute inset-0 rounded-lg bg-[#023051] shadow-2xs"
                              />
                            )}
                            <span className="relative z-10">{role.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-10 rounded-xl bg-[#023051] hover:bg-[#03406B] text-white font-semibold text-sm shadow-2xs"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        <span>Creating account...</span>
                      </>
                    ) : (
                      <>
                        <span>Create Delegate Account</span>
                        <ArrowRight className="size-4" />
                      </>
                    )}
                  </Button>
                </form>
              </div>
            )}

            {/* Footer Link */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span>Need a conference ticket?</span>
              <Link
                href="/registration"
                className="font-bold text-[#023051] hover:text-[#03406B] hover:underline"
              >
                Register for IEEE SMC 2027
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100dvh-120px)] flex items-center justify-center bg-[#F8FAFC] p-4">
          <Loader2 className="size-7 animate-spin text-[#023051]" />
        </div>
      }
    >
      <LoginView />
    </Suspense>
  );
}
