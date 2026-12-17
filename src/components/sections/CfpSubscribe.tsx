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
  subtitle = "Subscribe for official notifications on submission deadlines, keynote speakers, and registration milestones.",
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
      <div className="py-6 sm:py-8">
        <div className="rounded-lg bg-[#EBF4FB] border border-[#BFD5EA] p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-1">
            <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[#004B87]">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#2A4D77] max-w-xl leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          <div className="lg:col-span-5">
            {submitted ? (
              <div className="p-3.5 bg-white border border-[#00629B] rounded-md flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#00629B] shrink-0" />
                <div className="text-xs sm:text-sm text-[#2A4D77]">
                  <span className="font-bold text-[#004B87] block text-sm">
                    Subscription Confirmed
                  </span>
                  {successMessage} <em>{email}</em>.
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    required
                    aria-label="Email address for conference updates"
                    disabled={submitting}
                    placeholder="Enter your email address..."
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    className="grow px-3.5 h-10 bg-white border border-[#BFD5EA] text-[#004B87] text-xs sm:text-sm rounded-md focus:outline-none focus:border-[#00629B] placeholder:text-[#7B99BD] disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-10 px-5 bg-[#00629B] hover:bg-[#004F7C] text-white font-semibold text-xs sm:text-sm rounded-md transition-colors shrink-0 flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : null}
                    <span>{submitting ? "Subscribing..." : buttonLabel}</span>
                    {!submitting && <ArrowRight className="w-3.5 h-3.5" />}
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
