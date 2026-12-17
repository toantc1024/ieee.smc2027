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
  description = "Delegates and institutions requiring an official financial e-invoice, please submit your organization tax ID, legal address, and payment confirmation to the Finance Secretariat:",
  email = CONFERENCE_INFO.contactEmail,
  buttonLabel = "Request VAT Invoice",
  emailSubject = "IEEE SMC 2027 VAT Invoice Request",
}: VatInvoiceNoticeBlockProps) {
  return (
    <SectionContainer id="vat-invoice" fullWidthBg="bg-white">
      <div className="py-5 sm:py-6">
        <div className="p-4 sm:p-5 bg-[#F4F8FD] border border-[#D4E4F2] rounded-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-md bg-white text-[#00629B] border border-[#BFD5EA] flex items-center justify-center shrink-0">
              <Receipt className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-bold text-[#004B87]">
                {title}
              </h4>
              <p className="text-xs sm:text-sm text-[#2A4D77] mt-0.5 max-w-2xl leading-relaxed">
                {description}{" "}
                {email && (
                  <strong className="text-[#00629B] font-semibold">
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
              className="shrink-0 h-9 px-4 bg-white hover:bg-[#EBF4FB] text-[#004B87] hover:text-[#00629B] font-semibold text-xs sm:text-sm rounded-md border border-[#BFD5EA] hover:border-[#00629B] transition-colors whitespace-nowrap flex items-center justify-center"
            >
              {buttonLabel}
            </a>
          )}
        </div>
      </div>
    </SectionContainer>
  );
}
