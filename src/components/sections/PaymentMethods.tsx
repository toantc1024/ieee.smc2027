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
    category: "IEEE Life Member",
    earlyBird: "$ 500.00",
    standard: "",
    late: "$ 700.00",
    note: "Covers 1 accepted paper in IEEE Xplore®, delegate kit, lunches & Gala Banquet",
    popular: false,
  },
  {
    category: "IEEE SMC Member",
    earlyBird: "$ 900.00",
    standard: "",
    late: "$ 1,050.00",
    note: "Covers 1 accepted paper in IEEE Xplore®, delegate kit, lunches & Gala Banquet",
    popular: true,
  },
  {
    category: "IEEE Member",
    earlyBird: "$ 950.00",
    standard: "",
    late: "$ 1,100.00",
    note: "Covers 1 accepted paper in IEEE Xplore®, delegate kit, lunches & Gala Banquet",
    popular: false,
  },
  {
    category: "Non-IEEE Member",
    earlyBird: "$ 1,050.00",
    standard: "",
    late: "$ 1,200.00",
    note: "Covers 1 accepted paper in IEEE Xplore®, delegate kit, lunches & Gala Banquet",
    popular: false,
  },
  {
    category: "IEEE SMC Student Members",
    earlyBird: "$ 450.00",
    standard: "",
    late: "$ 600.00",
    note: "Covers 1 accepted paper in IEEE Xplore®, delegate kit, lunches",
    popular: false,
  },
  {
    category: "IEEE Student Members",
    earlyBird: "$ 500.00",
    standard: "",
    late: "$ 650.00",
    note: "Covers 1 accepted paper in IEEE Xplore®, delegate kit, lunches",
    popular: false,
  },
  {
    category: "Non-IEEE Student Members",
    earlyBird: "$ 550.00",
    standard: "",
    late: "$ 700.00",
    note: "Covers 1 accepted paper in IEEE Xplore®, delegate kit, lunches",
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
