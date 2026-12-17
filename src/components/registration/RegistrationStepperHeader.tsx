"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { Badge } from "@/components/ui/badge";

export type RegistrationStep = "TIER" | "INFO" | "PAYMENT";

interface RegistrationStepperHeaderProps {
  currentStep: RegistrationStep;
}

export function RegistrationStepperHeader({
  currentStep,
}: RegistrationStepperHeaderProps) {
  return (
    <div className="bg-white border-b border-[#D4E4F2]">
      <SectionContainer id="reg-header" fullWidthBg="bg-white" borderBottom={false} className="py-7 sm:py-9">
        <div className="max-w-3xl space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#004B87] tracking-tight">
            Conference Registration <span className="text-[#00629B]">IEEE SMC 2027</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#3B5F8A]">
            Ho Chi Minh City, Vietnam · October 6–10, 2027. Complete your registration to receive your delegate code, Payoo checkout, and Visa Support Letter.
          </p>

          <div className="pt-3 grid grid-cols-3 gap-2.5 max-w-xl text-xs sm:text-sm font-bold">
            <div
              className={`flex items-center gap-2 p-2.5 rounded-lg border ${
                currentStep === "TIER"
                  ? "bg-[#EBF4FB] border-[#00629B] text-[#00629B]"
                  : "bg-white border-[#D4E4F2] text-[#52739C]"
              }`}
            >
              <span className="size-5 rounded-full flex items-center justify-center bg-current text-white text-[11px]">
                1
              </span>
              <span className="truncate">Category & Fee</span>
            </div>

            <div
              className={`flex items-center gap-2 p-2.5 rounded-lg border ${
                currentStep === "INFO"
                  ? "bg-[#EBF4FB] border-[#00629B] text-[#00629B]"
                  : "bg-white border-[#D4E4F2] text-[#52739C]"
              }`}
            >
              <span className="size-5 rounded-full flex items-center justify-center bg-current text-white text-[11px]">
                2
              </span>
              <span className="truncate">Delegate Profile</span>
            </div>

            <div
              className={`flex items-center gap-2 p-2.5 rounded-lg border ${
                currentStep === "PAYMENT"
                  ? "bg-[#EBF4FB] border-[#00629B] text-[#00629B]"
                  : "bg-white border-[#D4E4F2] text-[#52739C]"
              }`}
            >
              <span className="size-5 rounded-full flex items-center justify-center bg-current text-white text-[11px]">
                3
              </span>
              <span className="truncate">Payoo Checkout</span>
            </div>
          </div>
        </div>
      </SectionContainer>
    </div>
  );
}
