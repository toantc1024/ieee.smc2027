"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { SPRING_PILL, useMotionSafe } from "@/components/motion/motion-primitives";
import { cn } from "@/lib/utils";

export type RegistrationStep = "TIER" | "INFO" | "PAYMENT";

interface RegistrationStepperHeaderProps {
  currentStep: RegistrationStep;
  title?: string;
  subtitle?: string;
  currency?: "VND" | "USD";
  onChangeCurrency?: (currency: "VND" | "USD") => void;
  onStepSelect?: (step: RegistrationStep) => void;
}

const STEPS: Array<{ id: RegistrationStep; num: number; label: string }> = [
  { id: "TIER", num: 1, label: "Category & Rate" },
  { id: "INFO", num: 2, label: "Delegate Profile" },
  { id: "PAYMENT", num: 3, label: "Checkout" },
];

export function RegistrationStepperHeader({
  currentStep,
  title,
  subtitle,
  currency,
  onChangeCurrency,
  onStepSelect,
}: RegistrationStepperHeaderProps) {
  const motionSafe = useMotionSafe();
  const activeIdx = STEPS.findIndex((s) => s.id === currentStep);
  const displayTitle = title || "Online Registration Checkout";

  return (
    <div className="bg-white border-b border-slate-200/80">
      <SectionContainer
        id="reg-header"
        fullWidthBg="bg-white"
        borderBottom={false}
        className="py-3.5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Left: Clean Portal Heading */}
          <div className="flex items-center justify-between lg:justify-start gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#023051] tracking-tight">
                {displayTitle}
              </h2>
              {subtitle && (
                <p className="text-xs text-slate-600 mt-0.5">{subtitle}</p>
              )}
            </div>
            <Link
              href="/portal"
              className="lg:hidden inline-flex items-center gap-1 text-xs font-bold text-[#023051] hover:text-[#03406B] hover:underline transition-colors whitespace-nowrap"
            >
              <span>View Delegate Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Center: 3-Step Interactive Stepper Pills */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs font-bold">
            {STEPS.map((step, idx) => {
              const isActive = step.id === currentStep;
              const isCompleted = idx < activeIdx;
              const isClickable = Boolean(isCompleted && onStepSelect);

              const pillContent = (
                <>
                  <span
                    className={cn(
                      "size-5 rounded-full flex items-center justify-center text-[11px] font-extrabold tabular-nums shrink-0",
                      isActive
                        ? "bg-white text-[#023051]"
                        : isCompleted
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-200 text-[#023051]"
                    )}
                  >
                    {isCompleted ? <Check className="w-3 h-3" /> : step.num}
                  </span>
                  <span className="whitespace-nowrap">{step.label}</span>
                </>
              );

              const pillClasses = cn(
                "inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border transition-colors",
                isActive
                  ? "bg-[#023051] border-[#023051] text-white shadow-2xs"
                  : isCompleted
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-slate-50 border-slate-200 text-slate-500",
                isClickable && "cursor-pointer hover:bg-emerald-100/80"
              );

              return (
                <React.Fragment key={step.id}>
                  {isClickable ? (
                    <button
                      type="button"
                      onClick={() => onStepSelect?.(step.id)}
                      className={pillClasses}
                    >
                      {pillContent}
                    </button>
                  ) : (
                    <div className={pillClasses}>{pillContent}</div>
                  )}
                  {idx < STEPS.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Right: Currency Toggle & View Delegate Portal Link */}
          <div className="flex items-center justify-between lg:justify-end gap-3 shrink-0">
            {currency && onChangeCurrency && (
              <div className="inline-flex items-center bg-[#F8FAFC] border border-[#023051]/25 rounded-xl p-0.5 text-xs font-bold">
                {(["USD", "VND"] as const).map((curr) => {
                  const active = currency === curr;
                  return (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => onChangeCurrency(curr)}
                      className={`relative px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                        active ? "text-white" : "text-slate-600 hover:text-[#023051]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId={motionSafe ? "reg-header-currency-pill" : undefined}
                          transition={SPRING_PILL}
                          className="absolute inset-0 rounded-lg bg-[#023051] shadow-2xs"
                        />
                      )}
                      <span className="relative z-10">{curr}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <Link
              href="/portal"
              className="hidden lg:inline-flex items-center gap-1 text-xs font-bold text-[#023051] hover:text-[#03406B] hover:underline transition-colors whitespace-nowrap"
            >
              <span>View Delegate Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </SectionContainer>
    </div>
  );
}
