"use client";

import React from "react";
import { Receipt } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { CONFERENCE_INFO } from "@/data/conference";

export interface VatInvoiceNoticeBlockProps {
  title?: string;
  description?: string;
  email?: string;
  buttonLabel?: string;
  emailSubject?: string;
}

export function VatInvoiceNoticeBlock({
  title = "Institutional VAT e-Invoice",
  description = "Need an official tax invoice for your university or company? Enter your billing details during registration or email",
  email = CONFERENCE_INFO.contactEmail,
  buttonLabel = "Email Finance Secretariat",
  emailSubject = "IEEE SMC 2027 VAT Invoice Request",
}: VatInvoiceNoticeBlockProps) {
  return (
    <SectionContainer id="vat-invoice" fullWidthBg="bg-white">
      <div className="py-5">
        <div className="p-4 sm:p-5 rounded-2xl bg-[#F5F9FF] border border-[#0066FF]/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-white text-[#0066FF] border border-slate-200 flex items-center justify-center shrink-0">
              <Receipt className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-bold text-slate-900">
                {title}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {description}{" "}
                {email && (
                  <strong className="text-[#0066FF] font-semibold">
                    {email}
                  </strong>
                )}
              </p>
            </div>
          </div>

          {buttonLabel && (
            <a
              href={`mailto:${email || CONFERENCE_INFO.contactEmail}?subject=${encodeURIComponent(
                emailSubject || "IEEE SMC 2027 VAT Invoice Request"
              )}`}
              className="shrink-0 h-9.5 px-4 bg-white hover:bg-slate-100 text-slate-800 font-semibold text-xs sm:text-sm rounded-xl border border-slate-200 transition-colors whitespace-nowrap flex items-center justify-center shadow-2xs"
            >
              {buttonLabel}
            </a>
          )}
        </div>
      </div>
    </SectionContainer>
  );
}

export default VatInvoiceNoticeBlock;
