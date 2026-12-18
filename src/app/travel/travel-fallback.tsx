"use client";

import React from "react";
import { VenueOverviewBlock } from "@/components/sections/VenueOverviewBlock";
import { TravelAccommodationSection } from "@/components/sections/TravelAccommodationSection";
import { VisaInformationSection } from "@/components/sections/VisaInformationSection";
import { CityAttractionsBlock } from "@/components/sections/CityAttractionsBlock";
import { ContactCards } from "@/components/sections/ContactCards";

export function TravelFallbackView() {
  return (
    <main className="min-h-screen bg-white">
      <VenueOverviewBlock />
      <TravelAccommodationSection />
      <VisaInformationSection />
      <CityAttractionsBlock />
      <ContactCards title="Hospitality & Travel Inquiries" />
    </main>
  );
}
