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
  buttonLabel = "Subscribe",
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
    <SectionContainer id="subscribe" fullWidthBg="bg-slate-50" borderBottom={false}>
      <div className="py-8 sm:py-11">
        <ViewportReveal className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#023051] text-white text-[11px] font-bold uppercase tracking-wider">
                <BellRing className="size-3.5" />
                Author Alert Service
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#023051]">
                {title}
              </h3>
              {subtitle && (
                <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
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
                    className="p-4 bg-slate-50 text-[#023051] border border-slate-200 rounded-xl flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#023051] shrink-0 mt-0.5" />
                      <div className="text-xs sm:text-sm text-slate-600">
                        <span className="font-extrabold text-[#023051] block text-sm">
                          Alert Subscription Confirmed
                        </span>
                        {successMessage}{" "}
                        <strong className="text-[#023051]">{email}</strong>.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setEmail("");
                      }}
                      className="text-xs font-bold text-[#023051] hover:text-[#03406B] underline shrink-0 cursor-pointer"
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
                        id="cfp-subscribe-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        aria-label="Email address for conference updates"
                        disabled={submitting}
                        placeholder="author@university.edu"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errorMsg) setErrorMsg(null);
                        }}
                        className="grow px-4 h-11 bg-white text-[#023051] text-xs sm:text-sm rounded-xl border border-slate-300 focus:border-[#023051] focus:outline-none focus:ring-2 focus:ring-[#023051]/15 placeholder:text-slate-400 disabled:opacity-60 transition-colors"
                      />
                      <button
                        type="submit"
                        disabled={submitting}
                        className="h-11 px-5 bg-[#023051] hover:bg-[#03406B] text-white font-bold text-xs sm:text-sm rounded-xl transition-colors shrink-0 flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer shadow-xs whitespace-nowrap"
                      >
                        {submitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : null}
                        <span>{submitting ? "Saving..." : buttonLabel}</span>
                        {!submitting && <ArrowRight className="w-4 h-4" />}
                      </button>
                    </div>
                    {errorMsg && (
                      <p className="flex items-center gap-1.5 text-xs text-red-700 font-semibold bg-red-50 px-3 py-1.5 rounded-lg border border-red-200">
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
