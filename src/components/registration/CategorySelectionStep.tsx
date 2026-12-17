"use client";

import React from "react";
import { CheckCircle2, Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  REGISTRATION_FEES,
  FeeTier,
  formatVND,
  formatUSD,
} from "@/lib/conference-registration";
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
  subheading = "Registration fees cover technical sessions, proceedings, delegate kit, and gala banquet.",
  continueLabel = "Continue to Delegate Details",
  onSelectTier,
  onChangeCurrency,
  onNext,
}: CategorySelectionStepProps) {
  const tierList =
    Array.isArray(tiers) && tiers.length > 0
      ? tiers
      : (Object.values(REGISTRATION_FEES) as FeeTier[]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#004B87]">
            {heading}
          </h2>
          {subheading && <p className="text-xs sm:text-sm text-[#3B5F8A]">{subheading}</p>}
        </div>

        <div className="inline-flex items-center bg-white border border-[#BFD5EA] rounded-md p-0.5 text-xs font-bold self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onChangeCurrency("VND")}
            className={`px-3 py-1.5 rounded cursor-pointer transition-colors ${
              currency === "VND"
                ? "bg-[#00629B] text-white"
                : "text-[#3B5F8A] hover:text-[#004B87]"
            }`}
          >
            VND
          </button>
          <button
            type="button"
            onClick={() => onChangeCurrency("USD")}
            className={`px-3 py-1.5 rounded cursor-pointer transition-colors ${
              currency === "USD"
                ? "bg-[#00629B] text-white"
                : "text-[#3B5F8A] hover:text-[#004B87]"
            }`}
          >
            USD
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {tierList.map((tier, idx) => {
          const isSelected = selectedTier === tier.id;

          return (
            <div
              key={tier.id || idx}
              {...subItemAttr(["tiers", idx])}
              onClick={() => onSelectTier(tier.id)}
              className={`relative rounded-lg border p-5 cursor-pointer transition-all flex flex-col justify-between ${
                isSelected
                  ? "border-[#00629B] bg-white ring-2 ring-[#00629B]/15"
                  : "border-[#D4E4F2] bg-white hover:border-[#00629B]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <Badge variant={isSelected ? "default" : "ute"}>
                    {tier.badge}
                  </Badge>
                  {isSelected && <CheckCircle2 className="size-4.5 text-[#00629B]" />}
                </div>

                <h3 className="text-base font-bold text-[#004B87] mb-1">
                  {tier.label}
                </h3>
                <p className="text-xs text-[#3B5F8A] mb-4">{tier.description}</p>
              </div>

              <div>
                <div className="pt-3 border-t border-[#E6F0FA] mb-3.5">
                  <div className="text-xl sm:text-2xl font-extrabold text-[#004B87] tabular-nums">
                    {currency === "VND"
                      ? formatVND(Number(tier.vnd) || 0)
                      : formatUSD(Number(tier.usd) || 0)}
                  </div>
                  <div className="text-xs text-[#52739C] font-medium tabular-nums">
                    Equivalent to{" "}
                    {currency === "VND"
                      ? formatUSD(Number(tier.usd) || 0)
                      : formatVND(Number(tier.vnd) || 0)}
                  </div>
                </div>

                <ul className="space-y-1.5 text-xs text-[#2A4D77]">
                  {(tier.features || []).map((perk: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="size-3.5 text-[#00629B] shrink-0 mt-0.5" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end pt-1">
        <Button type="button" variant="default" size="lg" onClick={onNext}>
          {continueLabel}
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
