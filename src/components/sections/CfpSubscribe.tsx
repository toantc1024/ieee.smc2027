"use client";

import React, { useState } from "react";
import { CheckCircle2, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";

export interface CfpSubscribeProps {
  title?: string;
  subtitle?: string;
  buttonLabel?: string;
  successMessage?: string;
}

export function CfpSubscribe({
  title = "Receive CFP Updates & Deadline Alerts",
  subtitle = "Subscribe for official alerts on submission deadlines, keynote announcements, and registration milestones.",
  buttonLabel = "Subscribe",
  successMessage = "You will receive IEEE SMC 2027 milestone alerts at",
}: CfpSubscribeProps) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, source: "cfp_banner" }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(json?.error || "Unable to complete subscription.");
        return;
      }
      setSubmitted(true);
    } catch {
      setErrorMsg("Network error. Please try again shortly.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SectionContainer
      id="subscribe"
      fullWidthBg="bg-[#061A33] text-white"
      borderColor="border-white/12"
    >
      <div className="px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="w-8 h-[2px] bg-sky-400" />
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-sky-300">
              Official Dispatch
            </p>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-white">
              {title}
            </h3>
            {subtitle && (
              <p className="text-sm sm:text-[15px] text-slate-300 max-w-xl leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          <div className="lg:col-span-5">
            {submitted ? (
              <div className="p-5 bg-white/[0.07] border border-white/18 rounded-[4px] flex items-center gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <div className="text-xs sm:text-sm text-slate-200">
                  <span className="font-bold text-white block text-sm sm:text-base">
                    Subscription Confirmed
                  </span>
                  {successMessage} <em>{email}</em>.
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-2.5">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="email"
                    required
                    aria-label="Email address for conference updates"
                    disabled={submitting}
                    placeholder="Enter your institutional email..."
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    className="grow px-4 py-2.5 bg-white/[0.07] border border-white/20 text-white text-sm rounded-[4px] focus:outline-none focus:border-sky-400 focus:bg-white/[0.11] placeholder:text-slate-400 min-h-[46px] disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[46px] px-6 py-2.5 bg-[#115eff] hover:bg-[#0b4be0] text-white font-semibold text-sm rounded-[4px] transition-colors shrink-0 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : null}
                    <span>{submitting ? "Subscribing..." : buttonLabel}</span>
                    {!submitting && <ArrowRight className="w-4 h-4" />}
                  </button>
                </div>
                {errorMsg && (
                  <p className="flex items-center gap-1.5 text-xs text-rose-200 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errorMsg}</span>
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}
