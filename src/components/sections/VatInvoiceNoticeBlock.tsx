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
  title = "Official VAT e-Invoice Request",
  description = "Delegates and institutions requiring an official financial e-invoice issued by Ho Chi Minh City University of Technology and Engineering, please submit your organization tax ID, legal address, and payment confirmation to the Finance Secretariat:",
  email = CONFERENCE_INFO.contactEmail,
  buttonLabel = "Request VAT Invoice",
  emailSubject = "IEEE SMC 2027 VAT Invoice Request",
}: VatInvoiceNoticeBlockProps) {
  return (
    <SectionContainer id="vat-invoice" fullWidthBg="bg-white">
      <div className="px-4 sm:px-6 py-8">
        <div className="p-5 sm:p-6 bg-[#F8FAFC] border border-slate-200/90 rounded-[4px] flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-[4px] bg-white text-[#115eff] border border-slate-200/90 flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base sm:text-lg font-bold text-[#003359]">
                {title}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
                {description}{" "}
                {email && (
                  <strong className="font-mono text-[#115eff] font-semibold">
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
              className="shrink-0 min-h-[40px] px-5 py-2 bg-white hover:bg-[#115eff] text-[#003359] hover:text-white font-semibold text-sm rounded-[4px] border border-slate-300 hover:border-[#115eff] transition-colors whitespace-nowrap flex items-center justify-center"
            >
              {buttonLabel}
            </a>
          )}
        </div>
      </div>
    </SectionContainer>
  );
}
