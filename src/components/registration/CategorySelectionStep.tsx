"use client";

import React from "react";
import { motion } from "motion/react";
import { CheckCircle2, Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  REGISTRATION_FEES,
  FeeTier,
  formatVND,
  formatUSD,
} from "@/lib/conference-registration";
import { SPRING_PILL, SPRING_LIFT, useMotionSafe } from "@/components/motion/motion-primitives";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

interface CategorySelectionStepProps {
  selectedTier: FeeTier["id"];
  currency: "VND" | "USD";
  tiers?: FeeTier[];
  heading?: string;
  subheading?: string;
  continueLabel?: string;
  onSelectTier: (tier: FeeTier["id"]) => void;
  onChangeCurrency: (currency: "VND" | "USD") => void;
  onNext: () => void;
}

export function CategorySelectionStep({
  selectedTier,
  currency,
  tiers,
  heading = "1. Select Delegate Category",
  subheading = "Early-bird fees include technical sessions, IEEE Xplore proceedings, delegate kit, and gala banquet.",
  continueLabel = "Continue to Delegate Details",
  onSelectTier,
  onChangeCurrency,
  onNext,
}: CategorySelectionStepProps) {
  const motionSafe = useMotionSafe();
  const tierList =
    Array.isArray(tiers) && tiers.length > 0
      ? tiers
      : (Object.values(REGISTRATION_FEES) as FeeTier[]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
            {heading}
          </h2>
          {subheading && (
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{subheading}</p>
          )}
        </div>

        <div className="inline-flex items-center bg-slate-100 border border-slate-200 rounded-xl p-1 text-xs font-bold self-start sm:self-auto">
          {(["USD", "VND"] as const).map((curr) => {
            const active = currency === curr;
            return (
              <button
                key={curr}
                type="button"
                onClick={() => onChangeCurrency(curr)}
                className={`relative px-3.5 py-1.5 rounded-lg cursor-pointer transition-colors ${
                  active ? "text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={motionSafe ? "reg-currency-pill" : undefined}
                    transition={SPRING_PILL}
                    className="absolute inset-0 rounded-lg bg-[#00629B] shadow-xs"
                  />
                )}
                <span className="relative z-10">{curr}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {tierList.map((tier, idx) => {
          const isSelected = selectedTier === tier.id;

          return (
            <motion.div
              key={tier.id || idx}
              {...subItemAttr(["tiers", idx])}
              whileHover={motionSafe ? { y: -3 } : undefined}
              transition={SPRING_LIFT}
              onClick={() => onSelectTier(tier.id)}
              className={`relative rounded-2xl border p-5 cursor-pointer transition-all flex flex-col justify-between ${
                isSelected
                  ? "border-[#00629B] bg-white ring-2 ring-[#00629B]/20 shadow-md"
                  : "border-slate-200 bg-white hover:border-[#00629B]/50 shadow-xs"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <Badge variant={isSelected ? "default" : "ute"}>
                    {tier.badge}
                  </Badge>
                  {isSelected && (
                    <CheckCircle2 className="size-5 text-[#00629B]" />
                  )}
                </div>

                <h3 className="text-base font-bold text-slate-900 mb-1">
                  {tier.label}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {tier.description}
                </p>
              </div>

              <div>
                <div className="pt-3.5 border-t border-slate-100 mb-3.5">
                  <div className="text-2xl font-extrabold text-slate-900 tabular-nums tracking-tight">
                    {currency === "VND"
                      ? formatVND(Number(tier.vnd) || 0)
                      : formatUSD(Number(tier.usd) || 0)}
                  </div>
                  <div className="text-xs text-slate-500 font-medium tabular-nums mt-0.5">
                    Approx.{" "}
                    {currency === "VND"
                      ? formatUSD(Number(tier.usd) || 0)
                      : formatVND(Number(tier.vnd) || 0)}
                  </div>
                </div>

                <ul className="space-y-1.5 text-xs text-slate-700">
                  {(tier.features || []).map((perk: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="size-3.5 text-[#00629B] shrink-0 mt-0.5" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="flex justify-end pt-1">
        <Button
          type="button"
          variant="default"
          size="lg"
          onClick={onNext}
          className="rounded-xl px-6 shadow-sm"
        >
          {continueLabel}
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
