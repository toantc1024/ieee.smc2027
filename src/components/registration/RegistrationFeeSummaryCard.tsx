"use client";

import React from "react";
import { QrCode, CreditCard, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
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
    <Card className="sticky top-24 border-[#D4E4F2]">
      <h3 className="text-base font-bold text-[#004B87] border-b border-[#E6F0FA] pb-3">
        Registration Fee Summary
      </h3>

      <div className="space-y-2.5 text-sm">
        <div className="flex justify-between">
          <span className="text-[#52739C]">Category</span>
          <span className="font-bold text-[#004B87]">{categoryLabel}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#52739C]">Base Registration</span>
          <span className="font-semibold text-[#2A4D77]">{baseFeeFormatted}</span>
        </div>
        {extraPageTotalFormatted && (
          <div className="flex justify-between">
            <span className="text-[#52739C]">Extra Pages × {extraPagesCount}</span>
            <span className="font-semibold text-[#2A4D77]">
              {extraPageTotalFormatted}
            </span>
          </div>
        )}
        {extraBanquetTotalFormatted && (
          <div className="flex justify-between">
            <span className="text-[#52739C]">
              Extra Banquet × {extraBanquetTickets}
            </span>
            <span className="font-semibold text-[#2A4D77]">
              {extraBanquetTotalFormatted}
            </span>
          </div>
        )}

        <div className="pt-3 border-t border-[#D4E4F2] flex justify-between items-baseline">
          <span className="font-bold text-[#004B87]">Total Payable</span>
          <span className="text-xl font-extrabold text-[#00629B] tabular-nums">
            {computedTotalFormatted}
          </span>
        </div>
      </div>

      <div className="space-y-2 pt-2">
        <Label>Select Payoo Payment Channel</Label>
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() => onChangePaymentMethod("PAYOO_VIETQR")}
            className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-colors cursor-pointer ${
              paymentMethod === "PAYOO_VIETQR"
                ? "border-[#00629B] bg-[#EBF4FB]"
                : "border-[#D4E4F2] bg-white"
            }`}
          >
            <QrCode className="size-5 text-[#00629B] shrink-0" />
            <div>
              <p className="text-xs font-bold text-[#004B87]">
                Payoo Dynamic VietQR
              </p>
              <p className="text-[11px] text-[#52739C]">
                Instant NAPAS 24/7 bank transfer
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onChangePaymentMethod("PAYOO_CARD")}
            className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-colors cursor-pointer ${
              paymentMethod === "PAYOO_CARD"
                ? "border-[#00629B] bg-[#EBF4FB]"
                : "border-[#D4E4F2] bg-white"
            }`}
          >
            <CreditCard className="size-5 text-[#00629B] shrink-0" />
            <div>
              <p className="text-xs font-bold text-[#004B87]">
                Payoo International Card
              </p>
              <p className="text-[11px] text-[#52739C]">
                Visa, Mastercard, JCB, UnionPay
              </p>
            </div>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-2">
        <Button
          type="submit"
          variant="default"
          size="lg"
          disabled={loading}
          className="w-full"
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
          className="w-full"
        >
          <ArrowLeft className="size-4" />
          Back to Categories
        </Button>
      </div>
    </Card>
  );
}
