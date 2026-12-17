"use client";

import React from "react";
import { User, Search } from "lucide-react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface PortalSearchHeaderProps {
  searchCode: string;
  loading: boolean;
  onChangeSearchCode: (code: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
}

export function PortalSearchHeader({
  searchCode,
  loading,
  onChangeSearchCode,
  onSearchSubmit,
}: PortalSearchHeaderProps) {
  return (
    <div className="bg-white border-b border-[#D4E4F2]">
      <SectionContainer id="portal-header" fullWidthBg="bg-white" borderBottom={false} className="py-7 sm:py-9">
        <div className="max-w-3xl space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#004B87] tracking-tight">
            Delegate Profile & <span className="text-[#00629B]">Digital Badge Portal</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#3B5F8A]">
            Manage your delegate profile, complete Payoo checkout, print your QR conference badge, and download your Official Receipt or Visa Support Letter.
          </p>

          <form
            onSubmit={onSearchSubmit}
            className="pt-2 flex flex-col sm:flex-row gap-2.5 max-w-xl"
          >
            <div className="relative grow">
              <Search className="size-4 text-[#52739C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                type="text"
                placeholder="Enter registration code, e.g. SMC27-A8B9C2..."
                value={searchCode}
                onChange={(e) => onChangeSearchCode(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button type="submit" variant="default" disabled={loading}>
              {loading ? "Loading..." : "Look Up"}
            </Button>
          </form>
        </div>
      </SectionContainer>
    </div>
  );
}
