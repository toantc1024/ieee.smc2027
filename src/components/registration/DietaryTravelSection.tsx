"use client";

import React from "react";
import { Plane } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { UnstructuredRegistrationFormData } from "@/types";

interface DietaryTravelSectionProps {
  formData: UnstructuredRegistrationFormData;
  onChange: (next: UnstructuredRegistrationFormData) => void;
}

export function DietaryTravelSection({
  formData,
  onChange,
}: DietaryTravelSectionProps) {
  return (
    <Card className="rounded-2xl border-slate-200/90 shadow-2xs">
      <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80">
        <div className="size-9 rounded-xl bg-[#E8EFF5] border border-[#023051]/25 text-[#023051] flex items-center justify-center shrink-0">
          <Plane className="size-4.5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-[#023051]">
            Dietary Preferences & Travel Logistics
          </h3>
          <p className="text-xs text-slate-600">
            Catering and airport shuttle coordination in Ho Chi Minh City
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-[#023051]">Dietary Preference</Label>
          <select
            value={formData.dietaryRequirement || "Normal"}
            onChange={(e) =>
              onChange({ ...formData, dietaryRequirement: e.target.value })
            }
            className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#023051] outline-none focus:border-[#023051] focus:ring-2 focus:ring-[#023051]/15 transition-colors"
          >
            <option value="Normal">Standard Menu</option>
            <option value="Vegetarian">Vegetarian</option>
            <option value="Halal">Halal Certified</option>
            <option value="Vegan">Strict Vegan</option>
            <option value="Gluten-Free">Gluten-Free</option>
            <option value="Allergy">Food Allergy</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-[#023051]">Allergy / Special Catering Notes</Label>
          <Input
            placeholder="Peanut allergy, lactose intolerance..."
            value={formData.allergyDetails || ""}
            onChange={(e) =>
              onChange({ ...formData, allergyDetails: e.target.value })
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[#023051]">Arrival Flight Number</Label>
          <Input
            placeholder="VN210 / NH891"
            value={formData.arrivalFlight || ""}
            onChange={(e) =>
              onChange({ ...formData, arrivalFlight: e.target.value })
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[#023051]">Arrival Date & Time</Label>
          <Input
            type="datetime-local"
            value={formData.arrivalDateTime || ""}
            onChange={(e) =>
              onChange({ ...formData, arrivalDateTime: e.target.value })
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[#023051]">Hotel in Ho Chi Minh City</Label>
          <Input
            placeholder="Sheraton Saigon Grand Opera Hotel..."
            value={formData.hotelName || ""}
            onChange={(e) =>
              onChange({ ...formData, hotelName: e.target.value })
            }
          />
        </div>

        <div className="flex items-end">
          <label className="inline-flex items-center gap-2.5 w-full h-10 px-3.5 rounded-xl bg-[#F8FAFC] border border-[#023051]/20 hover:border-[#023051]/45 text-xs font-bold text-[#023051] cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={Boolean(formData.airportShuttleRequired)}
              onChange={(e) =>
                onChange({
                  ...formData,
                  airportShuttleRequired: e.target.checked,
                })
              }
              className="size-4 accent-[#023051] rounded"
            />
            <span>Request Tan Son Nhat Airport Shuttle Info</span>
          </label>
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <Label className="text-[#023051]">Additional Travel Notes</Label>
          <Textarea
            placeholder="Any special accessibility or arrival notes..."
            value={formData.travelNotes || ""}
            onChange={(e) =>
              onChange({ ...formData, travelNotes: e.target.value })
            }
          />
        </div>
      </div>
    </Card>
  );
}
