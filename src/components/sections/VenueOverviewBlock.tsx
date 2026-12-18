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

export function VenueOverviewBlock({
  title = "Headquarters Conference Venue",
  subtitle = "Sheraton Saigon Grand Opera Hotel • 88 Dong Khoi, District 1 • 7 km / 25 min from SGN",
  showHeaderButtons = true,
  ...rest
}: VenueOverviewBlockProps) {
  return (
    <Venue
      title={title}
      subtitle={subtitle}
      showHeaderButtons={showHeaderButtons}
      {...rest}
      showTransitCards={false}
      showAttractions={false}
    />
  );
}

export default VenueOverviewBlock;
