"use client";

import React, { useState } from "react";
import { Receipt } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UnstructuredRegistrationFormData } from "@/types";

interface InvoiceCustomJsonSectionProps {
  formData: UnstructuredRegistrationFormData;
  onChange: (next: UnstructuredRegistrationFormData) => void;
}

export function InvoiceCustomJsonSection({
  formData,
  onChange,
}: InvoiceCustomJsonSectionProps) {
  const hasExistingInvoice = Boolean(
    formData.invoiceCompanyName ||
      formData.invoiceTaxCode ||
      formData.invoiceAddress
  );
  const [wantsInvoice, setWantsInvoice] = useState(hasExistingInvoice);
  const isOpen = wantsInvoice || hasExistingInvoice;

  return (
    <Card>
      <div
        className={`flex flex-wrap items-center justify-between gap-3 ${
          isOpen ? "pb-3 border-b border-slate-200/80" : ""
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Receipt className="size-5 text-[#115EFF] shrink-0" />
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Institutional Tax &amp; VAT Invoice
            </h3>
            <p className="text-xs text-slate-600">
              Optional university or corporate billing details for official tax reimbursement
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 hover:border-[#115EFF]/50 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isOpen}
            onChange={(e) => {
              const checked = e.target.checked;
              setWantsInvoice(checked);
              if (!checked) {
                onChange({
                  ...formData,
                  invoiceCompanyName: "",
                  invoiceTaxCode: "",
                  invoiceAddress: "",
                });
              }
            }}
            className="size-4 accent-[#115EFF] rounded"
          />
          <span>Need Tax Invoice</span>
        </label>
      </div>

      {isOpen && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div className="space-y-1.5">
            <Label>Billing Organization Name</Label>
            <Input
              placeholder="University or organization name"
              value={formData.invoiceCompanyName || ""}
              onChange={(e) =>
                onChange({ ...formData, invoiceCompanyName: e.target.value })
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label>Tax Code / VAT Number</Label>
            <Input
              placeholder="0301234567"
              value={formData.invoiceTaxCode || ""}
              onChange={(e) =>
                onChange({ ...formData, invoiceTaxCode: e.target.value })
              }
            />
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <Label>Billing Address</Label>
            <Input
              placeholder="Full institutional billing address"
              value={formData.invoiceAddress || ""}
              onChange={(e) =>
                onChange({ ...formData, invoiceAddress: e.target.value })
              }
            />
          </div>
        </div>
      )}
    </Card>
  );
}
