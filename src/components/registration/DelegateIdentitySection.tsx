"use client";

import React from "react";
import { User } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageUploadField } from "@/components/media/ImageUploadField";

export interface BasicIdentityState {
  fullName: string;
  email: string;
  phone: string;
  affiliation: string;
  country: string;
  avatarUrl: string;
  paymentMethod: "PAYOO_VIETQR" | "PAYOO_CARD";
}

interface DelegateIdentitySectionProps {
  value: BasicIdentityState;
  onChange: (next: BasicIdentityState) => void;
}

export function DelegateIdentitySection({
  value,
  onChange,
}: DelegateIdentitySectionProps) {
  return (
    <Card className="rounded-2xl border-slate-200/90 shadow-2xs">
      <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80">
        <div className="size-9 rounded-xl bg-[#EBF3FF] border border-[#0066FF]/25 text-[#0066FF] flex items-center justify-center shrink-0">
          <User className="size-4.5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-[#0F172A]">
            Delegate Identity & Badge Photo
          </h3>
          <p className="text-xs text-slate-600">
            Primary contact details printed on your official conference badge
          </p>
        </div>
      </div>

      <ImageUploadField
        label="Delegate Badge Photo"
        description="Optional portrait photo for your printed conference badge."
        value={value.avatarUrl}
        onChange={(url) => onChange({ ...value, avatarUrl: url })}
        folder="public/avatars"
        accept="image/*"
        aspect="square"
        showLibraryButton={false}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-[#0F172A]">Full Name *</Label>
          <Input
            required
            placeholder="Prof. Nguyen Van A"
            value={value.fullName}
            onChange={(e) => onChange({ ...value, fullName: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[#0F172A]">Email Address *</Label>
          <Input
            type="email"
            required
            placeholder="delegate@university.edu"
            value={value.email}
            onChange={(e) => onChange({ ...value, email: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[#0F172A]">Phone / Mobile</Label>
          <Input
            placeholder="+84 901 234 567"
            value={value.phone}
            onChange={(e) => onChange({ ...value, phone: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[#0F172A]">Country / Region *</Label>
          <Input
            required
            placeholder="Vietnam, Japan, Germany, USA..."
            value={value.country}
            onChange={(e) => onChange({ ...value, country: e.target.value })}
          />
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <Label className="text-[#0F172A]">University / Organization Affiliation *</Label>
          <Input
            required
            placeholder="Ho Chi Minh City University of Technology and Engineering"
            value={value.affiliation}
            onChange={(e) => onChange({ ...value, affiliation: e.target.value })}
          />
        </div>
      </div>
    </Card>
  );
}
