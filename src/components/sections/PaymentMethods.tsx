"use client";

import React from "react";
import {
  DEFAULT_PAYMENT_CHANNELS,
  PaymentChannelsBlock,
  type PaymentChannelItem,
} from "@/components/sections/PaymentChannelsBlock";
import {
  RegistrationFeeTableBlock,
  type RegistrationSurchargeItem,
} from "@/components/sections/RegistrationFeeTableBlock";
import { VatInvoiceNoticeBlock } from "@/components/sections/VatInvoiceNoticeBlock";

export const REGISTRATION_RATES = [
  {
    category: "IEEE Member Author",
    earlyBird: "$580",
    standard: "$680",
    late: "$750",
    note: "Covers 1 accepted paper in IEEE Xplore®, delegate kit, lunches & Gala Banquet",
    popular: true,
  },
  {
    category: "IEEE / SMCS Attendee",
    earlyBird: "$450",
    standard: "$530",
    late: "$600",
    note: "Non-author IEEE member access to keynotes, sessions, lunches & Gala Banquet",
    popular: false,
  },
  {
    category: "Student or IEEE Life Member",
    earlyBird: "$350",
    standard: "$420",
    late: "$490",
    note: "Valid full-time student ID or IEEE Life Member status; sessions, kit & lunches",
    popular: false,
  },
  {
    category: "Non-Member Author or Full Delegate",
    earlyBird: "$680",
    standard: "$780",
    late: "$850",
    note: "Full paper publication or full non-member access, lunches & Gala Banquet",
    popular: false,
  },
];

export interface PaymentMethodsProps {
  rates?: typeof REGISTRATION_RATES;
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
  showSurcharges?: boolean;
  surcharges?: RegistrationSurchargeItem[];
  showFeeTable?: boolean;
  showPaymentChannels?: boolean;
  channelsHeading?: string;
  paymentChannels?: PaymentChannelItem[];
  showVatInvoice?: boolean;
  vatInvoice?: {
    title?: string;
    description?: string;
    email?: string;
    buttonLabel?: string;
    emailSubject?: string;
  };
}

export function PaymentMethods({
  rates,
  title = "Official Registration Fee Schedule",
  subtitle = "All fees in USD. Early Bird closes July 05, 2027 • Author Deadline August 05, 2027.",
  scheduleHeading,
  earlyBirdNote,
  includedBadge = "IEEE Xplore® Proceedings, Kit & Banquet Included",
  colCategory,
  colEarlyBird,
  colStandard,
  colLate,
  colEntitlements,
  showSurcharges = true,
  surcharges,
  showFeeTable = true,
  showPaymentChannels = true,
  channelsHeading = "Official Payment Channels",
  paymentChannels,
  showVatInvoice = true,
  vatInvoice,
}: PaymentMethodsProps) {
  return (
    <>
      {showFeeTable && (
        <RegistrationFeeTableBlock
          title={title}
          subtitle={subtitle}
          scheduleHeading={scheduleHeading}
          earlyBirdNote={earlyBirdNote}
          includedBadge={includedBadge}
          colCategory={colCategory}
          colEarlyBird={colEarlyBird}
          colStandard={colStandard}
          colLate={colLate}
          colEntitlements={colEntitlements}
          showSurcharges={showSurcharges}
          surcharges={surcharges}
          rates={Array.isArray(rates) ? rates : REGISTRATION_RATES}
        />
      )}
      {showPaymentChannels && (
        <PaymentChannelsBlock
          title={channelsHeading}
          channels={
            Array.isArray(paymentChannels)
              ? paymentChannels
              : DEFAULT_PAYMENT_CHANNELS
          }
        />
      )}
      {showVatInvoice && <VatInvoiceNoticeBlock {...vatInvoice} />}
    </>
  );
}

export default PaymentMethods;
