"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sliders,
  FileText,
  Users,
  CreditCard,
  Clock,
  MapPin,
  Plus,
  Loader2,
  CheckCircle2,
  BookOpen,
  FileEdit,
  PanelTop,
} from "lucide-react";
import { toast } from "sonner";
import { normalizeSlug } from "@/lib/utils";
import {
  DEFAULT_HEADER_DATA,
  normalizeHeaderConfig,
  type HeaderConfig,
  type NavLinkItem,
} from "@/lib/header-config";
import { broadcastCmsUpdate } from "@/lib/cms-live-sync";

export interface TemplatePreset {
  id: string;
  name: string;
  defaultSlug: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string;
  initialBlocks: Array<{
    id: string;
    type: string;
    props: Record<string, unknown>;
    hidden?: boolean;
  }>;
}

export const CONFERENCE_TEMPLATES: TemplatePreset[] = [
  {
    id: "rich-article",
    name: "Guideline / Content Page",
    defaultSlug: "guidelines",
    badge: "Most Used",
    description:
      "Clean academic content page for Call for Tutorials, Travel Grants, Visa Rules, or Participation Instructions.",
    icon: FileEdit,
    initialBlocks: [
      {
        id: "formatted-1",
        type: "FormattedText",
        props: {
          containerWidth: "default",
          cardStyle: "card",
          paddingY: "normal",
          textAlign: "left",
          content:
            "<h2>Overview &amp; Scope</h2><p>Provide official conference guidelines, eligibility requirements, submission format, and evaluation criteria on this page.</p><h3>Submission Instructions</h3><ul><li>Prepare your proposal or manuscript in standard IEEE 2-column PDF format.</li><li>Submit electronically via the official IEEE SMC 2027 PaperCept portal before the deadline.</li><li>Include organizer/author affiliations, contact email, and technical pillar alignment.</li></ul>",
        },
      },
      { id: "dates-1", type: "ImportantDates", props: {} },
      { id: "contact-1", type: "ContactCards", props: {} },
    ],
  },
  {
    id: "special-call",
    name: "Call for Special Sessions / Workshops",
    defaultSlug: "call-for-special-sessions",
    badge: "Calls",
    description:
      "Dedicated call page with proposal deadline bar, formatting policies, submission portals, and schedule.",
    icon: BookOpen,
    initialBlocks: [
      {
        id: "countdown-1",
        type: "SubmissionCountdown",
        props: {
          title: "Proposal Submission Deadline:",
          deadlineText: "February 15, 2027",
          primaryButtonLabel: "Submit Proposal on PaperCept",
          primaryButtonUrl: "https://ras.papercept.net",
        },
      },
      {
        id: "formatted-call-1",
        type: "FormattedText",
        props: {
          containerWidth: "default",
          cardStyle: "card",
          paddingY: "normal",
          textAlign: "left",
          content:
            "<h2>Proposal Requirements</h2><p>The IEEE SMC 2027 Organizing Committee invites proposals for Special Sessions, Workshops, and Tutorials aligned with Systems Science &amp; Engineering, Cybernetics, and Human-Machine Systems.</p><h3>Required Proposal Information</h3><ul><li><strong>Title &amp; Abstract:</strong> Concise title and 200–300 word summary of the technical topic and significance.</li><li><strong>Organizers:</strong> Names, affiliations, contact emails, and short biographies of 2–4 organizers.</li><li><strong>Expected Contributions:</strong> List of prospective contributing authors or tentative paper titles (minimum 6 papers for Special Sessions).</li></ul>",
        },
      },
      { id: "portals-1", type: "SubmissionPortalsBlock", props: {} },
      { id: "dates-1", type: "ImportantDates", props: {} },
    ],
  },
  {
    id: "call-for-papers",
    name: "Call for Papers",
    defaultSlug: "call-for-papers",
    badge: "Academic",
    description:
      "Complete CFP page with deadline bar, policies, submission categories, templates, portals, and FAQ.",
    icon: FileText,
    initialBlocks: [
      { id: "countdown-1", type: "SubmissionCountdown", props: {} },
      { id: "policies-1", type: "CfpPoliciesBlock", props: {} },
      { id: "categories-1", type: "SubmissionCategoriesBlock", props: {} },
      { id: "templates-1", type: "PaperTemplates", props: {} },
      { id: "portals-1", type: "SubmissionPortalsBlock", props: {} },
      { id: "brochure-1", type: "CfpBrochureBannerBlock", props: {} },
      { id: "dates-1", type: "ImportantDates", props: {} },
      { id: "faq-1", type: "FAQ", props: {} },
    ],
  },
  {
    id: "program",
    name: "Technical Program",
    defaultSlug: "program",
    badge: "Schedule",
    description:
      "Plenary keynotes, 5-day conference timeline, parallel technical sessions, and 3 core pillars.",
    icon: Clock,
    initialBlocks: [
      { id: "keynotes-1", type: "Keynotes", props: {} },
      { id: "schedule-1", type: "ScheduleTimelineSection", props: {} },
      { id: "tracks-1", type: "TracksExplorer", props: {} },
      { id: "dates-1", type: "ImportantDates", props: {} },
    ],
  },
  {
    id: "committees",
    name: "Committees & Leadership",
    defaultSlug: "committees",
    badge: "Organization",
    description:
      "Honorary chairs, general chairs, organizing committee, and international steering committee.",
    icon: Users,
    initialBlocks: [
      { id: "committees-1", type: "CommitteesSection", props: {} },
      { id: "contact-1", type: "ContactCards", props: {} },
    ],
  },
  {
    id: "registration",
    name: "Registration & Fees",
    defaultSlug: "registration",
    badge: "Delegate",
    description:
      "Delegate registration wizard, USD fee schedule, domestic & wire payment channels, and VAT invoice.",
    icon: CreditCard,
    initialBlocks: [
      { id: "wizard-1", type: "RegistrationWizardBlock", props: {} },
      { id: "fee-table-1", type: "RegistrationFeeTableBlock", props: {} },
      { id: "payment-channels-1", type: "PaymentChannelsBlock", props: {} },
      { id: "vat-invoice-1", type: "VatInvoiceNoticeBlock", props: {} },
      { id: "dates-1", type: "ImportantDates", props: {} },
      { id: "faq-1", type: "FAQ", props: {} },
    ],
  },
  {
    id: "venue-travel",
    name: "Venue & Travel",
    defaultSlug: "venue-travel",
    badge: "Hospitality",
    description:
      "Sheraton Saigon Grand Opera Hotel venue, transit logistics, visitor tips, and District 1 guide.",
    icon: MapPin,
    initialBlocks: [
      { id: "venue-overview-1", type: "VenueOverviewBlock", props: {} },
      { id: "transit-1", type: "TransitLogisticsBlock", props: {} },
      { id: "visitor-info-1", type: "VisitorInfoBlock", props: {} },
      { id: "attractions-1", type: "CityAttractionsBlock", props: {} },
      { id: "contact-1", type: "ContactCards", props: {} },
    ],
  },
  {
    id: "home",
    name: "Home Portal",
    defaultSlug: "home",
    badge: "Landing",
    description:
      "Focused conference homepage: Hero, Welcome Letter, Highlights, News, Important Dates, Video, Sponsors, and Contact.",
    icon: Sliders,
    initialBlocks: [
      { id: "hero-1", type: "HeroCarousel", props: { autoplayDuration: 7 } },
      { id: "welcome-1", type: "WelcomeLetter", props: {} },
      { id: "highlights-1", type: "ConferenceHighlights", props: {} },
      { id: "news-1", type: "NewsList", props: {} },
      { id: "dates-1", type: "ImportantDates", props: {} },
      { id: "video-1", type: "ConferenceVideo", props: {} },
      { id: "sponsors-1", type: "Sponsors", props: {} },
      { id: "contact-1", type: "ContactCards", props: {} },
      { id: "subscribe-1", type: "CfpSubscribe", props: {} },
    ],
  },
  {
    id: "blank",
    name: "Blank Page",
    defaultSlug: "new-page",
    badge: "Custom",
    description:
      "Start with an empty canvas and assemble sections from the block library.",
    icon: Plus,
    initialBlocks: [],
  },
];

interface TemplateSelectionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parentId?: string | null;
  defaultHeaderTarget?: string;
  hideHeaderPlacement?: boolean;
  skipRedirect?: boolean;
  onPageCreated?: (page: { id: string; title: string; slug: string }) => void;
}

export function TemplateSelectionModal({
  open,
  onOpenChange,
  parentId = null,
  defaultHeaderTarget = "none",
  hideHeaderPlacement = false,
  skipRedirect = false,
  onPageCreated,
}: TemplateSelectionModalProps) {
  const router = useRouter();
  const [selectedTemplate, setSelectedTemplate] = useState<TemplatePreset>(
    CONFERENCE_TEMPLATES[0]
  );
  const [title, setTitle] = useState(CONFERENCE_TEMPLATES[0].name);
  const [slug, setSlug] = useState(CONFERENCE_TEMPLATES[0].defaultSlug);
  const [slugTouched, setSlugTouched] = useState(false);
  const [headerPlacement, setHeaderPlacement] = useState<string>(defaultHeaderTarget);
  const [menuLabel, setMenuLabel] = useState<string>(CONFERENCE_TEMPLATES[0].name);
  const [headerConfig, setHeaderConfig] = useState<HeaderConfig | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setHeaderPlacement(defaultHeaderTarget);
  }, [defaultHeaderTarget, open]);

  useEffect(() => {
    if (!open) return;
    fetch("/api/admin/header", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.header) {
          setHeaderConfig(normalizeHeaderConfig(json.header));
        } else {
          setHeaderConfig(normalizeHeaderConfig(DEFAULT_HEADER_DATA));
        }
      })
      .catch(() => {
        setHeaderConfig(normalizeHeaderConfig(DEFAULT_HEADER_DATA));
      });
  }, [open]);

  const handleSelectTemplate = (tpl: TemplatePreset) => {
    setSelectedTemplate(tpl);
    setTitle(tpl.name);
    setMenuLabel(tpl.name);
    setSlugTouched(false);
    setSlug(tpl.id === "home" ? `page-${Date.now()}` : tpl.defaultSlug);
  };

  const attachPageToHeader = async (
    targetPlacement: string,
    navLabel: string,
    pageHref: string
  ) => {
    if (!targetPlacement || targetPlacement === "none") return;

    const latestRes = await fetch("/api/admin/header", {
      cache: "no-store",
    }).catch(() => null);
    const latestJson = latestRes?.ok
      ? await latestRes.json().catch(() => null)
      : null;
    const baseHeader = normalizeHeaderConfig(
      latestJson?.header || headerConfig || DEFAULT_HEADER_DATA
    );

    let nextNavLinks: NavLinkItem[] = [...baseHeader.navLinks];

    if (targetPlacement === "top-level") {
      nextNavLinks.push({
        id: `nav-${Date.now().toString(36)}`,
        name: navLabel,
        href: pageHref,
        type: "link",
        position: "right",
        columns: [],
      });
    } else if (targetPlacement.startsWith("trigger:")) {
      const triggerId = targetPlacement.slice("trigger:".length);
      nextNavLinks = nextNavLinks.map((item) => {
        if (item.id !== triggerId) return item;
        const existingCols =
          Array.isArray(item.columns) && item.columns.length > 0
            ? [...item.columns]
            : [
                {
                  id: `${item.id}-col-1`,
                  title: item.name,
                  type: "category-links" as const,
                  links: Array.isArray(item.children) ? [...item.children] : [],
                },
              ];
        const firstCol = existingCols[0];
        const alreadyExists = firstCol.links.some((l) => l.href === pageHref);
        if (!alreadyExists) {
          existingCols[0] = {
            ...firstCol,
            links: [
              ...firstCol.links,
              {
                id: `sub-${Date.now().toString(36)}`,
                title: navLabel,
                href: pageHref,
              },
            ],
          };
        }
        return {
          ...item,
          type: item.type === "link" ? "dropdown" : item.type || "dropdown",
          columns: existingCols,
        };
      });
    }

    const updatedHeader = normalizeHeaderConfig({
      ...baseHeader,
      navLinks: nextNavLinks,
    });

    const saveRes = await fetch("/api/admin/header", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedHeader),
    });

    if (saveRes.ok) {
      window.dispatchEvent(
        new CustomEvent("smc:header-updated", { detail: updatedHeader })
      );
      try {
        window.localStorage.setItem(
          "smc_header_sync_payload",
          JSON.stringify({ ts: Date.now(), header: updatedHeader })
        );
      } catch {}
      if (typeof BroadcastChannel !== "undefined") {
        const ch = new BroadcastChannel("smc_header_sync");
        ch.postMessage(updatedHeader);
        ch.close();
      }
      broadcastCmsUpdate("header");
    }
  };

  const handleCreate = async () => {
    if (!title.trim()) {
      toast.error("Please enter a page title");
      return;
    }

    const normalized = normalizeSlug(slug || title);
    if (!normalized) {
      toast.error("Please enter a valid slug");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          slug: normalized,
          parentId,
          blocks: selectedTemplate.initialBlocks,
          content: {
            root: { title: title.trim(), slug: normalized },
            content: selectedTemplate.initialBlocks,
          },
          isPublished: true,
          metaTitle: `${title.trim()} | IEEE SMC 2027`,
          metaDescription: selectedTemplate.description,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create page");
      }

      const pageHref =
        data.page.slug === "home" ? "/" : `/${data.page.slug}`;
      if (!hideHeaderPlacement && headerPlacement !== "none") {
        await attachPageToHeader(
          headerPlacement,
          (menuLabel || title).trim(),
          pageHref
        );
      }

      broadcastCmsUpdate("page", {
        id: data.page.id,
        slug: data.page.slug,
      });

      toast.success(
        !hideHeaderPlacement && headerPlacement !== "none"
          ? "Page created, published, and linked in Header navigation"
          : "Page created and published"
      );
      onOpenChange(false);
      if (onPageCreated) {
        onPageCreated(data.page);
      }
      if (!skipRedirect) {
        router.push(`/admin/pages/${data.page.id}`);
      }
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create page"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const navTriggers = headerConfig?.navLinks || DEFAULT_HEADER_DATA.navLinks;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-6 gap-0">
        <DialogHeader className="pb-4 border-b border-slate-200">
          <DialogTitle className="text-xl font-bold text-[#003359]">
            Create New Conference Page
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500">
            Select a layout template, set its URL, and optionally link it directly into the website Header menu in one step.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-5 space-y-5">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-3">
              1. Choose Page Template
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {CONFERENCE_TEMPLATES.map((tpl) => {
                const IconComponent = tpl.icon;
                const isSelected = selectedTemplate.id === tpl.id;

                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl)}
                    className={`text-left p-3.5 rounded-[4px] border transition-colors flex items-start gap-3 relative cursor-pointer ${
                      isSelected
                        ? "border-[#115eff] bg-blue-50/40 ring-1 ring-[#115eff]"
                        : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-[4px] flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "bg-[#115eff] text-white"
                          : "bg-[#003359] text-white"
                      }`}
                    >
                      <IconComponent className="w-4.5 h-4.5" />
                    </div>
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-bold text-sm text-[#003359] truncate">
                          {tpl.name}
                        </span>
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-[3px] bg-slate-100 text-slate-600 shrink-0">
                          {tpl.badge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {tpl.description}
                      </p>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-[#115eff] absolute top-3.5 right-3.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-[4px] bg-slate-50 border border-slate-200 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              2. Page Title, URL &amp; Automatic Header Link
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="page-title"
                  className="text-xs font-semibold text-[#003359]"
                >
                  Page Title
                </Label>
                <Input
                  id="page-title"
                  value={title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTitle(val);
                    setMenuLabel(val);
                    if (!slugTouched) {
                      setSlug(normalizeSlug(val));
                    }
                  }}
                  placeholder="e.g. Call for Tutorials"
                  className="bg-white text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="page-slug"
                  className="text-xs font-semibold text-[#003359]"
                >
                  Public URL Slug
                </Label>
                <div className="flex items-center rounded-[4px] border border-slate-200 bg-white px-3 focus-within:border-[#115eff]">
                  <span className="text-xs text-slate-400 select-none">/</span>
                  <input
                    id="page-slug"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(e.target.value);
                    }}
                    placeholder="call-for-tutorials"
                    className="w-full bg-transparent py-2 pl-1 text-sm outline-none text-[#003359]"
                  />
                </div>
              </div>
            </div>

            {!hideHeaderPlacement && (
              <div className="pt-3 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="header-placement"
                    className="text-xs font-semibold text-[#003359] flex items-center gap-1.5"
                  >
                    <PanelTop className="w-3.5 h-3.5 text-[#115eff]" />
                    Add to Website Header Menu
                  </Label>
                  <select
                    id="header-placement"
                    value={headerPlacement}
                    onChange={(e) => setHeaderPlacement(e.target.value)}
                    className="w-full h-9 rounded-[4px] border border-slate-200 bg-white px-3 text-sm text-[#003359] focus:outline-none focus:border-[#115eff]"
                  >
                    <option value="none">Do not add to Header menu yet</option>
                    <option value="top-level">
                      Top-Level Header Navigation Bar
                    </option>
                    {navTriggers.map((trig) => (
                      <option key={trig.id} value={`trigger:${trig.id}`}>
                        Dropdown under &ldquo;{trig.name}&rdquo;
                      </option>
                    ))}
                  </select>
                </div>

                {headerPlacement !== "none" && (
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="header-menu-label"
                      className="text-xs font-semibold text-[#003359]"
                    >
                      Menu Link Label
                    </Label>
                    <Input
                      id="header-menu-label"
                      value={menuLabel}
                      onChange={(e) => setMenuLabel(e.target.value)}
                      placeholder="e.g. Call for Tutorials"
                      className="bg-white text-sm"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="pt-4 border-t border-slate-200 flex items-center justify-between sm:justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleCreate}
            disabled={submitting}
            className="bg-[#115eff] hover:bg-[#0b4be0] text-white min-w-[170px]"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Creating...
              </>
            ) : skipRedirect ? (
              "Create & Link Page"
            ) : (
              "Create & Open Editor"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
