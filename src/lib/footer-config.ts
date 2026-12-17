import { CONFERENCE_INFO } from "@/data/conference";

export interface FooterLinkItem {
  label: string;
  href: string;
}

export interface FooterLinkGroup {
  heading: string;
  links: FooterLinkItem[];
}

export interface FooterSocialLink {
  name: string;
  href: string;
  platform?: "facebook" | "youtube" | "globe" | "smc";
}

export interface FooterConfigData {
  badgeText: string;
  datesText: string;
  heading: string;
  description: string;
  universityNote: string;
  secondaryDescription: string;
  cfpButtonLabel: string;
  cfpPdfUrl: string;
  portalButtonLabel: string;
  websiteUrl: string;
  venueName: string;
  address: string;
  hotline: string;
  hotlineRaw: string;
  contactEmail: string;
  linkGroups: FooterLinkGroup[];
  socialLinks: FooterSocialLink[];
  copyrightText: string;
  footerRightText: string;
}

export const DEFAULT_FOOTER_CONFIG: FooterConfigData = {
  badgeText: "IEEE Flagship Conference",
  datesText: CONFERENCE_INFO.dates,
  heading: "IEEE SMC 2027 • Ho Chi Minh City, Vietnam",
  description: `2027 IEEE International Conference on Systems, Man, and Cybernetics. Theme: "${CONFERENCE_INFO.theme}".`,
  universityNote:
    "IEEE Systems, Man, and Cybernetics Society",
  secondaryDescription:
    "Flagship annual conference advancing systems science and engineering, human-machine systems, and cybernetics. Proceedings submitted to IEEE Xplore.",
  cfpButtonLabel: "Download CFP PDF",
  cfpPdfUrl: CONFERENCE_INFO.cfpPdfUrl,
  portalButtonLabel: "PaperCept Portal",
  websiteUrl: "https://ras.papercept.net/conferences/scripts/start.pl",
  venueName: CONFERENCE_INFO.venue,
  address: CONFERENCE_INFO.address,
  hotline: CONFERENCE_INFO.hotline,
  hotlineRaw: CONFERENCE_INFO.hotlineRaw,
  contactEmail: CONFERENCE_INFO.contactEmail,
  socialLinks: [
    {
      name: "IEEE SMC Society",
      href: "https://www.ieeesmc.org",
      platform: "smc",
    },
    {
      name: "IEEE Official",
      href: "https://www.ieee.org",
      platform: "globe",
    },
    {
      name: "IEEE Xplore Digital Library",
      href: "https://ieeexplore.ieee.org",
      platform: "globe",
    },
  ],
  linkGroups: [
    {
      heading: "Conference",
      links: [
        { label: "About IEEE SMC 2027", href: "/#about" },
        { label: "Organizing Committee", href: "/committees" },
        { label: "Important Dates", href: "/submissions#dates" },
        { label: "News & Announcements", href: "/news" },
        { label: "IEEE SMC Society", href: "https://www.ieeesmc.org" },
      ],
    },
    {
      heading: "Calls & Authors",
      links: [
        { label: "Call for Papers", href: "/submissions" },
        { label: "Download CFP Brochure", href: CONFERENCE_INFO.cfpPdfUrl },
        { label: "PaperCept Submission", href: "https://ras.papercept.net/conferences/scripts/start.pl" },
        { label: "LaTeX & Word Templates", href: "/submissions#templates" },
        { label: "Special Sessions & Workshops", href: "/submissions#submission-categories" },
      ],
    },
    {
      heading: "Program & Tracks",
      links: [
        { label: "Systems Science & Engineering", href: "/program#tracks" },
        { label: "Cybernetics", href: "/program#tracks" },
        { label: "Human-Machine Systems", href: "/program#tracks" },
        { label: "Keynote Speakers", href: "/program#keynotes" },
        { label: "Technical Sessions", href: "/program/sessions" },
      ],
    },
    {
      heading: "Registration & Venue",
      links: [
        { label: "Registration & Fees", href: "/registration" },
        { label: "Sheraton Saigon Grand Opera", href: "/travel#venue" },
        { label: "Vietnam e-Visa Portal", href: CONFERENCE_INFO.visaUrl },
        { label: "Frequently Asked Questions", href: "/#faq" },
        { label: "Contact Secretariat", href: "/#contact" },
      ],
    },
  ],
  copyrightText: "© 2027 IEEE Systems, Man, and Cybernetics Society. All rights reserved.",
  footerRightText:
    "October 6–10, 2027 • Sheraton Saigon Grand Opera Hotel, Ho Chi Minh City",
};

export function normalizeFooterHref(href?: string): string {
  const raw = (href || "").trim();
  if (!raw) return "/";
  if (raw.startsWith("#")) return `/${raw}`;
  return raw;
}

export function isExternalOrFileHref(href?: string, explicitExternal?: boolean): boolean {
  if (explicitExternal) return true;
  const h = (href || "").trim();
  if (!h) return false;
  if (
    h.startsWith("http://") ||
    h.startsWith("https://") ||
    h.startsWith("mailto:") ||
    h.startsWith("tel:") ||
    h.startsWith("/api/images/")
  ) {
    return true;
  }
  return /\.(?:pdf|zip|rar|7z|doc|docx|ppt|pptx|xls|xlsx|tex)(?:$|[?#])/i.test(h);
}

export function inferFooterSocialPlatform(
  name?: string,
  href?: string
): NonNullable<FooterSocialLink["platform"]> {
  const combined = `${name || ""} ${href || ""}`.toLowerCase();
  if (combined.includes("facebook") || combined.includes("fb.com")) {
    return "facebook";
  }
  if (combined.includes("youtube") || combined.includes("youtu.be")) {
    return "youtube";
  }
  if (combined.includes("ieeesmc.org") || /\bsmc\b/.test(combined)) {
    return "smc";
  }
  return "globe";
}

/**
 * Normalize partial or persisted Footer JSON into a complete FooterConfigData,
 * preserving intentional empty strings/arrays and deriving `hotlineRaw` from `hotline`.
 */
export function normalizeFooterConfig(raw?: unknown): FooterConfigData {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ...DEFAULT_FOOTER_CONFIG,
      linkGroups: DEFAULT_FOOTER_CONFIG.linkGroups.map((g) => ({
        ...g,
        links: g.links.map((l) => ({ ...l })),
      })),
      socialLinks: DEFAULT_FOOTER_CONFIG.socialLinks.map((s) => ({ ...s })),
    };
  }

  const src = raw as Partial<FooterConfigData> & Record<string, unknown>;
  const resolvedHotline =
    typeof src.hotline === "string"
      ? src.hotline
      : DEFAULT_FOOTER_CONFIG.hotline;
  const resolvedHotlineRaw = resolvedHotline
    ? resolvedHotline.replace(/[^+\d]/g, "") || resolvedHotline
    : "";

  const resolvedCfpPdfUrl =
    typeof src.cfpPdfUrl === "string" && src.cfpPdfUrl.trim()
      ? src.cfpPdfUrl
      : DEFAULT_FOOTER_CONFIG.cfpPdfUrl;

  const sourceGroups = Array.isArray(src.linkGroups)
    ? src.linkGroups
    : DEFAULT_FOOTER_CONFIG.linkGroups;

  const linkGroups: FooterLinkGroup[] = sourceGroups.map((group) => ({
    heading: typeof group?.heading === "string" ? group.heading : "",
    links: Array.isArray(group?.links)
      ? group.links.map((link) => {
          const rawHref =
            typeof link?.href === "string"
              ? normalizeFooterHref(link.href)
              : "/";
          const isStaticDefaultCfp =
            rawHref === "/cfp-ieee-smc-2027.pdf" ||
            rawHref === "/CFP - IEEE SMC 2027.pdf";
          return {
            label: typeof link?.label === "string" ? link.label : "",
            href:
              isStaticDefaultCfp && resolvedCfpPdfUrl
                ? resolvedCfpPdfUrl
                : rawHref,
          };
        })
      : [],
  }));

  const socialLinks: FooterSocialLink[] = Array.isArray(src.socialLinks)
    ? src.socialLinks.map((social) => {
        const rec = (social || {}) as unknown as Record<string, unknown>;
        const name =
          typeof social?.name === "string"
            ? social.name
            : typeof rec.label === "string"
              ? rec.label
              : "Website";
        const href = typeof social?.href === "string" ? social.href : "#";
        const platform =
          social?.platform || inferFooterSocialPlatform(name, href);
        return { name, href, platform };
      })
    : DEFAULT_FOOTER_CONFIG.socialLinks.map((s) => ({ ...s }));

  return {
    badgeText:
      typeof src.badgeText === "string"
        ? src.badgeText
        : DEFAULT_FOOTER_CONFIG.badgeText,
    datesText:
      typeof src.datesText === "string"
        ? src.datesText
        : DEFAULT_FOOTER_CONFIG.datesText,
    heading:
      typeof src.heading === "string"
        ? src.heading
        : DEFAULT_FOOTER_CONFIG.heading,
    description:
      typeof src.description === "string"
        ? src.description
        : DEFAULT_FOOTER_CONFIG.description,
    universityNote:
      typeof src.universityNote === "string"
        ? src.universityNote
        : DEFAULT_FOOTER_CONFIG.universityNote,
    secondaryDescription:
      typeof src.secondaryDescription === "string"
        ? src.secondaryDescription
        : DEFAULT_FOOTER_CONFIG.secondaryDescription,
    cfpButtonLabel:
      typeof src.cfpButtonLabel === "string"
        ? src.cfpButtonLabel
        : DEFAULT_FOOTER_CONFIG.cfpButtonLabel,
    cfpPdfUrl: resolvedCfpPdfUrl,
    portalButtonLabel:
      typeof src.portalButtonLabel === "string"
        ? src.portalButtonLabel
        : DEFAULT_FOOTER_CONFIG.portalButtonLabel,
    websiteUrl:
      typeof src.websiteUrl === "string" && src.websiteUrl.trim()
        ? src.websiteUrl
        : DEFAULT_FOOTER_CONFIG.websiteUrl,
    venueName:
      typeof src.venueName === "string"
        ? src.venueName
        : DEFAULT_FOOTER_CONFIG.venueName,
    address:
      typeof src.address === "string"
        ? src.address
        : DEFAULT_FOOTER_CONFIG.address,
    hotline: resolvedHotline,
    hotlineRaw: resolvedHotlineRaw,
    contactEmail:
      typeof src.contactEmail === "string"
        ? src.contactEmail
        : DEFAULT_FOOTER_CONFIG.contactEmail,
    linkGroups,
    socialLinks,
    copyrightText:
      typeof src.copyrightText === "string"
        ? src.copyrightText
        : DEFAULT_FOOTER_CONFIG.copyrightText,
    footerRightText:
      typeof src.footerRightText === "string"
        ? src.footerRightText
        : DEFAULT_FOOTER_CONFIG.footerRightText,
  };
}
