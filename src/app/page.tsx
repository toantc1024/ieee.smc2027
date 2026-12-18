import React from "react";
import { cmsService } from "@/services";
import { withTimeout } from "@/lib";
import { getCurrentUser } from "@/lib/auth";
import { canViewPage } from "@/lib/page-access";
import { notFound } from "next/navigation";
import { HeroCarousel } from "@/components/sections/HeroCarousel";
import { WelcomeLetter } from "@/components/sections/WelcomeLetter";
import { ConferenceHighlights } from "@/components/sections/ConferenceHighlights";
import { CallForPapers } from "@/components/sections/CallForPapers";
import { TracksExplorer } from "@/components/sections/TracksExplorer";
import { CommitteesSection } from "@/components/sections/CommitteesSection";
import { Venue } from "@/components/sections/Venue";
import { NewsList } from "@/components/sections/NewsList";
import { ConferenceVideo } from "@/components/sections/ConferenceVideo";
import { ContactCards } from "@/components/sections/ContactCards";
import { ImportantDates } from "@/components/sections/ImportantDates";
import { Sponsors } from "@/components/sections/Sponsors";
import { FAQ } from "@/components/sections/FAQ";
import { CfpSubscribe } from "@/components/sections/CfpSubscribe";
import { PublicPageRenderer } from "@/app/(public)/[slug]/public-page-renderer";
import type { PageBlock } from "@/modules/website-builder/types";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const { preview } = await searchParams;
  let homePage: Awaited<ReturnType<typeof cmsService.getPageByIdOrSlug>> = null;

  try {
    const cachedHome =
      typeof cmsService.getCachedPage === "function"
        ? cmsService.getCachedPage("home")
        : null;
    homePage = await withTimeout(
      cmsService.getPageByIdOrSlug("home"),
      15000,
      cachedHome
    );
  } catch (err) {
    console.error("Failed to fetch home page blocks via Prisma, using fallback", err);
  }

  if (homePage) {
    const user = !homePage.is_published && (preview === "true" || preview === "1") ? await getCurrentUser() : null;
    if (!canViewPage(homePage.is_published, preview, user?.role)) notFound();

    let blocks: PageBlock[] = [];
    const contentObj = homePage.content as { content?: unknown[] } | null;
    if (
      contentObj &&
      typeof contentObj === "object" &&
      Array.isArray(contentObj.content) &&
      (contentObj.content.length > 0 || !Array.isArray(homePage.blocks) || homePage.blocks.length === 0)
    ) {
      blocks = contentObj.content as PageBlock[];
    } else if (Array.isArray(homePage.blocks)) {
      blocks = homePage.blocks as unknown as PageBlock[];
    }
    return <PublicPageRenderer blocks={blocks} />;
  }

  // A missing page or unavailable database falls back to the focused 2026-baseline conference homepage.
  return (
    <div className="w-full flex flex-col">
      <HeroCarousel />
      <ConferenceHighlights />
      <WelcomeLetter />
      <CallForPapers />
      <TracksExplorer />
      <ImportantDates />
      <CommitteesSection />
      <Venue showAttractions={false} />
      <ConferenceVideo />
      <NewsList />
      <Sponsors />
      <FAQ />
      <ContactCards />
      <CfpSubscribe />
    </div>
  );
}
