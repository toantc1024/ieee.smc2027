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
    id: "top-news",
    label: "News",
    href: "/news",
  },
  {
    id: "top-cfp-pdf",
    label: "CFP Brochure PDF",
    href: "/cfp-ieee-smc-2027.pdf",
    isExternal: true,
  },
];

export const DEFAULT_NAV_PROMO_CARDS: Record<string, NavPromoCard> = {
  "nav-committees": {
    title: "IEEE SMC 2027 Leadership",
    description:
      "Meet the General Chairs, Technical Program Chairs, and International Advisory Board hosted by HCM-UTE.",
    image: "/carousel/hero-desktop.jpg",
    href: "/committees",
    badge: "Leadership",
    ctaText: "Meet the Board",
  },
  "nav-submissions": {
    title: "Online Submission Portal",
    description:
      "Submit original 6-page English PDF manuscripts and special session papers across 69 technical topics.",
    image: "/carousel/hero-desktop.jpg",
    href: "/submissions",
    badge: "CFP Open",
    ctaText: "Submit Paper",
  },
  "nav-program": {
    title: "5-Day Technical Program",
    description:
      "Explore keynote addresses, tutorials, workshops, and parallel sessions across Systems, Cybernetics, and HMS.",
    image: "/images/cybernetics_ai.jpg",
    href: "/program/sessions",
    badge: "Oct 6–10, 2027",
    ctaText: "Browse Schedule",
  },
  "nav-travel": {
    title: "Sheraton Saigon & Ho Chi Minh City",
    description:
      "5-star conference venue at 88 Dong Khoi Street, 90-day Vietnam e-Visa guide, and iconic Saigon landmarks.",
    image: "/images/sheraton-saigon-card.jpg",
    href: "/travel",
    badge: "Host Destination",
    ctaText: "Explore Venue",
  },
};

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
    hostBadgeText: "Host: HCM-UTE Vietnam",
    societyBadgeText: "IEEE SMC Society",
    showSearch: true,
    searchPlaceholder: "Search 69 topics, CFP...",
    quickLinks: TOPBAR_NAV_ITEMS,
  },
  brand: {
    conferenceTitle: "IEEE SMC 2027",
    conferenceSubtitle: "Ho Chi Minh City, Vietnam • October 6–10, 2027",
  },
  mobileHeader: {
    showSearch: true,
    searchPlaceholder: "Search topics, templates, venue...",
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
      type: "link",
      position: "left",
    },
    {
      id: "nav-submissions",
      name: "Calls & Submissions",
      href: "/submissions",
      type: "mega",
      position: "left",
      columns: [
        {
          id: "col-cfp-info",
          title: "Call for Papers & Scope",
          type: "category-links",
          links: [
            {
              id: "sub-cfp-call",
              title: "Call for Papers & Apply",
              href: "/submissions",
              icon: "FileText",
              badge: "Open",
              wordWrap: true,
            },
            {
              id: "sub-cfp-tracks",
              title: "Technical Tracks — 69 Topics",
              href: "/submissions#tracks",
              icon: "Cpu",
              wordWrap: true,
            },
            {
              id: "sub-cfp-deadlines",
              title: "Important Dates & Deadlines",
              href: "/submissions#dates",
              icon: "Calendar",
              wordWrap: true,
            },
          ],
        },
        {
          id: "col-cfp-resources",
          title: "Templates & Author Resources",
          type: "category-links",
          links: [
            {
              id: "sub-cfp-templates",
              title: "LaTeX & Word Templates",
              href: "/submissions#templates",
              icon: "FileDown",
              wordWrap: true,
            },
            {
              id: "sub-cfp-workshops",
              title: "Special Sessions & Workshops",
              href: "/program#workshops",
              icon: "BookOpen",
              wordWrap: true,
            },
            {
              id: "sub-cfp-pdf",
              title: "Download Official CFP PDF",
              href: "/cfp-ieee-smc-2027.pdf",
              icon: "FileDown",
              isExternal: true,
              wordWrap: true,
            },
          ],
        },
      ],
      promoCard: DEFAULT_NAV_PROMO_CARDS["nav-submissions"],
    },
    {
      id: "nav-program",
      name: "Program",
      href: "/program",
      type: "mega",
      position: "right",
      columns: [
        {
          id: "col-program-pillars",
          title: "3 Technical Pillars",
          type: "category-links",
          links: [
            {
              id: "sub-track-sse",
              title: "Systems Science & Engineering",
              href: "/program/sessions?track=SSE",
              icon: "Cpu",
              wordWrap: true,
            },
            {
              id: "sub-track-cyb",
              title: "Cybernetics",
              href: "/program/sessions?track=CYB",
              icon: "Bot",
              wordWrap: true,
            },
            {
              id: "sub-track-hms",
              title: "Human-Machine Systems",
              href: "/program/sessions?track=HMS",
              icon: "UserCheck",
              wordWrap: true,
            },
          ],
        },
        {
          id: "col-program-schedule",
          title: "Schedule & Highlights",
          type: "category-links",
          links: [
            {
              id: "sub-prog-keynotes",
              title: "Keynote Speakers",
              href: "/program#keynotes",
              icon: "Award",
              wordWrap: true,
            },
            {
              id: "sub-prog-glance",
              title: "Schedule at a Glance",
              href: "/program#schedule",
              icon: "Calendar",
              wordWrap: true,
            },
            {
              id: "sub-prog-sessions",
              title: "Technical Sessions",
              href: "/program/sessions",
              icon: "Layers",
              badge: "Tracks",
              wordWrap: true,
            },
          ],
        },
      ],
      promoCard: DEFAULT_NAV_PROMO_CARDS["nav-program"],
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
      type: "mega",
      position: "right",
      columns: [
        {
          id: "col-travel-venue",
          title: "Venue & Local Transit",
          type: "category-links",
          links: [
            {
              id: "sub-venue-hotel",
              title: "Sheraton Saigon Grand Opera Hotel",
              href: "/travel#venue",
              icon: "Building2",
              wordWrap: true,
            },
            {
              id: "sub-venue-transit",
              title: "Airport & Metro Line 1 Transit",
              href: "/travel#transit-logistics",
              icon: "MapPin",
              wordWrap: true,
            },
          ],
        },
        {
          id: "col-travel-guide",
          title: "Visa & Destination Guide",
          type: "category-links",
          links: [
            {
              id: "sub-venue-visa",
              title: "Vietnam 90-Day e-Visa Guide",
              href: "/travel#visa",
              icon: "FileText",
              badge: "e-Visa",
              wordWrap: true,
            },
            {
              id: "sub-venue-sights",
              title: "Explore Ho Chi Minh City",
              href: "/travel#travel-attractions",
              icon: "Compass",
              wordWrap: true,
            },
          ],
        },
      ],
      promoCard: DEFAULT_NAV_PROMO_CARDS["nav-travel"],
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
      link.type === "link"
        ? "link"
        : Boolean(link.promoCard) || columns.length > 0
          ? "mega"
          : link.type || "link";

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
          : DEFAULT_HEADER_DATA.topbar?.searchPlaceholder ||
            "Search 69 topics, CFP...",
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
