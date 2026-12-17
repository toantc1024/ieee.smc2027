export interface NavSubItem {
  id: string;
  title: string;
  href: string;
  description?: string;
  icon?: string;
  badge?: string;
  isExternal?: boolean;
  featured?: boolean;
  wordWrap?: boolean;
}

export interface NavPromoCard {
  title: string;
  description: string;
  image: string;
  href: string;
  badge?: string;
  ctaText?: string;
}

export interface NavColumnItem {
  id: string;
  title: string;
  type?: "category-links" | "promo-card";
  links: NavSubItem[];
  promoCard?: NavPromoCard;
  promoPosition?: "top" | "bottom";
}

export interface NavLinkItem {
  id: string;
  name: string;
  href: string;
  type?: "link" | "dropdown" | "mega";
  position?: "left" | "right";
  isExternal?: boolean;
  children?: NavSubItem[];
  columns?: NavColumnItem[];
  promoCard?: NavPromoCard;
  promoCardPosition?: "left" | "right";
}

export interface TopbarQuickLink {
  id: string;
  label: string;
  href: string;
  isExternal?: boolean;
}

export type HeaderVariant = "left-aligned" | "centered" | "stacked" | "minimal";

export interface HeaderConfig {
  variant?: HeaderVariant;
  sticky?: boolean;
  showLogo?: boolean;
  logoUrl?: string;
  logoHref?: string;
  mobileLogoUrl?: string;
  topbar: {
    enabled: boolean;
    hotline: string;
    hotlineRaw: string;
    email: string;
    hostBadgeText: string;
    societyBadgeText: string;
    showSearch?: boolean;
    searchPlaceholder?: string;
    quickLinks?: TopbarQuickLink[];
  };
  brand: {
    conferenceTitle: string;
    conferenceSubtitle: string;
  };
  navLinks: NavLinkItem[];
  ctaButton: {
    enabled: boolean;
    label: string;
    href: string;
  };
  mobileHeader?: {
    showSearch?: boolean;
    searchPlaceholder?: string;
  };
}

export const TOPBAR_NAV_ITEMS: TopbarQuickLink[] = [
  {
    id: "top-cfp-pdf",
    label: "Download CFP PDF",
    href: "/CFP - IEEE SMC 2027.pdf",
    isExternal: true,
  },
  {
    id: "top-dates",
    label: "Important Dates",
    href: "/submissions#dates",
  },
  {
    id: "top-papercept",
    label: "PaperCept Portal",
    href: "https://ras.papercept.net/conferences/scripts/start.pl",
    isExternal: true,
  },
];

export const DEFAULT_HEADER_DATA: HeaderConfig = {
  variant: "left-aligned",
  sticky: true,
  showLogo: true,
  logoUrl: "/logo/ieee-smc-2027-conference-lockup-transparent.png",
  logoHref: "/",
  mobileLogoUrl: "/logo/ieee-smc-2027-conference-lockup-transparent.png",
  topbar: {
    enabled: true,
    hotline: "+84 981 479 507",
    hotlineRaw: "+84981479507",
    email: "ieeesmc2027@hcmute.edu.vn",
    hostBadgeText: "October 6–10, 2027 • Ho Chi Minh City",
    societyBadgeText: "IEEE SMC Society",
    showSearch: true,
    searchPlaceholder: "Search...",
    quickLinks: TOPBAR_NAV_ITEMS,
  },
  brand: {
    conferenceTitle: "IEEE SMC 2027",
    conferenceSubtitle: "Ho Chi Minh City, Vietnam • October 6–10, 2027",
  },
  mobileHeader: {
    showSearch: true,
    searchPlaceholder: "Search conference...",
  },
  navLinks: [
    {
      id: "nav-home",
      name: "Home",
      href: "/",
      type: "link",
      position: "left",
    },
    {
      id: "nav-committees",
      name: "Committees",
      href: "/committees",
      type: "dropdown",
      position: "left",
      columns: [
        {
          id: "col-committees",
          title: "Committees",
          type: "category-links",
          links: [
            {
              id: "sub-comm-org",
              title: "Organizing Committee",
              href: "/committees",
            },
            {
              id: "sub-comm-steering",
              title: "Advisory & Steering Board",
              href: "/committees#committees",
            },
          ],
        },
      ],
    },
    {
      id: "nav-submissions",
      name: "Calls & Submissions",
      href: "/submissions",
      type: "dropdown",
      position: "left",
      columns: [
        {
          id: "col-cfp-info",
          title: "Calls & Submissions",
          type: "category-links",
          links: [
            {
              id: "sub-cfp-deadlines",
              title: "Important Dates",
              href: "/submissions#dates",
            },
            {
              id: "sub-cfp-call",
              title: "Call for Papers",
              href: "/submissions",
            },
            {
              id: "sub-cfp-special",
              title: "Call for Special Sessions",
              href: "/submissions#submission-categories",
            },
            {
              id: "sub-cfp-workshops",
              title: "Call for Workshops & Tutorials",
              href: "/program#workshops",
            },
            {
              id: "sub-cfp-templates",
              title: "LaTeX & Word Templates",
              href: "/submissions#templates",
            },
            {
              id: "sub-cfp-portal",
              title: "PaperCept Submission Portal",
              href: "/submissions#submission-portals",
            },
          ],
        },
      ],
    },
    {
      id: "nav-program",
      name: "Program",
      href: "/program",
      type: "dropdown",
      position: "right",
      columns: [
        {
          id: "col-program",
          title: "Program",
          type: "category-links",
          links: [
            {
              id: "sub-prog-keynotes",
              title: "Keynote Speakers",
              href: "/program#keynotes",
            },
            {
              id: "sub-prog-glance",
              title: "Schedule at a Glance",
              href: "/program#schedule",
            },
            {
              id: "sub-prog-sessions",
              title: "Technical Sessions",
              href: "/program/sessions",
            },
            {
              id: "sub-prog-tracks",
              title: "Technical Tracks & Pillars",
              href: "/program#tracks",
            },
          ],
        },
      ],
    },
    {
      id: "nav-registration",
      name: "Registration",
      href: "/registration",
      type: "link",
      position: "right",
    },
    {
      id: "nav-travel",
      name: "Venue & Travel",
      href: "/travel",
      type: "dropdown",
      position: "right",
      columns: [
        {
          id: "col-travel",
          title: "Venue & Travel",
          type: "category-links",
          links: [
            {
              id: "sub-venue-hotel",
              title: "Venue & Accommodation",
              href: "/travel#venue",
            },
            {
              id: "sub-venue-visa",
              title: "Visa Information",
              href: "/travel#visa",
            },
            {
              id: "sub-venue-transit",
              title: "Airport & Local Transit",
              href: "/travel#transit-logistics",
            },
            {
              id: "sub-venue-sights",
              title: "Ho Chi Minh City Guide",
              href: "/travel#travel-attractions",
            },
          ],
        },
      ],
    },
    {
      id: "nav-news",
      name: "News",
      href: "/news",
      type: "link",
      position: "right",
    },
  ],
  ctaButton: {
    enabled: true,
    label: "Submit Paper",
    href: "/submissions",
  },
};

/** Normalize legacy or partial HeaderConfig into a consistent studio-ready structure. */
export function normalizeHeaderConfig(raw?: Partial<HeaderConfig> | null): HeaderConfig {
  const source = raw || {};
  const rawLinks =
    Array.isArray(source.navLinks) && source.navLinks.length > 0
      ? source.navLinks
      : DEFAULT_HEADER_DATA.navLinks;

  const normalizedLinks: NavLinkItem[] = rawLinks.map((link, index) => {
    const inferredPosition: "left" | "right" =
      link.position === "left" || link.position === "right"
        ? link.position
        : index < Math.ceil(rawLinks.length / 2)
          ? "left"
          : "right";

    let columns: NavColumnItem[] = Array.isArray(link.columns)
      ? link.columns.map((col) => ({
          ...col,
          type:
            col.type ||
            (col.promoCard && (!col.links || col.links.length === 0)
              ? "promo-card"
              : "category-links"),
          links: Array.isArray(col.links) ? col.links : [],
        }))
      : [];

    if (
      columns.length === 0 &&
      Array.isArray(link.children) &&
      link.children.length > 0
    ) {
      columns = [
        {
          id: `${link.id}-col-1`,
          title: link.name || "Links",
          type: "category-links",
          links: link.children,
        },
      ];
    }

    const inferredType: "link" | "dropdown" | "mega" =
      link.type ||
      (Boolean(link.promoCard) || columns.length > 1
        ? "mega"
        : columns.length === 1
          ? "dropdown"
          : "link");

    return {
      ...link,
      href: link.href || "/",
      type: inferredType,
      position: inferredPosition,
      columns,
    };
  });

  const mergedTopbar = {
    ...DEFAULT_HEADER_DATA.topbar,
    ...(source.topbar || {}),
  };
  const resolvedHotline =
    source.topbar?.hotline !== undefined
      ? source.topbar.hotline
      : DEFAULT_HEADER_DATA.topbar?.hotline || "";
  const resolvedHotlineRaw = resolvedHotline
    ? resolvedHotline.replace(/[^+\d]/g, "") || resolvedHotline
    : "";

  return {
    variant: source.variant || DEFAULT_HEADER_DATA.variant,
    sticky:
      source.sticky !== undefined ? source.sticky : DEFAULT_HEADER_DATA.sticky,
    showLogo:
      source.showLogo !== undefined
        ? source.showLogo
        : DEFAULT_HEADER_DATA.showLogo,
    logoUrl:
      source.logoUrl !== undefined && source.logoUrl !== ""
        ? source.logoUrl
        : DEFAULT_HEADER_DATA.logoUrl,
    logoHref:
      source.logoHref !== undefined && source.logoHref !== ""
        ? source.logoHref
        : DEFAULT_HEADER_DATA.logoHref,
    mobileLogoUrl:
      source.mobileLogoUrl !== undefined && source.mobileLogoUrl !== ""
        ? source.mobileLogoUrl
        : DEFAULT_HEADER_DATA.mobileLogoUrl,
    topbar: {
      ...mergedTopbar,
      hotline: resolvedHotline,
      hotlineRaw: resolvedHotlineRaw,
      email:
        source.topbar?.email !== undefined
          ? source.topbar.email
          : DEFAULT_HEADER_DATA.topbar?.email || "",
      searchPlaceholder:
        source.topbar?.searchPlaceholder !== undefined
          ? source.topbar.searchPlaceholder
          : DEFAULT_HEADER_DATA.topbar?.searchPlaceholder || "Search conference, tracks...",
      quickLinks: Array.isArray(source.topbar?.quickLinks)
        ? source.topbar.quickLinks
        : DEFAULT_HEADER_DATA.topbar?.quickLinks || [],
    },
    brand: {
      ...DEFAULT_HEADER_DATA.brand,
      ...(source.brand || {}),
      conferenceTitle:
        source.brand?.conferenceTitle !== undefined
          ? source.brand.conferenceTitle
          : DEFAULT_HEADER_DATA.brand.conferenceTitle,
      conferenceSubtitle:
        source.brand?.conferenceSubtitle !== undefined
          ? source.brand.conferenceSubtitle
          : DEFAULT_HEADER_DATA.brand.conferenceSubtitle,
    },
    navLinks: normalizedLinks,
    ctaButton: {
      ...DEFAULT_HEADER_DATA.ctaButton,
      ...(source.ctaButton || {}),
      label:
        source.ctaButton?.label !== undefined
          ? source.ctaButton.label
          : DEFAULT_HEADER_DATA.ctaButton.label,
      href: source.ctaButton?.href || DEFAULT_HEADER_DATA.ctaButton.href,
    },
    mobileHeader: {
      ...DEFAULT_HEADER_DATA.mobileHeader,
      ...(source.mobileHeader || {}),
      searchPlaceholder:
        source.mobileHeader?.searchPlaceholder !== undefined
          ? source.mobileHeader.searchPlaceholder
          : DEFAULT_HEADER_DATA.mobileHeader?.searchPlaceholder,
    },
  };
}

/**
 * True when a navigation trigger should open a Mega Menu dropdown rather than
 * act as a plain direct link. Shared 1:1 between Admin Canvas and Public Header.
 */
export function triggerHasMegaMenu(item: NavLinkItem): boolean {
  return (
    item.type !== "link" &&
    ((Array.isArray(item.columns) && item.columns.length > 0) ||
      (Array.isArray(item.children) && item.children.length > 0) ||
      Boolean(item.promoCard))
  );
}

/**
 * Deterministic left/right split for Centered logo variant, shared 1:1
 * between Admin VisualHeaderCanvas and Public Header.tsx.
 */
export function splitCenteredNavLinks(navLinks: NavLinkItem[]): {
  leftNavLinks: NavLinkItem[];
  rightNavLinks: NavLinkItem[];
} {
  const explicitLeft = navLinks.filter((i) => i.position === "left");
  const explicitRight = navLinks.filter((i) => i.position === "right");
  if (explicitLeft.length > 0 && explicitRight.length > 0) {
    return { leftNavLinks: explicitLeft, rightNavLinks: explicitRight };
  }
  const mid = Math.ceil(navLinks.length / 2);
  return {
    leftNavLinks: navLinks.slice(0, mid),
    rightNavLinks: navLinks.slice(mid),
  };
}

/**
 * Shared mobile navigation item list so mobile menu reflects admin triggers
 * and topbar quick links without injecting hardcoded ghost links.
 */
export function buildMobileNavItems(config: HeaderConfig): NavLinkItem[] {
  const baseLinks = Array.isArray(config.navLinks) ? config.navLinks : [];
  const showTopbar = config.topbar?.enabled !== false;
  const quickLinks =
    showTopbar && Array.isArray(config.topbar?.quickLinks)
      ? config.topbar.quickLinks
      : [];

  const existingHrefs = new Set(baseLinks.map((item) => item.href));
  const extraQuickItems: NavLinkItem[] = quickLinks
    .filter((ql) => ql.label && ql.href && !existingHrefs.has(ql.href))
    .map((ql) => ({
      id: `mob-ql-${ql.id}`,
      name: ql.label,
      href: ql.href,
      type: "link" as const,
      isExternal: Boolean(
        ql.isExternal ||
          ql.href.toLowerCase().includes(".pdf") ||
          ql.href.startsWith("/api/images/") ||
          ql.href.startsWith("http")
      ),
    }));

  return [...baseLinks, ...extraQuickItems];
}
