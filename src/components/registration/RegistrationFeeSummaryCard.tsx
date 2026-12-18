"use client";

import React from "react";
import { QrCode, CreditCard, ArrowRight, ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

interface RegistrationFeeSummaryCardProps {
  categoryLabel: string;
  baseFeeFormatted: string;
  extraPagesCount: number;
  extraPageTotalFormatted: string | null;
  extraBanquetTickets: number;
  extraBanquetTotalFormatted: string | null;
  computedTotalFormatted: string;
  paymentMethod: "PAYOO_VIETQR" | "PAYOO_CARD";
  loading: boolean;
  onChangePaymentMethod: (method: "PAYOO_VIETQR" | "PAYOO_CARD") => void;
  onBack: () => void;
}

export function RegistrationFeeSummaryCard({
  categoryLabel,
  baseFeeFormatted,
  extraPagesCount,
  extraPageTotalFormatted,
  extraBanquetTickets,
  extraBanquetTotalFormatted,
  computedTotalFormatted,
  paymentMethod,
  loading,
  onChangePaymentMethod,
  onBack,
}: RegistrationFeeSummaryCardProps) {
  return (
    <Card className="sticky top-24 rounded-2xl border-2 border-[#0066FF]/25 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
        <h3 className="text-base font-bold text-[#0F172A]">
          Registration Fee Summary
        </h3>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EBF3FF] text-[#0066FF] border border-[#0066FF]/25 text-[11px] font-bold">
          <ShieldCheck className="size-3" />
          Early Bird
        </span>
      </div>

      <div className="space-y-2.5 text-sm">
        <div className="flex justify-between gap-2">
          <span className="text-slate-600">Category</span>
          <span className="font-bold text-[#0F172A] text-right">{categoryLabel}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-600">Base Registration</span>
          <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
            {baseFeeFormatted}
          </span>
        </div>
        {extraPageTotalFormatted && (
          <div className="flex justify-between gap-2">
            <span className="text-slate-600">Extra Pages × {extraPagesCount}</span>
            <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
              {extraPageTotalFormatted}
            </span>
          </div>
        )}
        {extraBanquetTotalFormatted && (
          <div className="flex justify-between gap-2">
            <span className="text-slate-600">
              Extra Banquet × {extraBanquetTickets}
            </span>
            <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
              {extraBanquetTotalFormatted}
            </span>
          </div>
        )}

        <div className="mt-1 p-3.5 rounded-xl bg-[#F5F9FF] border border-[#0066FF]/20 flex justify-between items-baseline">
          <span className="font-bold text-[#0F172A]">Total Payable</span>
          <span className="text-xl font-extrabold font-mono text-[#0066FF] tabular-nums">
            {computedTotalFormatted}
          </span>
        </div>
      </div>

      <div className="space-y-2 pt-1">
        <Label className="text-[#0F172A]">Select Payoo Payment Channel</Label>
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() => onChangePaymentMethod("PAYOO_VIETQR")}
            className={`flex items-center gap-3 p-3 rounded-xl text-left transition-all cursor-pointer ${
              paymentMethod === "PAYOO_VIETQR"
                ? "border-2 border-[#0066FF] bg-[#EBF3FF]/70 shadow-2xs"
                : "border border-slate-200 bg-white hover:border-[#0066FF]/40"
            }`}
          >
            <div className="size-8 rounded-lg bg-[#EBF3FF] border border-[#0066FF]/25 text-[#0066FF] flex items-center justify-center shrink-0">
              <QrCode className="size-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#0F172A]">
                Payoo Dynamic VietQR
              </p>
              <p className="text-[11px] text-slate-600">
                Instant NAPAS 24/7 bank transfer
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onChangePaymentMethod("PAYOO_CARD")}
            className={`flex items-center gap-3 p-3 rounded-xl text-left transition-all cursor-pointer ${
              paymentMethod === "PAYOO_CARD"
                ? "border-2 border-[#0066FF] bg-[#EBF3FF]/70 shadow-2xs"
                : "border border-slate-200 bg-white hover:border-[#0066FF]/40"
            }`}
          >
            <div className="size-8 rounded-lg bg-[#EBF3FF] border border-[#0066FF]/25 text-[#0066FF] flex items-center justify-center shrink-0">
              <CreditCard className="size-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#0F172A]">
                Payoo International Card
              </p>
              <p className="text-[11px] text-slate-600">
                Visa, Mastercard, JCB, UnionPay
              </p>
            </div>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-1">
        <Button
          type="submit"
          variant="default"
          size="lg"
          disabled={loading}
          className="w-full rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white font-bold shadow-xs"
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Submitting Registration...
            </>
          ) : (
            <>
              Proceed to Payoo Checkout
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="w-full rounded-xl border-slate-200 text-[#0F172A] hover:bg-[#F5F9FF] hover:border-[#0066FF]/35"
        >
          <ArrowLeft className="size-4" />
          Back to Categories
        </Button>
      </div>
    </Card>
  );
}
