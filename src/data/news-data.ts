export interface NewsItem {
  id: string;
  title: string;
  date: string;
  day: string;
  month: string;
  year: string;
  category: "Partnership" | "Program" | "Deadline" | "Keynote" | "Announcement" | string;
  summary: string;
  content: string;
  image?: string;
  viewCount?: number;
  externalUrl?: string;
  slug?: string;
}

export const AUTHENTIC_NEWS_VISUALS = [
  "/carousel/hero-desktop.jpg",
  "/images/convention_center.jpg",
  "/images/cybernetics_ai.jpg",
  "/images/sheraton-saigon-card.jpg",
  "/images/hcmc_skyline.jpg",
  "/images/attractions/nguyen-hue.jpg",
  "/images/attractions/independence-palace.jpg",
  "/images/attractions/notre-dame.jpg",
] as const;

const INAPPROPRIATE_NEWS_IMAGE_PATTERN =
  /^\/news\/|^\/api\/images\/|^\/uploads\/|^\/login\/posters\/hcmute-gate|gtsd|top-50|doanh[\s_-]*nghiep|hoi-thao|aun\.|4\.0-tech|khoi[\s_-]*nghiep|giai-nha-robot|vina-ute|hydro\.|freshman|student-gate|landmark81\.jpg|opera-house\.jpg/i;

export function isInappropriateNewsImage(image?: string | null): boolean {
  if (!image || !image.trim()) return false;
  return INAPPROPRIATE_NEWS_IMAGE_PATTERN.test(image.trim());
}

function getPreferredVisualForItem(
  item: Pick<NewsItem, "title" | "category" | "slug" | "id">
): string {
  const haystack = `${item.title} ${item.category} ${item.slug || ""} ${item.id}`.toLowerCase();
  if (/sheraton|venue|hotel/.test(haystack)) {
    return "/images/sheraton-saigon-card.jpg";
  }
  if (/visa|e-visa|travel|arrival|host|hcm-ute/.test(haystack)) {
    return "/images/hcmc_skyline.jpg";
  }
  if (/special session|tutorial|workshop|proposal/.test(haystack)) {
    return "/images/convention_center.jpg";
  }
  if (/69|topic|track|pillar|cybernetics|program/.test(haystack)) {
    return "/images/cybernetics_ai.jpg";
  }
  if (/call for papers|cfp|symbiosis/.test(haystack)) {
    return "/carousel/hero-desktop.jpg";
  }
  if (/deadline|submission|paper/.test(haystack)) {
    return "/images/attractions/nguyen-hue.jpg";
  }
  return AUTHENTIC_NEWS_VISUALS[0];
}

export function sanitizeNewsItems(items: NewsItem[]): NewsItem[] {
  const usedVisuals = new Set<string>();
  items.forEach((item) => {
    if (item.image && !isInappropriateNewsImage(item.image)) {
      usedVisuals.add(item.image);
    }
  });

  return items.map((item, idx) => {
    if (!isInappropriateNewsImage(item.image)) {
      return item;
    }

    const preferred = getPreferredVisualForItem(item);
    let chosen = preferred;
    if (usedVisuals.has(chosen)) {
      const nextUnused = AUTHENTIC_NEWS_VISUALS.find((v) => !usedVisuals.has(v));
      chosen =
        nextUnused ||
        AUTHENTIC_NEWS_VISUALS[idx % AUTHENTIC_NEWS_VISUALS.length];
    }
    usedVisuals.add(chosen);

    return {
      ...item,
      image: chosen,
    };
  });
}

export function getNewsDetailUrl(news: NewsItem): string {
  if (news.slug) return `/news/${news.slug}`;
  if (news.id === "news-host-hcmute") return `/news/hcm-ute-to-host-ieee-smc-2027-vietnam`;
  return `/news/${news.id}`;
}

export const DEFAULT_NEWS_ITEMS: NewsItem[] = [
  {
    id: "news-cfp-2027",
    slug: "news-cfp-2027",
    title: "IEEE SMC 2027 Call for Papers Released: Human-AI Symbiosis",
    date: "10/15/2026",
    day: "15",
    month: "10",
    year: "2026",
    category: "Call for Papers",
    summary:
      "Submissions are invited across 69 technical topics in Systems Science & Engineering, Cybernetics, and Human-Machine Systems.",
    content:
      "Hosted by Ho Chi Minh City University of Technology and Engineering, the 2027 IEEE International Conference on Systems, Man, and Cybernetics will take place October 6–10, 2027 at the Sheraton Saigon Grand Opera Hotel in Ho Chi Minh City, Vietnam. Full 4–6 page manuscripts in IEEE two-column format are invited across Systems Science & Engineering, Cybernetics, and Human-Machine Systems.",
    image: "/carousel/hero-desktop.jpg",
    viewCount: 3420,
    externalUrl: "/submissions",
  },
  {
    id: "news-proposals-deadline",
    slug: "news-proposals-deadline",
    title: "Special Sessions, Tutorials & Workshops Proposals Due February 15, 2027",
    date: "10/25/2026",
    day: "25",
    month: "10",
    year: "2026",
    category: "Special Sessions",
    summary:
      "Organizers are invited to submit proposals for Special Sessions, Tutorials, and Workshops by February 15, 2027.",
    content:
      "Researchers and industry leaders are invited to propose organized Special Sessions, technical Tutorials, and pre-conference Workshops for IEEE SMC 2027. Formal acceptance notifications for proposals will be announced on March 04, 2027.",
    image: "/images/convention_center.jpg",
    viewCount: 2150,
    externalUrl: "/submissions#dates",
  },
  {
    id: "news-paper-submission-deadline",
    slug: "news-paper-submission-deadline",
    title: "Full Paper Submission Deadline: April 08, 2027",
    date: "10/28/2026",
    day: "28",
    month: "10",
    year: "2026",
    category: "Deadline",
    summary:
      "Regular, Special Session, and Workshop full papers are due April 08, 2027, with acceptance notification on May 30, 2027.",
    content:
      "All manuscripts must be written in English and submitted electronically in PDF format using official IEEE Word or LaTeX conference templates. Accepted and presented papers will be submitted for inclusion in IEEE Xplore.",
    image: "/images/attractions/nguyen-hue.jpg",
    viewCount: 4890,
    externalUrl: "/submissions",
  },
  {
    id: "news-venue-sheraton",
    slug: "news-venue-sheraton",
    title: "Sheraton Saigon Grand Opera Hotel Confirmed as Conference Venue",
    date: "11/01/2026",
    day: "01",
    month: "11",
    year: "2026",
    category: "Announcement",
    summary:
      "Five days of keynotes, oral sessions, and gala networking at 88 Dong Khoi Street in central District 1, Ho Chi Minh City.",
    content:
      "Located at 88 Dong Khoi Street in District 1, Sheraton Saigon Grand Opera Hotel places IEEE SMC 2027 attendees steps away from Saigon Opera House, Metro Line 1 Opera House Station, and Nguyen Hue Walking Boulevard.",
    image: "/images/sheraton-saigon-card.jpg",
    viewCount: 2980,
    externalUrl: "/travel",
  },
  {
    id: "news-visa-portal",
    slug: "news-visa-portal",
    title: "Official Vietnam 90-Day Electronic Visa Guide for International Delegates",
    date: "11/02/2026",
    day: "02",
    month: "11",
    year: "2026",
    category: "Announcement",
    summary:
      "International delegates can apply online for 90-day single or multiple-entry Vietnam visas at evisa.gov.vn.",
    content:
      "The organizing committee has published travel and visa guidance for international attendees. Citizens of all countries and territories are eligible to apply directly through Vietnam's official government portal at https://evisa.gov.vn.",
    image: "/images/hcmc_skyline.jpg",
    viewCount: 3120,
    externalUrl: "https://evisa.gov.vn",
  },
  {
    id: "news-technical-pillars",
    slug: "news-technical-pillars",
    title: "Explore All 69 CFP Topics Across SSE, Cybernetics & Human-Machine Systems",
    date: "10/12/2026",
    day: "12",
    month: "10",
    year: "2026",
    category: "Program",
    summary:
      "Search across 27 Systems Science, 28 Cybernetics, and 14 Human-Machine Systems topics from the official CFP brochure.",
    content:
      "The IEEE SMC 2027 technical scope spans 27 topics in Systems Science & Engineering, 28 topics in Cybernetics, and 14 topics in Human-Machine Systems, covering agentic AI, robotics, brain-computer interfaces, and sustainable smart infrastructure.",
    image: "/images/cybernetics_ai.jpg",
    viewCount: 2740,
    externalUrl: "/#tracks",
  },
];
