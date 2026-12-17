"use client";

import React from "react";
import { Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageUploadField } from "@/components/media/ImageUploadField";
import { DynamicJsonFieldsEditor } from "@/components/shared/DynamicJsonFieldsEditor";
import type { UnstructuredRegistrationFormData } from "@/types";

export interface PortalBasicIdentityState {
  fullName: string;
  phone: string;
  affiliation: string;
  country: string;
  avatarUrl: string;
}

interface PortalProfileJsonEditorProps {
  editBasic: PortalBasicIdentityState;
  editJson: UnstructuredRegistrationFormData;
  saving: boolean;
  onChangeBasic: (next: PortalBasicIdentityState) => void;
  onChangeJson: (next: UnstructuredRegistrationFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function PortalProfileJsonEditor({
  editBasic,
  editJson,
  saving,
  onChangeBasic,
  onChangeJson,
  onSubmit,
}: PortalProfileJsonEditorProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Card className="border-[#D4E4F2]">
        <h3 className="text-base font-bold text-[#004B87] border-b border-[#E6F0FA] pb-3">
          Identity & Media Library Uploads
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ImageUploadField
            label="Badge Portrait Photo"
            value={editBasic.avatarUrl}
            onChange={(url) => onChangeBasic({ ...editBasic, avatarUrl: url })}
            folder="public/avatars"
            accept="image/*"
          />

          <ImageUploadField
            label="IEEE / Student / Paper Proof"
            value={editJson.proofDocumentUrl || ""}
            onChange={(url) =>
              onChangeJson({ ...editJson, proofDocumentUrl: url })
            }
            folder="public/proofs"
            accept="image/*,application/pdf"
            aspect="document"
          />

          <ImageUploadField
            label="Passport Bio Page Scan"
            value={editJson.passportScanUrl || ""}
            onChange={(url) =>
              onChangeJson({ ...editJson, passportScanUrl: url })
            }
            folder="private/passports"
            accept="image/*,application/pdf"
            aspect="document"
          />
        </div>

        {/* Conference Track Selector */}
        <div className="space-y-2 pt-1 pb-2">
          <Label className="text-xs font-bold text-[#004B87]">
            Conference Participation Track
          </Label>
          <div className="grid grid-cols-3 gap-2.5 max-w-lg">
            <button
              type="button"
              onClick={() => onChangeJson({ ...editJson, conferenceRole: "SUBMITTER" })}
              className={`py-2 px-3 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                (editJson.conferenceRole || "SUBMITTER") === "SUBMITTER"
                  ? "border-[#00629B] bg-[#EBF4FB] text-[#00629B] ring-1 ring-[#00629B]"
                  : "border-[#D4E4F2] text-[#3B5F8A] hover:border-[#00629B] bg-white"
              }`}
            >
              Submitter
            </button>
            <button
              type="button"
              onClick={() => onChangeJson({ ...editJson, conferenceRole: "SPEAKER" })}
              className={`py-2 px-3 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                editJson.conferenceRole === "SPEAKER"
                  ? "border-[#00629B] bg-[#EBF4FB] text-[#00629B] ring-1 ring-[#00629B]"
                  : "border-[#D4E4F2] text-[#3B5F8A] hover:border-[#00629B] bg-white"
              }`}
            >
              Speaker
            </button>
            <button
              type="button"
              onClick={() => onChangeJson({ ...editJson, conferenceRole: "ATTENDEE" })}
              className={`py-2 px-3 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                editJson.conferenceRole === "ATTENDEE"
                  ? "border-[#00629B] bg-[#EBF4FB] text-[#00629B] ring-1 ring-[#00629B]"
                  : "border-[#D4E4F2] text-[#3B5F8A] hover:border-[#00629B] bg-white"
              }`}
            >
              Attendee
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="space-y-1.5">
            <Label>Full Name</Label>
            <Input
              value={editBasic.fullName}
              onChange={(e) =>
                onChangeBasic({ ...editBasic, fullName: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Phone</Label>
            <Input
              value={editBasic.phone}
              onChange={(e) =>
                onChangeBasic({ ...editBasic, phone: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Affiliation</Label>
            <Input
              value={editBasic.affiliation}
              onChange={(e) =>
                onChangeBasic({ ...editBasic, affiliation: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Country</Label>
            <Input
              value={editBasic.country}
              onChange={(e) =>
                onChangeBasic({ ...editBasic, country: e.target.value })
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label>Paper ID</Label>
            <Input
              placeholder="#SMC-1024"
              value={editJson.paperId || ""}
              onChange={(e) =>
                onChangeJson({ ...editJson, paperId: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Paper / Presentation Title</Label>
            <Input
              placeholder="e.g. Robust Autonomous Cybernetic Systems"
              value={editJson.paperTitle || ""}
              onChange={(e) =>
                onChangeJson({ ...editJson, paperTitle: e.target.value })
              }
            />
          </div>
        </div>

        <div className="space-y-1.5 pt-2">
          <Label>Bio / Speaker Notes</Label>
          <textarea
            rows={3}
            value={String(editJson.bio || "")}
            onChange={(e) =>
              onChangeJson({ ...editJson, bio: e.target.value })
            }
            placeholder="Brief bio or presentation summary..."
            className="w-full text-xs p-2.5 rounded-md border border-[#BFD5EA] bg-white text-[#004B87] focus:outline-none focus:ring-1 focus:ring-[#00629B]"
          />
        </div>
      </Card>

      <Card className="border-[#D4E4F2]">
        <h3 className="text-base font-bold text-[#004B87] border-b border-[#E6F0FA] pb-3">
          Passport, Travel, Dietary & Tax Invoice Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label>Passport Number</Label>
            <Input
              value={editJson.passportNumber || ""}
              onChange={(e) =>
                onChangeJson({ ...editJson, passportNumber: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Passport Issue Date</Label>
            <Input
              type="date"
              value={editJson.passportIssueDate || ""}
              onChange={(e) =>
                onChangeJson({ ...editJson, passportIssueDate: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Passport Expiry Date</Label>
            <Input
              type="date"
              value={editJson.passportExpiryDate || ""}
              onChange={(e) =>
                onChangeJson({
                  ...editJson,
                  passportExpiryDate: e.target.value,
                })
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label>Dietary Preference</Label>
            <Input
              value={editJson.dietaryRequirement || ""}
              onChange={(e) =>
                onChangeJson({
                  ...editJson,
                  dietaryRequirement: e.target.value,
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Arrival Flight</Label>
            <Input
              value={editJson.arrivalFlight || ""}
              onChange={(e) =>
                onChangeJson({ ...editJson, arrivalFlight: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Hotel in HCMC</Label>
            <Input
              value={editJson.hotelName || ""}
              onChange={(e) =>
                onChangeJson({ ...editJson, hotelName: e.target.value })
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label>Billing Organization</Label>
            <Input
              value={editJson.invoiceCompanyName || ""}
              onChange={(e) =>
                onChangeJson({
                  ...editJson,
                  invoiceCompanyName: e.target.value,
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Tax Identification Code</Label>
            <Input
              value={editJson.invoiceTaxCode || ""}
              onChange={(e) =>
                onChangeJson({ ...editJson, invoiceTaxCode: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Billing Address</Label>
            <Input
              value={editJson.invoiceAddress || ""}
              onChange={(e) =>
                onChangeJson({ ...editJson, invoiceAddress: e.target.value })
              }
            />
          </div>
        </div>

        <DynamicJsonFieldsEditor
          fields={editJson.customFields || {}}
          onChange={(customFields) =>
            onChangeJson({ ...editJson, customFields })
          }
        />

        <div className="flex justify-end pt-2">
          <Button type="submit" variant="default" disabled={saving}>
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            Save Profile & JSON Data
          </Button>
        </div>
      </Card>
    </form>
  );
}
