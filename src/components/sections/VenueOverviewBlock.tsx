"use client";

import React from "react";
import { Venue } from "@/components/sections/Venue";

export interface VenueOverviewBlockProps {
  title?: string;
  subtitle?: string;
  venueName?: string;
  description?: string;
  secondaryDescription?: string;
  address?: string;
  hostInstitution?: string;
  contactEmail?: string;
  hotline?: string;
  image?: string;
  imageBadge?: string;
  imageCaptionLabel?: string;
  googleMapsUrl?: string;
  hotelBookingUrl?: string;
  visaUrl?: string;
  travelGuideUrl?: string;
  showHeaderButtons?: boolean;
}

export function VenueOverviewBlock(props: VenueOverviewBlockProps) {
  return (
    <Venue
      {...props}
      showTransitCards={false}
      showAttractions={false}
    />
  );
}

export default VenueOverviewBlock;
