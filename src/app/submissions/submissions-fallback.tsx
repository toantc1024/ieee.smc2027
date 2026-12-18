import React from "react";
import { SubmissionCountdown } from "@/components/sections/SubmissionCountdown";
import { CallForPapers } from "@/components/sections/CallForPapers";
import { TracksExplorer } from "@/components/sections/TracksExplorer";
import { PaperTemplates } from "@/components/sections/PaperTemplates";
import { ImportantDates } from "@/components/sections/ImportantDates";
import { SubmissionPortalsBlock } from "@/components/sections/SubmissionPortalsBlock";
import { FAQ } from "@/components/sections/FAQ";
import { ContactCards } from "@/components/sections/ContactCards";

export function SubmissionsFallbackView() {
  return (
    <main className="min-h-screen bg-white">
      <SubmissionCountdown />
      <CallForPapers />
      <TracksExplorer />
      <PaperTemplates />
      <ImportantDates />
      <SubmissionPortalsBlock />
      <FAQ />
      <ContactCards />
    </main>
  );
}
