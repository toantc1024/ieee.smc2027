"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CheckCircle2,
  ArrowRight,
  Loader2,
  AlertCircle,
  BellRing,
} from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { ViewportReveal } from "@/components/motion/motion-primitives";

export interface CfpSubscribeProps {
  title?: string;
  subtitle?: string;
  buttonLabel?: string;
  successMessage?: string;
}

export function CfpSubscribe({
  title = "Get Papercept Portal & Deadline Alerts",
  subtitle = "Receive instant alerts when the Papercept submission link goes live and reminders ahead of the Feb 15 and Apr 08, 2027 CFP deadlines.",
  buttonLabel = "Notify Me",
  successMessage = "Milestone alerts will be sent to",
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
    <SectionContainer id="subscribe" fullWidthBg="bg-[#F4F8FF]" borderBottom={false}>
      <div className="py-7 sm:py-10">
        <ViewportReveal className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0052CC] via-[#0066FF] to-[#0284C7] text-white border border-[#0066FF]/30 p-6 sm:p-8 lg:p-10 shadow-xl shadow-[#0066FF]/15">
          {/* Subtle HCM-UTE Flower Watermark */}
          <img
            src="/assets/flower-ute-white.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-14 -bottom-16 w-64 sm:w-80 opacity-[0.12] object-contain"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-16 -top-20 size-64 rounded-full bg-white/15 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-[11px] font-bold uppercase tracking-wider">
                <BellRing className="size-3.5" />
                Author Alert Service
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                {title}
              </h3>
              {subtitle && (
                <p className="text-xs sm:text-sm text-white/90 max-w-xl leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>

            <div className="lg:col-span-5">
              <AnimatePresence mode="wait" initial={false}>
                {submitted ? (
                  <motion.div
                    key="confirmed"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="p-4 bg-white text-slate-900 border border-white rounded-2xl shadow-md flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#0066FF] shrink-0 mt-0.5" />
                      <div className="text-xs sm:text-sm text-slate-600">
                        <span className="font-extrabold text-slate-900 block text-sm">
                          Alert Subscription Confirmed
                        </span>
                        {successMessage}{" "}
                        <strong className="text-[#0066FF]">{email}</strong>.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setEmail("");
                      }}
                      className="text-xs font-bold text-[#0066FF] hover:text-[#0052CC] underline shrink-0 cursor-pointer"
                    >
                      Change
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    onSubmit={handleSubmit}
                    className="space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="email"
                        required
                        aria-label="Email address for conference updates"
                        disabled={submitting}
                        placeholder="author@university.edu"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errorMsg) setErrorMsg(null);
                        }}
                        className="grow px-4 h-11 bg-white text-slate-900 text-xs sm:text-sm rounded-xl border border-white/90 shadow-xs focus:outline-none focus:ring-2 focus:ring-white placeholder:text-slate-400 disabled:opacity-60"
                      />
                      <button
                        type="submit"
                        disabled={submitting}
                        className="h-11 px-5 bg-white hover:bg-[#F4F8FF] text-[#0066FF] font-extrabold text-xs sm:text-sm rounded-xl transition-colors shrink-0 flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer shadow-md"
                      >
                        {submitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : null}
                        <span>{submitting ? "Saving..." : buttonLabel}</span>
                        {!submitting && <ArrowRight className="w-4 h-4" />}
                      </button>
                    </div>
                    {errorMsg && (
                      <p className="flex items-center gap-1.5 text-xs text-white font-semibold bg-white/15 px-3 py-1.5 rounded-lg border border-white/25">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errorMsg}</span>
                      </p>
                    )}
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </ViewportReveal>
      </div>
    </SectionContainer>
  );
}

export default CfpSubscribe;
