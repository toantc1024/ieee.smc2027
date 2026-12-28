"use client";

import React, { useMemo, useState, useEffect } from "react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { StatusAlertBanner } from "@/components/shared/StatusAlertBanner";
import {
  RegistrationStepperHeader,
  RegistrationStep,
} from "@/components/registration/RegistrationStepperHeader";
import { CategorySelectionStep } from "@/components/registration/CategorySelectionStep";
import {
  DelegateIdentitySection,
  BasicIdentityState,
} from "@/components/registration/DelegateIdentitySection";
import { PaperceptSubmissionSection } from "@/components/registration/PaperceptSubmissionSection";
import { PassportVisaSection } from "@/components/registration/PassportVisaSection";
import { DietaryTravelSection } from "@/components/registration/DietaryTravelSection";
import { InvoiceCustomJsonSection } from "@/components/registration/InvoiceCustomJsonSection";
import { RegistrationFeeSummaryCard } from "@/components/registration/RegistrationFeeSummaryCard";
import { PayooCheckoutStep } from "@/components/registration/PayooCheckoutStep";
import {
  REGISTRATION_FEES,
  FeeTier,
  formatVND,
  formatUSD,
} from "@/lib/conference-registration";
import type { UnstructuredRegistrationFormData } from "@/types";

export interface EditableRegistrationTier {
  id: FeeTier["id"];
  label: string;
  badge: string;
  vnd: number;
  usd: number;
  description: string;
  requiresPaper?: boolean;
  features: Array<{ text: string }>;
}

function normalizeStudentLifeTierLabel(id: FeeTier["id"], label: string): string {
  if (
    id === "STUDENT" &&
    /^Student Delegate(\s+or\s+IEEE\s+Life\s+Member)?$/i.test(label.trim())
  ) {
    return "Student or IEEE Life Member";
  }
  return label;
}

function normalizeStudentLifeTierDesc(
  id: FeeTier["id"],
  description: string
): string {
  if (
    id === "STUDENT" &&
    description.trim() ===
      "Full-time undergraduate, master's, and PhD students with valid student ID."
  ) {
    return "Full-time university students with valid ID or verified IEEE Life Members.";
  }
  return description;
}

export const DEFAULT_EDITABLE_REGISTRATION_TIERS: EditableRegistrationTier[] =
  (Object.values(REGISTRATION_FEES) as FeeTier[]).map((tier) => ({
    id: tier.id,
    label: normalizeStudentLifeTierLabel(tier.id, tier.label),
    badge: tier.badge,
    vnd: tier.vnd,
    usd: tier.usd,
    description: normalizeStudentLifeTierDesc(tier.id, tier.description),
    requiresPaper: tier.requiresPaper,
    features: tier.features.map((text) => ({ text })),
  }));

export interface RegistrationWizardBlockProps {
  title?: string;
  subtitle?: string;
  continueLabel?: string;
  footerNote?: string;
  defaultCurrency?: "VND" | "USD";
  extraPageVnd?: number;
  extraPageUsd?: number;
  extraBanquetVnd?: number;
  extraBanquetUsd?: number;
  tiers?: EditableRegistrationTier[];
}

export function RegistrationWizardBlock({
  title = "Online Registration Checkout",
  subtitle,
  continueLabel = "Continue to Delegate Details",
  footerNote,
  defaultCurrency = "USD",
  extraPageVnd = 3750000,
  extraPageUsd = 150,
  extraBanquetVnd = 2250000,
  extraBanquetUsd = 90,
  tiers,
}: RegistrationWizardBlockProps) {
  const [currentStep, setCurrentStep] = useState<RegistrationStep>("TIER");
  const [selectedTier, setSelectedTier] = useState<FeeTier["id"]>("AUTHOR");
  const [currencyOverride, setCurrencyOverride] = useState<"VND" | "USD" | null>(
    null
  );
  const currency = currencyOverride ?? defaultCurrency;

  const normalizedTiers = useMemo<FeeTier[]>(() => {
    if (!Array.isArray(tiers)) {
      return (Object.values(REGISTRATION_FEES) as FeeTier[]).map((tier) => ({
        ...tier,
        label: normalizeStudentLifeTierLabel(tier.id, tier.label),
        description: normalizeStudentLifeTierDesc(tier.id, tier.description),
      }));
    }
    if (tiers.length === 0) return [];
    return tiers.map((t, index) => {
      const fallback =
        REGISTRATION_FEES[t.id] ||
        (Object.values(REGISTRATION_FEES)[index] as FeeTier) ||
        REGISTRATION_FEES.AUTHOR;
      const resolvedId = t.id || fallback.id;
      return {
        id: resolvedId,
        label: t.label ?? fallback.label,
        badge: t.badge ?? fallback.badge,
        vnd:
          t.vnd !== undefined && t.vnd !== null && !Number.isNaN(Number(t.vnd))
            ? Number(t.vnd)
            : fallback.vnd,
        usd:
          t.usd !== undefined && t.usd !== null && !Number.isNaN(Number(t.usd))
            ? Number(t.usd)
            : fallback.usd,
        description: t.description ?? fallback.description,
        requiresPaper: t.requiresPaper ?? fallback.requiresPaper,
        features: Array.isArray(t.features)
          ? t.features
              .map((f) => (typeof f === "string" ? f : f?.text || ""))
              .filter(Boolean)
          : fallback.features,
      };
    });
  }, [tiers]);

  const [basicInfo, setBasicInfo] = useState<BasicIdentityState>({
    fullName: "",
    email: "",
    phone: "",
    affiliation: "",
    country: "",
    avatarUrl: "",
    paymentMethod: defaultCurrency === "USD" ? "PAYOO_CARD" : "PAYOO_VIETQR",
  });

  const handleCurrencyChange = (nextCurrency: "VND" | "USD") => {
    setCurrencyOverride(nextCurrency);
    setBasicInfo((prev) => ({
      ...prev,
      paymentMethod: nextCurrency === "USD" ? "PAYOO_CARD" : "PAYOO_VIETQR",
    }));
  };

  const scrollToWizardHeader = () => {
    if (typeof window === "undefined") return;
    const el =
      document.getElementById("registration-wizard") ||
      document.getElementById("reg-header");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const [jsonForm, setJsonForm] = useState<UnstructuredRegistrationFormData>({
    paperId: "",
    paperTitle: "",
    secondaryPaperId: "",
    extraPagesCount: 0,
    extraBanquetTickets: 0,
    ieeeMemberNumber: "",
    proofDocumentUrl: "",
    passportNumber: "",
    passportIssueDate: "",
    passportExpiryDate: "",
    nationality: "",
    embassyCity: "",
    passportScanUrl: "",
    needsVisaSupport: false,
    dietaryRequirement: "Normal",
    allergyDetails: "",
    arrivalFlight: "",
    arrivalDateTime: "",
    departureFlight: "",
    departureDateTime: "",
    hotelName: "",
    airportShuttleRequired: false,
    travelNotes: "",
    invoiceCompanyName: "",
    invoiceTaxCode: "",
    invoiceAddress: "",
    customFields: {},
  });

  const [loading, setLoading] = useState(false);
  const [simulatingPayoo, setSimulatingPayoo] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  type RegisteredCheckoutData = React.ComponentProps<
    typeof PayooCheckoutStep
  >["registeredData"];
  const [registeredData, setRegisteredData] =
    useState<RegisteredCheckoutData | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let cancelled = false;

    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((me) => {
        if (cancelled || (!me?.authenticated && !me?.user)) return null;
        return fetch("/api/profile").then((res) => (res.ok ? res.json() : null));
      })
      .then((json) => {
        if (cancelled || !json?.success || !json.data?.user) return;
        const u = json.data.user;
        const p =
          u.profileData && typeof u.profileData === "object" ? u.profileData : {};
        setBasicInfo((prev) => ({
          ...prev,
          fullName: u.name || prev.fullName,
          email: u.email || prev.email,
          avatarUrl: u.avatar || prev.avatarUrl,
          phone: p.phone || prev.phone,
          affiliation: p.affiliation || prev.affiliation,
          country: p.country || prev.country,
        }));
        setJsonForm((prev) => ({
          ...prev,
          ieeeMemberNumber: p.ieeeMemberNumber || prev.ieeeMemberNumber,
          passportNumber: p.passportNumber || prev.passportNumber,
          passportIssueDate: p.passportIssueDate || prev.passportIssueDate,
          passportExpiryDate: p.passportExpiryDate || prev.passportExpiryDate,
          nationality: p.nationality || p.country || prev.nationality,
          passportScanUrl: p.passportScanUrl || prev.passportScanUrl,
          proofDocumentUrl: p.proofDocumentUrl || prev.proofDocumentUrl,
          dietaryRequirement: p.dietaryRequirement || prev.dietaryRequirement,
          invoiceCompanyName: p.invoiceCompanyName || prev.invoiceCompanyName,
          invoiceTaxCode: p.invoiceTaxCode || prev.invoiceTaxCode,
          invoiceAddress: p.invoiceAddress || prev.invoiceAddress,
          customFields: p.customFields || prev.customFields || {},
        }));
      })
      .catch(() => null);

    return () => {
      cancelled = true;
    };
  }, []);

  const activeTier =
    normalizedTiers.find((t) => t.id === selectedTier) ||
    normalizedTiers[0] ||
    REGISTRATION_FEES.AUTHOR;

  const baseFee = currency === "VND" ? activeTier.vnd : activeTier.usd;
  const extraPageTotal =
    Math.max(0, Number(jsonForm.extraPagesCount || 0)) *
    (currency === "VND" ? Number(extraPageVnd) : Number(extraPageUsd));
  const extraBanquetTotal =
    Math.max(0, Number(jsonForm.extraBanquetTickets || 0)) *
    (currency === "VND" ? Number(extraBanquetVnd) : Number(extraBanquetUsd));
  const computedTotalFee = baseFee + extraPageTotal + extraBanquetTotal;

  const formatMoney = (amount: number) =>
    currency === "VND" ? formatVND(amount) : formatUSD(amount);

  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!basicInfo.fullName.trim()) {
      setErrorMsg("Please enter the delegate full name.");
      return;
    }
    if (!basicInfo.email.trim() || !basicInfo.email.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!basicInfo.country.trim()) {
      setErrorMsg("Please enter your country or region.");
      return;
    }
    if (!basicInfo.affiliation.trim()) {
      setErrorMsg("Please enter your university or organization affiliation.");
      return;
    }
    if (activeTier.requiresPaper && !jsonForm.paperId?.trim()) {
      setErrorMsg("Author delegates must provide an accepted PaperCept Paper ID.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: basicInfo.fullName,
          email: basicInfo.email,
          phone: basicInfo.phone,
          affiliation: basicInfo.affiliation,
          country: basicInfo.country,
          avatarUrl: basicInfo.avatarUrl || null,
          participantType: selectedTier,
          paymentMethod: basicInfo.paymentMethod,
          currency,
          paperId: jsonForm.paperId,
          paperTitle: jsonForm.paperTitle,
          passportNumber: jsonForm.passportNumber,
          needsVisaSupport: jsonForm.needsVisaSupport,
          dietaryRequirement: jsonForm.dietaryRequirement,
          travelNotes: jsonForm.travelNotes,
          formData: jsonForm,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Unable to complete registration.");
      }

      setRegisteredData(json.data);
      setCurrentStep("PAYMENT");
      scrollToWizardHeader();
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "A server connection error occurred."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSimulatePayooPayment = async () => {
    if (!registeredData?.registration?.registrationCode) return;
    setSimulatingPayoo(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/payment/payoo/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationCode: registeredData.registration.registrationCode,
          method: basicInfo.paymentMethod,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Payoo payment confirmation failed");
      }

      setRegisteredData((prev) =>
        prev
          ? {
              ...prev,
              registration: json.data.registration,
            }
          : prev
      );
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to complete Payoo payment"
      );
    } finally {
      setSimulatingPayoo(false);
    }
  };

  return (
    <div
      id="registration-wizard"
      className="w-full bg-[#F8FAFC] border-b border-slate-200/80 pb-9 scroll-mt-16"
    >
      <RegistrationStepperHeader
        currentStep={currentStep}
        title={title}
        subtitle={subtitle}
        currency={currentStep === "TIER" ? currency : undefined}
        onChangeCurrency={currentStep === "TIER" ? handleCurrencyChange : undefined}
        onStepSelect={(step) => {
          if (step === "TIER" && currentStep === "INFO") {
            setCurrentStep("TIER");
          }
        }}
      />

      <SectionContainer
        id="reg-content"
        fullWidthBg="transparent"
        borderBottom={false}
        className="pt-5"
      >
        {errorMsg && (
          <div className="mb-5">
            <StatusAlertBanner
              variant="error"
              message={errorMsg}
              onDismiss={() => setErrorMsg("")}
            />
          </div>
        )}

        {currentStep === "TIER" && (
          <CategorySelectionStep
            selectedTier={selectedTier}
            currency={currency}
            tiers={normalizedTiers}
            heading={title}
            subheading={subtitle}
            continueLabel={continueLabel}
            footerNote={footerNote}
            hideHeader
            onSelectTier={setSelectedTier}
            onChangeCurrency={handleCurrencyChange}
            onNext={() => {
              setCurrentStep("INFO");
              scrollToWizardHeader();
            }}
          />
        )}

        {currentStep === "INFO" && (
          <form
            onSubmit={handleSubmitRegistration}
            className="grid grid-cols-1 lg:grid-cols-12 gap-7"
          >
            <div className="lg:col-span-8 space-y-5">
              <DelegateIdentitySection
                value={basicInfo}
                onChange={setBasicInfo}
              />

              <PaperceptSubmissionSection
                isAuthorTier={Boolean(activeTier.requiresPaper)}
                extraPageRateLabel={formatMoney(
                  currency === "VND" ? Number(extraPageVnd) : Number(extraPageUsd)
                )}
                extraBanquetRateLabel={formatMoney(
                  currency === "VND"
                    ? Number(extraBanquetVnd)
                    : Number(extraBanquetUsd)
                )}
                formData={jsonForm}
                onChange={setJsonForm}
              />

              <PassportVisaSection
                formData={jsonForm}
                onChange={setJsonForm}
              />

              <DietaryTravelSection
                formData={jsonForm}
                onChange={setJsonForm}
              />

              <InvoiceCustomJsonSection
                formData={jsonForm}
                onChange={setJsonForm}
              />
            </div>

            <div className="lg:col-span-4 space-y-5">
              <RegistrationFeeSummaryCard
                categoryLabel={activeTier.label}
                baseFeeFormatted={formatMoney(baseFee)}
                extraPagesCount={Number(jsonForm.extraPagesCount || 0)}
                extraPageTotalFormatted={
                  extraPageTotal > 0 ? formatMoney(extraPageTotal) : null
                }
                extraBanquetTickets={Number(jsonForm.extraBanquetTickets || 0)}
                extraBanquetTotalFormatted={
                  extraBanquetTotal > 0 ? formatMoney(extraBanquetTotal) : null
                }
                computedTotalFormatted={formatMoney(computedTotalFee)}
                paymentMethod={basicInfo.paymentMethod}
                loading={loading}
                onChangePaymentMethod={(paymentMethod) =>
                  setBasicInfo((prev) => ({ ...prev, paymentMethod }))
                }
                onBack={() => setCurrentStep("TIER")}
              />
            </div>
          </form>
        )}

        {currentStep === "PAYMENT" && registeredData && (
          <PayooCheckoutStep
            registeredData={registeredData}
            simulatingPayoo={simulatingPayoo}
            onSimulatePayoo={handleSimulatePayooPayment}
          />
        )}
      </SectionContainer>
    </div>
  );
}
