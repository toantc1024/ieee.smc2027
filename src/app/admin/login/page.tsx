"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Mail,
  KeyRound,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  User as UserIcon,
  Building2,
  UserPlus,
  ExternalLink,
} from "lucide-react";
import { GridPattern } from "@/components/ui/grid-pattern";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

const SLIDES = [
  {
    image: "/login/posters/hcmc-skyline.jpg",
    title: "SAI GON",
    subtitle: "IEEE SMC 2027 Host City · October 2027",
  },
  {
    image: "/login/posters/1-sang-tao.jpg",
    title: "SYSTEMS",
    subtitle: "Systems Science & Autonomous Engineering",
  },
  {
    image: "/login/posters/hcmc-nguyen-hue.jpg",
    title: "HUMAN",
    subtitle: "Human-Machine Systems & Interaction",
  },
  {
    image: "/login/posters/2-hien-dai.jpg",
    title: "CYBERNETICS",
    subtitle: "Intelligent Control & Computational Intelligence",
  },
  {
    image: "/login/posters/hcmc-ben-thanh.jpg",
    title: "HCMUTE",
    subtitle: "Ho Chi Minh City University of Technology and Education",
  },
] as const;

function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg className={className || "size-4"} viewBox="0 0 24 24">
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
type SignInMethod = "password" | "otp";
type ConferenceRole = "SUBMITTER" | "SPEAKER" | "ATTENDEE";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");

  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const [primaryTab, setPrimaryTab] = useState<PrimaryTab>("signin");
  const [signInMethod, setSignInMethod] = useState<SignInMethod>("password");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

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

  const derivedError =
    errorParam === "missing_google_credentials"
      ? "Google Client Secret is not configured yet. Please sign in with Email."
      : errorParam === "invalid_oauth_state"
      ? "Your Google sign-in session expired or could not be verified. Please try again."
      : errorParam === "access_denied"
      ? "Google sign-in was cancelled. Please try again when you are ready."
      : errorParam
      ? `Authentication message: ${errorParam}`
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
    const domEmail = (form.querySelector("#signin-email") as HTMLInputElement | null)?.value || "";
    const domPassword = (form.querySelector("#signin-password") as HTMLInputElement | null)?.value || "";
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
      const data = await res.json();
      if (res.ok) {
        router.push(data.redirectTo || "/portal");
      } else {
        setCustomError(data.error || "Incorrect email or password.");
      }
    } catch {
      setCustomError("Unable to reach authentication server.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name || loading) return;
    setLoading(true);
    clearMessages();

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          conferenceRole,
          affiliation,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setCustomSuccess("Account created. Redirecting...");
        setTimeout(() => {
          router.push(data.redirectTo || "/portal");
        }, 800);
      } else {
        setCustomError(data.error || "Failed to create account.");
      }
    } catch {
      setCustomError("Unable to reach registration server.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || loading) return;
    setLoading(true);
    clearMessages();

    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setOtpSent(true);
        setCustomSuccess(
          data.message || "Verification code sent to your email."
        );
      } else {
        setCustomError(data.error || "Failed to send verification code.");
      }
    } catch {
      setCustomError("Unable to reach authentication server.");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtpCode = async (codeToVerify: string) => {
    if (!email || codeToVerify.length !== 6 || loading) return;
    setLoading(true);
    clearMessages();

    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: codeToVerify }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push(data.redirectTo || "/portal");
      } else {
        setCustomError(data.error || "Invalid verification code.");
      }
    } catch {
      setCustomError("Unable to reach verification server.");
    } finally {
      setLoading(false);
    }
  };

  const currentSlide = SLIDES[slideIdx];

  return (
    <div
      data-no-page-borders="true"
      className="admin-page-root no-page-borders min-h-screen lg:h-dvh w-full flex flex-col lg:flex-row bg-[#F5F9FF] text-slate-900 font-sans antialiased p-3 sm:p-4 gap-3 sm:gap-4 lg:overflow-hidden overflow-y-auto box-border select-none"
    >
      {/* Left Card: Executive Conference Visual */}
      <div className="w-full lg:w-[calc(58%-0.5rem)] xl:w-[calc(60%-0.5rem)] flex flex-col h-[260px] sm:h-[320px] lg:h-full min-h-0 min-w-0 shrink-0">
        <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-md lg:shadow-[0_16px_48px_-12px_rgba(0,102,255,0.18)] border border-[#0066FF]/20 flex flex-col justify-between select-none">
          <div className="absolute inset-0 bg-[#0066FF] overflow-hidden">
            <AnimatePresence initial={false}>
              <motion.img
                key={slideIdx}
                src={currentSlide.image}
                alt={currentSlide.title}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
            </AnimatePresence>

            <div className="absolute inset-x-0 top-0 h-28 sm:h-36 bg-gradient-to-b from-slate-950/75 via-slate-950/35 to-transparent pointer-events-none z-10" />
            <div className="absolute inset-x-0 bottom-0 h-44 sm:h-60 bg-gradient-to-t from-slate-950/80 via-slate-950/40 to-transparent pointer-events-none z-10" />

            <GridPattern
              width={28}
              height={28}
              strokeDasharray="4 2"
              className="absolute -bottom-8 -left-8 size-72 opacity-20 text-white pointer-events-none z-10 hidden sm:block"
            />
          </div>

          {/* Top Brand Bar + 1-Click Live Site Link */}
          <div className="relative z-20 p-4 sm:p-6 flex items-center justify-between gap-3 w-full">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/login/rectangle-logo-white.png"
                alt="HCMUTE Logo"
                className="h-8 sm:h-10 w-auto object-contain drop-shadow-xl shrink-0"
              />
              <div className="hidden sm:flex flex-col border-l border-white/30 pl-3 min-w-0">
                <span className="text-white font-extrabold text-sm tracking-tight leading-none drop-shadow-md">
                  IEEE SMC 2027
                </span>
                <span className="text-blue-100 text-[11px] font-medium tracking-wide mt-1 drop-shadow-sm truncate">
                  Ho Chi Minh City, Vietnam
                </span>
              </div>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-[#0066FF] text-white text-xs font-semibold backdrop-blur-md border border-white/25 transition-colors shrink-0"
            >
              <span>View Live Site</span>
              <ExternalLink className="size-3.5" />
            </Link>
          </div>

          {/* Bottom Typography + Slide Indicators */}
          <div className="relative z-20 px-4 sm:px-6 pb-5 sm:pb-7 flex flex-col items-center text-center w-full max-w-full mt-auto overflow-visible">
            <AnimatePresence mode="wait">
              <motion.p
                key={slideIdx + "-sub"}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="text-white/95 text-xs sm:text-sm font-medium tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] mb-1 max-w-full truncate text-center select-none"
              >
                {currentSlide.subtitle}
              </motion.p>
            </AnimatePresence>

            <div
              className="relative w-full max-w-full flex justify-center items-center py-0.5 overflow-visible"
              style={{
                maskImage:
                  "linear-gradient(to bottom, #000 0%, #000 45%, rgba(0,0,0,0.65) 75%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, #000 0%, #000 45%, rgba(0,0,0,0.65) 75%, transparent 100%)",
              }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={slideIdx}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 1.02 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="w-full max-w-full flex justify-center items-center select-none overflow-visible px-2"
                >
                  <span
                    className="font-black uppercase select-none leading-[1.05] pt-0.5 pb-1.5 whitespace-nowrap text-[32px] sm:text-[46px] lg:text-[clamp(2.25rem,5.4vw,84px)] tracking-[-0.03em] font-sans"
                    style={{
                      background:
                        "linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 35%, #CBD5E1 75%, rgba(255,255,255,0.8) 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      filter:
                        "drop-shadow(0 4px 20px rgba(15, 23, 42, 0.7)) drop-shadow(0 1px 2px rgba(15, 23, 42, 0.35))",
                    }}
                  >
                    {currentSlide.title}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-0.5 mt-2">
              {SLIDES.map((slide, idx) => (
                <button
                  key={slide.title}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Show slide ${idx + 1}`}
                  className="p-1.5 cursor-pointer flex items-center justify-center"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all ${
                      idx === slideIdx
                        ? "w-6 bg-[#0066FF] ring-1 ring-white/70"
                        : "w-1.5 bg-white/45 hover:bg-white/80"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right Card: Authentication & Account Creation */}
      <div className="w-full lg:w-[calc(42%-0.5rem)] xl:w-[calc(40%-0.5rem)] flex flex-col h-auto lg:h-full min-h-0 min-w-0 shrink-0 relative z-20 pb-3 lg:pb-0">
        <div className="relative z-10 flex flex-col justify-center items-center flex-1 min-h-0 rounded-2xl border border-[#0066FF]/15 bg-[#FFFFFF] shadow-sm lg:shadow-[0_12px_40px_rgba(0,102,255,0.06)] p-5 sm:p-7 lg:px-7 lg:py-6 overflow-y-auto">
          <GridPattern
            width={32}
            height={32}
            strokeDasharray="0"
            className="absolute inset-0 size-full stroke-[#0066FF]/10 fill-none opacity-35 [mask-image:radial-gradient(420px_circle_at_center,white,transparent)] pointer-events-none"
          />

          <div className="relative z-20 w-full max-w-[380px] mx-auto my-auto flex flex-col justify-center space-y-3.5">
            {/* Compact Executive Header */}
            <div className="text-center space-y-0.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Admin &amp; Secretariat Console
              </h1>
              <p className="text-xs font-medium text-slate-600">
                IEEE SMC 2027 Operations •{" "}
                <Link href="/login" className="text-[#0066FF] font-semibold hover:underline">
                  Delegate Portal →
                </Link>
              </p>
            </div>

            {/* Unified #0066FF Active Tab Toggle */}
            <div className="grid grid-cols-2 p-1 bg-[#F5F9FF] border border-[#0066FF]/15 rounded-xl text-xs font-semibold">
              {(["signin", "signup"] as const).map((tab) => {
                const active = primaryTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setPrimaryTab(tab);
                      clearMessages();
                    }}
                    className={`relative py-2 rounded-lg transition-colors cursor-pointer ${
                      active
                        ? "text-white font-bold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="login-primary-tab-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[#0066FF] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">
                      {tab === "signin" ? "Sign In" : "Create Account"}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Error & Success Feedback */}
            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-xs leading-relaxed"
              >
                <AlertCircle className="size-4 shrink-0 mt-0.5 text-rose-600" />
                <div>{errorMessage}</div>
              </div>
            )}

            {customSuccess && (
              <div className="flex items-start gap-2 p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs leading-relaxed">
                <CheckCircle2 className="size-4 shrink-0 mt-0.5 text-emerald-600" />
                <div>{customSuccess}</div>
              </div>
            )}

            {/* Google OAuth Button */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={googleLoading || loading}
              className="w-full h-9.5 flex items-center justify-center gap-2.5 px-4 bg-[#FFFFFF] hover:bg-[#F5F9FF] text-slate-900 font-semibold text-xs sm:text-sm rounded-lg border border-slate-200 hover:border-[#0066FF]/30 shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <GoogleLogo className="size-4 shrink-0" />
              <span>{googleLoading ? "Connecting to Google..." : "Continue with Google"}</span>
            </button>

            {/* Divider */}
            <div className="relative flex items-center py-0.5">
              <div className="flex-grow border-t border-slate-200" />
              <span className="flex-shrink mx-3 text-[11px] text-slate-500 font-semibold">
                or use email
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            {/* TAB 1: SIGN IN */}
            {primaryTab === "signin" && (
              <div className="space-y-3">
                {/* Method Switcher: Password vs Email Code */}
                <div className="grid grid-cols-2 gap-1.5 p-0.5 bg-[#F5F9FF] rounded-lg border border-[#0066FF]/15 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setSignInMethod("password");
                      clearMessages();
                    }}
                    className={`py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                      signInMethod === "password"
                        ? "bg-[#0066FF] text-white shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Password
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSignInMethod("otp");
                      clearMessages();
                    }}
                    className={`py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                      signInMethod === "otp"
                        ? "bg-[#0066FF] text-white shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Email Code
                  </button>
                </div>

                {signInMethod === "password" && (
                  <form onSubmit={handlePasswordLogin} className="space-y-3">
                    <div className="space-y-1">
                      <Label htmlFor="signin-email" className="text-xs font-semibold text-slate-900">
                        Email
                      </Label>
                      <div className="relative">
                        <Input
                          id="signin-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@university.edu"
                          className="pl-9 h-9.5 text-xs sm:text-sm bg-[#FFFFFF] border-slate-200 focus-visible:ring-[#0066FF]"
                        />
                        <Mail className="absolute left-3 top-2.75 size-4 text-slate-400 pointer-events-none" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="signin-password" className="text-xs font-semibold text-slate-900">
                          Password
                        </Label>
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="text-[11px] font-semibold text-[#0066FF] hover:text-[#0052CC] hover:underline cursor-pointer flex items-center gap-1"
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
                          placeholder="••••••••"
                          className="pl-9 h-9.5 text-xs sm:text-sm bg-[#FFFFFF] border-slate-200 focus-visible:ring-[#0066FF]"
                        />
                        <KeyRound className="absolute left-3 top-2.75 size-4 text-slate-400 pointer-events-none" />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full h-10 bg-[#0066FF] hover:bg-[#0052CC] text-white font-semibold text-xs sm:text-sm rounded-lg shadow-xs cursor-pointer"
                    >
                      {loading ? "Signing in..." : "Sign In"}
                      <ArrowRight className="size-4 ml-1" />
                    </Button>
                  </form>
                )}

                {signInMethod === "otp" && (
                  <div className="space-y-3">
                    {!otpSent ? (
                      <form onSubmit={handleSendOtp} className="space-y-3">
                        <div className="space-y-1">
                          <Label htmlFor="otp-email" className="text-xs font-semibold text-slate-900">
                            Email
                          </Label>
                          <div className="relative">
                            <Input
                              id="otp-email"
                              type="email"
                              required
                              autoComplete="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="name@university.edu"
                              className="pl-9 h-9.5 text-xs sm:text-sm bg-[#FFFFFF] border-slate-200 focus-visible:ring-[#0066FF]"
                            />
                            <Mail className="absolute left-3 top-2.75 size-4 text-slate-400 pointer-events-none" />
                          </div>
                        </div>

                        <Button
                          type="submit"
                          disabled={loading}
                          className="w-full h-10 bg-[#0066FF] hover:bg-[#0052CC] text-white font-semibold text-xs sm:text-sm rounded-lg shadow-xs cursor-pointer"
                        >
                          {loading ? "Sending code..." : "Send Verification Code"}
                          <ArrowRight className="size-4 ml-1" />
                        </Button>
                      </form>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs text-slate-600">
                          <span className="truncate mr-2">
                            Sent to <strong className="text-slate-900">{email}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setOtpSent(false);
                              clearMessages();
                            }}
                            className="text-[#0066FF] hover:text-[#0052CC] hover:underline cursor-pointer font-bold shrink-0"
                          >
                            Change
                          </button>
                        </div>

                        <div className="space-y-1">
                          <Label htmlFor="otp-code" className="text-xs font-semibold text-slate-900">
                            6-Digit Code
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
                              const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
                              setOtpCode(digits);
                              if (digits.length === 6) {
                                void verifyOtpCode(digits);
                              }
                            }}
                            placeholder="123456"
                            className="h-10 tracking-widest text-center font-bold text-base bg-[#FFFFFF] border-slate-200 focus-visible:ring-[#0066FF]"
                          />
                        </div>

                        <Button
                          type="button"
                          onClick={() => verifyOtpCode(otpCode)}
                          disabled={loading || otpCode.length !== 6}
                          className="w-full h-10 bg-[#0066FF] hover:bg-[#0052CC] text-white font-semibold text-xs sm:text-sm rounded-lg shadow-xs cursor-pointer"
                        >
                          {loading ? "Verifying..." : "Verify & Sign In"}
                        </Button>

                        <div className="text-center">
                          <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={loading}
                            className="text-xs text-slate-600 hover:text-[#0066FF] font-semibold cursor-pointer"
                          >
                            Resend code
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: CREATE ACCOUNT */}
            {primaryTab === "signup" && (
              <form onSubmit={handleSignUp} className="space-y-2.5">
                <div className="space-y-1">
                  <Label htmlFor="signup-name" className="text-xs font-semibold text-slate-900">
                    Full Name
                  </Label>
                  <div className="relative">
                    <Input
                      id="signup-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nguyen Van A"
                      className="pl-9 h-9 text-xs sm:text-sm bg-[#FFFFFF] border-slate-200 focus-visible:ring-[#0066FF]"
                    />
                    <UserIcon className="absolute left-3 top-2.5 size-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="signup-email" className="text-xs font-semibold text-slate-900">
                    Email
                  </Label>
                  <div className="relative">
                    <Input
                      id="signup-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@university.edu"
                      className="pl-9 h-9 text-xs sm:text-sm bg-[#FFFFFF] border-slate-200 focus-visible:ring-[#0066FF]"
                    />
                    <Mail className="absolute left-3 top-2.5 size-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="signup-password" className="text-xs font-semibold text-slate-900">
                      Password
                    </Label>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-[11px] font-semibold text-[#0066FF] hover:text-[#0052CC] hover:underline cursor-pointer flex items-center gap-1"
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
                      placeholder="••••••••"
                      className="pl-9 h-9 text-xs sm:text-sm bg-[#FFFFFF] border-slate-200 focus-visible:ring-[#0066FF]"
                    />
                    <KeyRound className="absolute left-3 top-2.5 size-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-900">
                    Participation Role
                  </Label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "SUBMITTER", label: "Submitter" },
                        { id: "SPEAKER", label: "Speaker" },
                        { id: "ATTENDEE", label: "Attendee" },
                      ] as const
                    ).map((roleOption) => {
                      const active = conferenceRole === roleOption.id;
                      return (
                        <button
                          key={roleOption.id}
                          type="button"
                          onClick={() => setConferenceRole(roleOption.id)}
                          className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold text-center border transition-colors cursor-pointer ${
                            active
                              ? "border-[#0066FF] bg-[#0066FF] hover:bg-[#0052CC] text-white shadow-2xs"
                              : "border-slate-200 text-slate-600 hover:text-slate-900 hover:border-[#0066FF]/30 hover:bg-[#F5F9FF] bg-[#FFFFFF]"
                          }`}
                        >
                          {roleOption.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="signup-affiliation" className="text-xs font-semibold text-slate-900">
                    Affiliation
                  </Label>
                  <div className="relative">
                    <Input
                      id="signup-affiliation"
                      type="text"
                      value={affiliation}
                      onChange={(e) => setAffiliation(e.target.value)}
                      placeholder="HCMUTE, IEEE Member, University"
                      className="pl-9 h-9 text-xs sm:text-sm bg-[#FFFFFF] border-slate-200 focus-visible:ring-[#0066FF]"
                    />
                    <Building2 className="absolute left-3 top-2.5 size-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-10 bg-[#0066FF] hover:bg-[#0052CC] text-white font-semibold text-xs sm:text-sm rounded-lg shadow-xs mt-1 cursor-pointer"
                >
                  <UserPlus className="size-4 mr-1.5" />
                  {loading ? "Creating account..." : "Create Account"}
                </Button>
              </form>
            )}

            {/* Quick Switch Footer */}
            <div className="pt-2 text-center text-xs text-slate-600 border-t border-slate-100">
              {primaryTab === "signin" ? (
                <span>
                  New to IEEE SMC 2027?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setPrimaryTab("signup");
                      clearMessages();
                    }}
                    className="font-bold text-[#0066FF] hover:text-[#0052CC] hover:underline cursor-pointer"
                  >
                    Create account
                  </button>
                </span>
              ) : (
                <span>
                  Already registered?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setPrimaryTab("signin");
                      clearMessages();
                    }}
                    className="font-bold text-[#0066FF] hover:text-[#0052CC] hover:underline cursor-pointer"
                  >
                    Sign in
                  </button>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="admin-page-root min-h-screen flex items-center justify-center bg-[#F5F9FF] p-4 font-sans">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-8 space-y-6">
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="size-12 rounded-xl" />
              <Skeleton className="h-6 w-44 rounded-md" />
              <Skeleton className="h-4 w-60 rounded-md" />
            </div>
            <div className="space-y-4 pt-2">
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          </div>
        </div>
      }
    >
      <AdminLoginForm />
    </React.Suspense>
  );
}
