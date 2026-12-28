"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { REGISTRATION_FEES } from "@/lib/conference-registration";

interface DigitalBadgePassCardProps {
  regData: {
    registrationCode: string;
    fullName: string;
    affiliation: string;
    avatarUrl?: string | null;
    participantType: string;
  };
  qrBadgeDataUrl?: string;
}

export function DigitalBadgePassCard({
  regData,
  qrBadgeDataUrl,
}: DigitalBadgePassCardProps) {
  const tierLabel =
    REGISTRATION_FEES[regData.participantType as keyof typeof REGISTRATION_FEES]
      ?.label || regData.participantType;

  return (
    <Card className="items-center text-center border-[#C8D7E3]">
      <div className="w-full bg-[#023051] text-white rounded-lg p-4">
        <p className="text-xs font-bold text-white/90 tracking-wider uppercase">
          IEEE SMC 2027 · Ho Chi Minh City
        </p>
        <h3 className="text-lg font-extrabold mt-0.5">OFFICIAL DELEGATE PASS</h3>
      </div>

      {regData.avatarUrl && (
        <img
          src={regData.avatarUrl}
          alt={regData.fullName}
          className="size-24 rounded-full object-cover border-4 border-[#E8EFF5]"
        />
      )}

      <div>
        <h4 className="text-xl font-extrabold text-[#023051]">{regData.fullName}</h4>
        <p className="text-xs text-[#3B5F8A] mt-1">{regData.affiliation}</p>
        <Badge variant="ute" className="mt-2">
          {tierLabel}
        </Badge>
      </div>

      {qrBadgeDataUrl && (
        <img
          src={qrBadgeDataUrl}
          alt="Delegate QR Badge"
          className="w-44 h-44 rounded-xl border border-[#C8D7E3] p-2 bg-white"
        />
      )}

      <div className="text-sm font-bold text-[#023051] bg-[#E8EFF5] px-4 py-1.5 rounded-lg border border-[#C8D7E3]">
        {regData.registrationCode}
      </div>
    </Card>
  );
}
