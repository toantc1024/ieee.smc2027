"use client";

import React from "react";
import {
  DEFAULT_PAYMENT_CHANNELS,
  PaymentChannelsBlock,
  type PaymentChannelItem,
} from "@/components/sections/PaymentChannelsBlock";
import { RegistrationFeeTableBlock } from "@/components/sections/RegistrationFeeTableBlock";
import { VatInvoiceNoticeBlock } from "@/components/sections/VatInvoiceNoticeBlock";

export const REGISTRATION_RATES = [
  {
    category: "IEEE / SMCS Member Author",
    earlyBird: "$580",
    standard: "$680",
    late: "$750",
    note: "Covers 1 accepted paper in IEEE Xplore®, conference kit, lunches & Gala Banquet",
    popular: true,
  },
  {
    category: "Non-IEEE Member Author",
    earlyBird: "$680",
    standard: "$780",
    late: "$850",
    note: "Covers 1 accepted paper in IEEE Xplore®, conference kit, lunches & Gala Banquet",
    popular: false,
  },
  {
    category: "IEEE / SMCS Member Attendee",
    earlyBird: "$450",
    standard: "$520",
    late: "$600",
    note: "Full access to keynotes, technical sessions, kit, lunches & Gala Banquet",
    popular: false,
  },
  {
    category: "IEEE Student Member",
    earlyBird: "$350",
    standard: "$420",
    late: "$490",
    note: "Valid full-time student ID required; includes sessions, kit & networking lunches",
    popular: false,
  },
  {
    category: "Non-Member Student / Attendee",
    earlyBird: "$420",
    standard: "$490",
    late: "$560",
    note: "Access to technical sessions, workshops, exhibitions & delegate kit",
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
  rates = REGISTRATION_RATES,
  title = "Official Registration Fee Schedule",
  subtitle = "All fees in USD. Early Bird closes July 05, 2027 • Author Deadline August 05, 2027.",
  includedBadge = "IEEE Xplore® Proceedings, Kit & Banquet Included",
  showFeeTable = true,
  showPaymentChannels = true,
  channelsHeading = "Official Payment Channels",
  paymentChannels = DEFAULT_PAYMENT_CHANNELS,
  showVatInvoice = true,
  vatInvoice,
}: PaymentMethodsProps) {
  return (
    <>
      {showFeeTable && (
        <RegistrationFeeTableBlock
          title={title}
          subtitle={subtitle}
          includedBadge={includedBadge}
          rates={rates}
        />
      )}
      {showPaymentChannels && (
        <PaymentChannelsBlock
          title={channelsHeading}
          channels={paymentChannels}
        />
      )}
      {showVatInvoice && <VatInvoiceNoticeBlock {...vatInvoice} />}
    </>
  );
}

export default PaymentMethods;
