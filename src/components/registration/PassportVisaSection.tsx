"use client";

import React from "react";
import { Globe } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageUploadField } from "@/components/media/ImageUploadField";
import type { UnstructuredRegistrationFormData } from "@/types";

interface PassportVisaSectionProps {
  formData: UnstructuredRegistrationFormData;
  onChange: (next: UnstructuredRegistrationFormData) => void;
}

export function PassportVisaSection({
  formData,
  onChange,
}: PassportVisaSectionProps) {
  const isOpen = Boolean(formData.needsVisaSupport);

  return (
    <Card>
      <div
        className={`flex flex-wrap items-center justify-between gap-3 ${
          isOpen ? "pb-3 border-b border-slate-200/80" : ""
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Globe className="size-5 text-[#0066FF] shrink-0" />
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Vietnam Visa Invitation Letter
            </h3>
            <p className="text-xs text-slate-600">
              Optional official invitation letter for international delegates applying for entry visas
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 hover:border-[#0066FF]/50 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isOpen}
            onChange={(e) =>
              onChange({ ...formData, needsVisaSupport: e.target.checked })
            }
            className="size-4 accent-[#0066FF] rounded"
          />
          <span>Request Visa Letter</span>
        </label>
      </div>

      {isOpen && (
        <div className="space-y-4 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Passport Number *</Label>
              <Input
                required={isOpen}
                placeholder="B12345678"
                value={formData.passportNumber || ""}
                onChange={(e) =>
                  onChange({ ...formData, passportNumber: e.target.value })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label>Nationality *</Label>
              <Input
                required={isOpen}
                placeholder="Nationality on passport"
                value={formData.nationality || ""}
                onChange={(e) =>
                  onChange({ ...formData, nationality: e.target.value })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label>Passport Issue Date</Label>
              <Input
                type="date"
                value={formData.passportIssueDate || ""}
                onChange={(e) =>
                  onChange({ ...formData, passportIssueDate: e.target.value })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label>Passport Expiry Date</Label>
              <Input
                type="date"
                value={formData.passportExpiryDate || ""}
                onChange={(e) =>
                  onChange({ ...formData, passportExpiryDate: e.target.value })
                }
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <Label>Vietnamese Embassy / Consulate City</Label>
              <Input
                placeholder="Tokyo, Seoul, Frankfurt, San Francisco..."
                value={formData.embassyCity || ""}
                onChange={(e) =>
                  onChange({ ...formData, embassyCity: e.target.value })
                }
              />
            </div>
          </div>

          <ImageUploadField
            label="Passport Biographical Page Scan"
            description="Upload a clear scan or photo of your passport information page for visa invitation verification."
            value={formData.passportScanUrl || ""}
            onChange={(url) => onChange({ ...formData, passportScanUrl: url })}
            folder="private/passports"
            accept="image/*,application/pdf"
            aspect="document"
            showLibraryButton={false}
          />
        </div>
      )}
    </Card>
  );
}
