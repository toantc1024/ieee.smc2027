"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { REGISTRATION_RATES } from "@/components/sections/PaymentMethods";
import { subItemAttr } from "@/modules/website-builder/utils/sub-item-path";

export interface RegistrationRateRow {
  category: string;
  earlyBird: string;
  standard: string;
  late: string;
  note: string;
  popular?: boolean;
}

export interface RegistrationFeeTableBlockProps {
  title?: string;
  subtitle?: string;
  scheduleHeading?: string;
  earlyBirdNote?: string;
  includedBadge?: string;
  colCategory?: string;
  colEarlyBird?: string;
  colStandard?: string;
  colLate?: string;
  colEntitlements?: string;
  rates?: RegistrationRateRow[];
}

export function RegistrationFeeTableBlock({
  title = "Registration & Fee Schedule",
  subtitle = "Official registration fee schedule and entitlements for IEEE SMC 2027 participants and authors",
  scheduleHeading = "Registration Fee Schedule",
  earlyBirdNote = "All fees in USD. Early bird registration deadline: July 05, 2027",
  includedBadge = "IEEE Xplore & Scopus Proceedings Included",
  colCategory = "Registration Category",
  colEarlyBird = "Early Bird",
  colStandard = "Standard",
  colLate = "Late / On-Site",
  colEntitlements = "Entitlements",
  rates = REGISTRATION_RATES,
}: RegistrationFeeTableBlockProps) {
  const rows = Array.isArray(rates) ? rates : [];

  return (
    <SectionContainer id="registration-fees" fullWidthBg="bg-white">
      <div className="px-4 sm:px-6 py-12 sm:py-16">
        <div className="space-y-1.5 max-w-2xl pb-6">
          <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.025em] leading-[1.15] text-slate-900">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="p-5 sm:p-6 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                {scheduleHeading}
              </h3>
              {earlyBirdNote && (
                <p className="text-xs sm:text-[13px] text-slate-600 mt-0.5 tabular-nums">
                  {earlyBirdNote}
                </p>
              )}
            </div>
            {includedBadge && (
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
                <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{includedBadge}</span>
              </div>
            )}
          </div>

          {rows.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No registration fee categories added yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-[0.05em]">
                  <tr>
                    <th className="py-3.5 px-4 sm:px-6">{colCategory}</th>
                    <th className="py-3.5 px-4">{colEarlyBird}</th>
                    <th className="py-3.5 px-4">{colStandard}</th>
                    <th className="py-3.5 px-4">{colLate}</th>
                    <th className="py-3.5 px-4 sm:px-6">{colEntitlements}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80">
                  {rows.map((rate, idx) => (
                    <tr
                      key={idx}
                      {...subItemAttr(["rates", idx])}
                      className={`bg-white hover:bg-slate-50/80 transition-colors ${
                        rate.popular ? "border-l-[3px] border-l-[#115eff]" : ""
                      }`}
                    >
                      <td className="py-4 px-4 sm:px-6 font-bold text-slate-900 flex items-center gap-2">
                        <span>{rate.category}</span>
                        {rate.popular && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-blue-50 text-[#115eff] border border-blue-200">
                            Author
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 tabular-nums font-bold text-[#115eff]">
                        {rate.earlyBird}
                      </td>
                      <td className="py-4 px-4 tabular-nums font-semibold text-slate-900">
                        {rate.standard}
                      </td>
                      <td className="py-4 px-4 tabular-nums text-slate-600">
                        {rate.late}
                      </td>
                      <td className="py-4 px-4 sm:px-6 text-xs sm:text-[13px] text-slate-600 max-w-xs leading-relaxed">
                        {rate.note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </SectionContainer>
  );
}
