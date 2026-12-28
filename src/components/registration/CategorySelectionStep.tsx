"use client";

import React from "react";
import { motion } from "motion/react";
import { CheckCircle2, Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  REGISTRATION_FEES,
  FeeTier,
  formatVND,
  formatUSD,
} from "@/lib/conference-registration";
import {
  SPRING_PILL,
  SPRING_LIFT,
  useMotionSafe,
} from "@/components/motion/motion-primitives";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

interface CategorySelectionStepProps {
  selectedTier: FeeTier["id"];
  currency: "VND" | "USD";
  tiers?: FeeTier[];
  heading?: string;
  subheading?: string;
  continueLabel?: string;
  footerNote?: string;
  hideHeader?: boolean;
  onSelectTier: (tier: FeeTier["id"]) => void;
  onChangeCurrency: (currency: "VND" | "USD") => void;
  onNext: () => void;
}

export function CategorySelectionStep({
  selectedTier,
  currency,
  tiers,
  heading = "1. Select Delegate Category",
  subheading,
  continueLabel = "Continue to Delegate Details",
  footerNote,
  hideHeader = false,
  onSelectTier,
  onChangeCurrency,
  onNext,
}: CategorySelectionStepProps) {
  const motionSafe = useMotionSafe();
  const tierList = Array.isArray(tiers)
    ? tiers
    : (Object.values(REGISTRATION_FEES) as FeeTier[]);

  return (
    <div className="space-y-5">
      {!hideHeader && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg sm:text-xl font-extrabold text-[#023051] tracking-tight">
                {heading}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E8EFF5] text-[#023051] border border-[#023051]/25 text-xs font-bold">
                Early Bird • Closes Jul 05
              </span>
            </div>
            {subheading && (
              <p className="text-sm sm:text-base text-slate-600 mt-1">{subheading}</p>
            )}
          </div>

          <div className="inline-flex items-center bg-white border border-[#023051]/25 rounded-xl p-1 text-xs font-bold self-start sm:self-auto shadow-2xs">
            {(["USD", "VND"] as const).map((curr) => {
              const active = currency === curr;
              return (
                <button
                  key={curr}
                  type="button"
                  onClick={() => onChangeCurrency(curr)}
                  className={`relative px-3.5 py-1.5 rounded-lg cursor-pointer transition-colors ${
                    active ? "text-white" : "text-slate-600 hover:text-[#023051]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={motionSafe ? "reg-currency-pill" : undefined}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-lg bg-[#023051] shadow-2xs"
                    />
                  )}
                  <span className="relative z-10">{curr}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {tierList.map((tier, idx) => {
          const isSelected = selectedTier === tier.id;
          const isSmcsMember = tier.id === "IEEE_MEMBER" || tier.id === "AUTHOR";

          return (
            <motion.div
              key={`${tier.id}-${idx}`}
              {...subItemAttr(["tiers", idx])}
              whileHover={motionSafe ? { y: -3 } : undefined}
              transition={SPRING_LIFT}
              onClick={() => onSelectTier(tier.id)}
              className={`relative rounded-2xl p-5 cursor-pointer transition-all flex flex-col bg-white border-2 ${
                isSelected
                  ? "border-[#023051] ring-4 ring-[#023051]/10 shadow-md"
                  : "border-slate-200/90 hover:border-[#023051]/50 shadow-2xs"
              }`}
            >
              {/* Fixed-height header + description so price dividers align pixel-for-pixel across all 4 cards */}
              <div>
                <div className="h-6 flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                      isSelected
                        ? "bg-[#E8EFF5] text-[#023051] border-[#023051]/30"
                        : isSmcsMember
                          ? "bg-[#E8EFF5]/75 text-[#023051] border-[#023051]/20"
                          : "bg-slate-100 text-[#023051] border-slate-200"
                    }`}
                  >
                    {tier.badge}
                  </span>
                  {isSelected && (
                    <CheckCircle2 className="size-5 text-[#023051] shrink-0" />
                  )}
                </div>

                <h3 className="text-base sm:text-[17px] leading-snug font-bold text-[#023051] min-h-[44px] mb-1.5">
                  {tier.label}
                </h3>
                <p className="text-[13.5px] text-slate-600 leading-relaxed min-h-[58px] mb-4">
                  {tier.description}
                </p>
              </div>

              {/* Horizontally aligned price divider & rate */}
              <div className="pt-3.5 border-t border-slate-200/80 mb-3.5">
                <div
                  className={`text-2xl font-extrabold tabular-nums tracking-tight ${
                    isSelected ? "text-[#023051]" : "text-[#023051]"
                  }`}
                >
                  {currency === "VND"
                    ? formatVND(Number(tier.vnd) || 0)
                    : formatUSD(Number(tier.usd) || 0)}
                </div>
                <div className="text-xs sm:text-[13px] text-slate-500 font-medium tabular-nums mt-0.5">
                  Approx.{" "}
                  {currency === "VND"
                    ? formatUSD(Number(tier.usd) || 0)
                    : formatVND(Number(tier.vnd) || 0)}
                </div>
              </div>

              <ul className="space-y-1.5 text-[13.5px] text-[#023051]/95 flex-1">
                {(tier.features || []).map((perk: string, i: number) => (
                  <li
                    key={i}
                    {...subItemAttr(["tiers", idx, "features", i])}
                    className="flex items-start gap-2"
                  >
                    <Check className="size-3.5 text-[#023051] shrink-0 mt-0.5" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        {footerNote !== undefined ? (
          <p className="text-[13.5px] font-medium text-slate-600">{footerNote}</p>
        ) : (
          <p className="text-[13.5px] font-medium text-slate-600">
            Early Bird rates active through{" "}
            <strong className="font-bold text-[#023051]">July 05, 2027</strong> •
            Includes IEEE Xplore® proceedings, kit &amp; official receipt
          </p>
        )}
        <Button
          type="button"
          variant="default"
          size="lg"
          onClick={onNext}
          className="rounded-xl px-6 bg-[#023051] hover:bg-[#03406B] text-white font-bold shadow-sm self-end sm:self-auto"
        >
          {continueLabel}
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
