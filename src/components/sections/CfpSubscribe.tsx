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
    <SectionContainer id="subscribe" fullWidthBg="bg-white">
      <div className="px-4 sm:px-6 py-10 sm:py-12">
        <div className="rounded-xl bg-slate-50 border border-slate-200/90 p-6 sm:p-8 lg:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="lg:col-span-7 space-y-1.5">
            <h3 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-slate-900">
              {title}
            </h3>
            {subtitle && (
              <p className="text-sm sm:text-[15px] text-slate-600 max-w-xl leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          <div className="lg:col-span-5">
            {submitted ? (
              <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div className="text-xs sm:text-sm text-slate-700">
                  <span className="font-bold text-slate-900 block text-sm sm:text-base">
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
                    className="grow px-4 py-2.5 bg-white border border-slate-300 text-slate-900 text-sm rounded-lg focus:outline-none focus:border-[#115eff] placeholder:text-slate-400 min-h-[46px] disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[46px] px-6 py-2.5 bg-[#115eff] hover:bg-[#0b4be0] text-white font-semibold text-sm rounded-lg transition-colors shrink-0 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer shadow-2xs"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : null}
                    <span>{submitting ? "Subscribing..." : buttonLabel}</span>
                    {!submitting && <ArrowRight className="w-4 h-4" />}
                  </button>
                </div>
                {errorMsg && (
                  <p className="flex items-center gap-1.5 text-xs text-rose-600 font-medium">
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
