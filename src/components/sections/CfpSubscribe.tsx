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
import { BorderBeam, ViewportReveal } from "@/components/motion/motion-primitives";

export interface CfpSubscribeProps {
  title?: string;
  subtitle?: string;
  buttonLabel?: string;
  successMessage?: string;
}

export function CfpSubscribe({
  title = "Get PaperCept Portal & Deadline Alerts",
  subtitle = "Receive official notifications when the PaperCept submission link opens and ahead of the February 15 and April 08, 2027 CFP deadlines.",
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
    <SectionContainer id="subscribe" fullWidthBg="bg-slate-50" borderBottom={false}>
      <div className="py-8 sm:py-12">
        <ViewportReveal className="relative overflow-hidden rounded-3xl bg-[#07192F] text-white border border-sky-400/20 p-6 sm:p-8 lg:p-10 shadow-xl">
          <BorderBeam size={240} duration={12} colorFrom="#38BDF8" colorTo="#F59E0B" />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-sky-500/15 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/25 text-sky-300 text-[11px] font-bold uppercase tracking-wider">
                <BellRing className="size-3.5" />
                Author Alert Service
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                {title}
              </h3>
              {subtitle && (
                <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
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
                    className="p-4 bg-emerald-500/15 border border-emerald-400/35 rounded-2xl flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                      <div className="text-xs sm:text-sm text-slate-200">
                        <span className="font-bold text-white block text-sm">
                          Alert Subscription Confirmed
                        </span>
                        {successMessage}{" "}
                        <strong className="text-emerald-300">{email}</strong>.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setEmail("");
                      }}
                      className="text-xs font-semibold text-sky-300 hover:text-white underline shrink-0 cursor-pointer"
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
                        className="grow px-4 h-11 bg-white/95 text-slate-950 text-xs sm:text-sm rounded-xl border border-white/20 focus:outline-none focus:ring-2 focus:ring-sky-400 placeholder:text-slate-400 disabled:opacity-60"
                      />
                      <button
                        type="submit"
                        disabled={submitting}
                        className="h-11 px-5 bg-[#115eff] hover:bg-[#0b4be0] text-white font-bold text-xs sm:text-sm rounded-xl transition-colors shrink-0 flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer shadow-md shadow-[#115eff]/30"
                      >
                        {submitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : null}
                        <span>{submitting ? "Saving..." : buttonLabel}</span>
                        {!submitting && <ArrowRight className="w-4 h-4" />}
                      </button>
                    </div>
                    {errorMsg && (
                      <p className="flex items-center gap-1.5 text-xs text-amber-300 font-medium">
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
