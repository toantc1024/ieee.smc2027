"use client";

import React from "react";
import { RegistrationFeeTableBlock } from "@/components/sections/RegistrationFeeTableBlock";
import { RegistrationWizardBlock } from "@/components/sections/RegistrationWizardBlock";
import { PaymentChannelsBlock } from "@/components/sections/PaymentChannelsBlock";
import { VatInvoiceNoticeBlock } from "@/components/sections/VatInvoiceNoticeBlock";
import { FAQ } from "@/components/sections/FAQ";
import { ContactCards } from "@/components/sections/ContactCards";

export function RegistrationFallbackView() {
  return (
    <div className="w-full flex flex-col">
      <RegistrationFeeTableBlock />
      <RegistrationWizardBlock />
      <PaymentChannelsBlock />
      <VatInvoiceNoticeBlock />
      <FAQ showFooterPrompt={false} />
      <ContactCards title="Contact Registration Desk" />
    </div>
  );
}

