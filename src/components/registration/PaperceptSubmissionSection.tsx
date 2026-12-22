"use client";

import React from "react";
import { FileText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageUploadField } from "@/components/media/ImageUploadField";
import type { UnstructuredRegistrationFormData } from "@/types";

interface PaperceptSubmissionSectionProps {
  isAuthorTier: boolean;
  extraPageRateLabel?: string;
  extraBanquetRateLabel?: string;
  formData: UnstructuredRegistrationFormData;
  onChange: (next: UnstructuredRegistrationFormData) => void;
}

export function PaperceptSubmissionSection({
  isAuthorTier,
  extraPageRateLabel = "$150",
  extraBanquetRateLabel = "$90",
  formData,
  onChange,
}: PaperceptSubmissionSectionProps) {
  return (
    <Card className="rounded-2xl border-slate-200/90 shadow-2xs">
      <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80">
        <div className="size-9 rounded-xl bg-[#EBF3FF] border border-[#0066FF]/25 text-[#0066FF] flex items-center justify-center shrink-0">
          <FileText className="size-4.5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-[#0F172A]">
            PaperCept Manuscript & IEEE Proof
          </h3>
          <p className="text-xs text-slate-600">
            Link your accepted PaperCept manuscript ID and IEEE or student membership proof
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-[#0F172A]">PaperCept Paper ID {isAuthorTier ? "*" : ""}</Label>
          <Input
            required={isAuthorTier}
            placeholder="SMC27-1042"
            value={formData.paperId || ""}
            onChange={(e) => onChange({ ...formData, paperId: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[#0F172A]">IEEE Membership Number</Label>
          <Input
            placeholder="98765432"
            value={formData.ieeeMemberNumber || ""}
            onChange={(e) =>
              onChange({ ...formData, ieeeMemberNumber: e.target.value })
            }
          />
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <Label className="text-[#0F172A]">Accepted Paper Title</Label>
          <Input
            placeholder="Cybernetic Human-Machine Teaming for Autonomous Systems..."
            value={formData.paperTitle || ""}
            onChange={(e) => onChange({ ...formData, paperTitle: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[#0F172A]">
            Extra Pages Beyond 6 • +{extraPageRateLabel} / page, max 2
          </Label>
          <Input
            type="number"
            min={0}
            max={2}
            value={formData.extraPagesCount || 0}
            onChange={(e) =>
              onChange({
                ...formData,
                extraPagesCount: Math.min(2, Math.max(0, Number(e.target.value || 0))),
              })
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[#0F172A]">
            Extra Gala Banquet Tickets • +{extraBanquetRateLabel} / ticket
          </Label>
          <Input
            type="number"
            min={0}
            max={10}
            value={formData.extraBanquetTickets || 0}
            onChange={(e) =>
              onChange({
                ...formData,
                extraBanquetTickets: Number(e.target.value || 0),
              })
            }
          />
        </div>
      </div>

      <ImageUploadField
        label="IEEE Membership / Student ID / PaperCept Proof"
        description="Upload image or PDF proof of IEEE membership, student status, or PaperCept acceptance letter."
        value={formData.proofDocumentUrl || ""}
        onChange={(url) => onChange({ ...formData, proofDocumentUrl: url })}
        folder="public/proofs"
        accept="image/*,application/pdf"
        aspect="document"
        showLibraryButton={false}
      />
    </Card>
  );
}
