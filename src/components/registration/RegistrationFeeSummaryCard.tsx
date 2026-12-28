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
    <Card className="sticky top-24 rounded-2xl border-2 border-[#023051]/25 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
        <h3 className="text-base font-bold text-[#023051]">
          Registration Fee Summary
        </h3>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E8EFF5] text-[#023051] border border-[#023051]/25 text-[11px] font-bold">
          <ShieldCheck className="size-3" />
          Early Bird
        </span>
      </div>

      <div className="space-y-2.5 text-sm">
        <div className="flex justify-between gap-2">
          <span className="text-slate-600">Category</span>
          <span className="font-bold text-[#023051] text-right">{categoryLabel}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-600">Base Registration</span>
          <span className="font-semibold text-[#023051] tabular-nums">
            {baseFeeFormatted}
          </span>
        </div>
        {extraPageTotalFormatted && (
          <div className="flex justify-between gap-2">
            <span className="text-slate-600">Extra Pages × {extraPagesCount}</span>
            <span className="font-semibold text-[#023051] tabular-nums">
              {extraPageTotalFormatted}
            </span>
          </div>
        )}
        {extraBanquetTotalFormatted && (
          <div className="flex justify-between gap-2">
            <span className="text-slate-600">
              Extra Banquet × {extraBanquetTickets}
            </span>
            <span className="font-semibold text-[#023051] tabular-nums">
              {extraBanquetTotalFormatted}
            </span>
          </div>
        )}

        <div className="mt-1 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#023051]/20 flex justify-between items-baseline">
          <span className="font-bold text-[#023051]">Total Payable</span>
          <span className="text-xl font-extrabold text-[#023051] tabular-nums">
            {computedTotalFormatted}
          </span>
        </div>
      </div>

      <div className="space-y-2 pt-1">
        <Label className="text-[#023051]">Select Payoo Payment Channel</Label>
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() => onChangePaymentMethod("PAYOO_VIETQR")}
            className={`flex items-center gap-3 p-3 rounded-xl text-left transition-all cursor-pointer ${
              paymentMethod === "PAYOO_VIETQR"
                ? "border-2 border-[#023051] bg-[#E8EFF5]/70 shadow-2xs"
                : "border border-slate-200 bg-white hover:border-[#023051]/40"
            }`}
          >
            <div className="size-8 rounded-lg bg-[#E8EFF5] border border-[#023051]/25 text-[#023051] flex items-center justify-center shrink-0">
              <QrCode className="size-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#023051]">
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
                ? "border-2 border-[#023051] bg-[#E8EFF5]/70 shadow-2xs"
                : "border border-slate-200 bg-white hover:border-[#023051]/40"
            }`}
          >
            <div className="size-8 rounded-lg bg-[#E8EFF5] border border-[#023051]/25 text-[#023051] flex items-center justify-center shrink-0">
              <CreditCard className="size-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#023051]">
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
          className="w-full rounded-xl bg-[#023051] hover:bg-[#03406B] text-white font-bold shadow-xs"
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
          className="w-full rounded-xl border-slate-200 text-[#023051] hover:bg-[#F8FAFC] hover:border-[#023051]/35"
        >
          <ArrowLeft className="size-4" />
          Back to Categories
        </Button>
      </div>
    </Card>
  );
}
