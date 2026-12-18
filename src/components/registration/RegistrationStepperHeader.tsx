"use client";

import React from "react";
import { Check } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { cn } from "@/lib/utils";

export type RegistrationStep = "TIER" | "INFO" | "PAYMENT";

interface RegistrationStepperHeaderProps {
  currentStep: RegistrationStep;
}

const STEPS: Array<{ id: RegistrationStep; num: number; label: string }> = [
  { id: "TIER", num: 1, label: "Category & Rate" },
  { id: "INFO", num: 2, label: "Delegate Profile" },
  { id: "PAYMENT", num: 3, label: "Checkout" },
];

export function RegistrationStepperHeader({
  currentStep,
}: RegistrationStepperHeaderProps) {
  const activeIdx = STEPS.findIndex((s) => s.id === currentStep);

  return (
    <div className="bg-white border-b border-slate-200/80">
      <SectionContainer
        id="reg-header"
        fullWidthBg="bg-white"
        borderBottom={false}
        className="py-7 sm:py-9"
      >
        <div className="max-w-3xl space-y-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Conference Registration <span className="text-[#115eff]">IEEE SMC 2027</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            October 6–10, 2027 • Sheraton Saigon Grand Opera Hotel, Ho Chi Minh City
          </p>

          <div className="pt-2 grid grid-cols-3 gap-2.5 max-w-xl text-xs sm:text-sm font-bold">
            {STEPS.map((step, idx) => {
              const isActive = step.id === currentStep;
              const isCompleted = idx < activeIdx;
              return (
                <div
                  key={step.id}
                  className={cn(
                    "flex items-center gap-2 p-2.5 rounded-xl border transition-colors",
                    isActive
                      ? "bg-[#115eff] border-[#115eff] text-white shadow-sm shadow-[#115eff]/20"
                      : isCompleted
                        ? "bg-emerald-50/80 border-emerald-200 text-emerald-800"
                        : "bg-slate-50 border-slate-200 text-slate-500"
                  )}
                >
                  <span
                    className={cn(
                      "size-5.5 rounded-full flex items-center justify-center text-[11px] font-mono font-extrabold shrink-0",
                      isActive
                        ? "bg-white text-[#115eff]"
                        : isCompleted
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-200 text-slate-700"
                    )}
                  >
                    {isCompleted ? <Check className="w-3 h-3" /> : step.num}
                  </span>
                  <span className="truncate">{step.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </SectionContainer>
    </div>
  );
}
