import { Prisma } from "@prisma/client";
import { cmsService } from "@/services";
import {
  prisma,
  withTimeout,
  requireAdminRequest,
  apiSuccess,
  apiError,
  revalidatePagePaths,
} from "@/lib";
import { extractPageBlocks } from "@/lib/page-blocks";

export const dynamic = "force-dynamic";

const PROGRAM_SESSIONS_KEY = "program_sessions";

interface StoredPaperItem {
  id: string;
  title: string;
  authors: string;
  time: string;
}

interface StoredSessionItem {
  id: string;
  code: string;
  title: string;
  track: string;
  trackName: string;
  day: string;
  dayLabel: string;
  timeSlot: string;
  room: string;
  chair: string;
  coChair?: string;
  papers: StoredPaperItem[];
}

const INITIAL_DB_SESSIONS: StoredSessionItem[] = [
  {
    id: "s4",
    code: "WeW01",
    title: "Pre-Conference Workshops, Tutorials & Special Session Symposia",
    track: "WS",
    trackName: "Workshops & Tutorials",
    day: "2027-10-06",
    dayLabel: "Day 1 · Oct 6, 2027",
    timeSlot: "09:00 – 12:30",
    room: "Lotus Hall 1–2",
    chair: "Workshops & Tutorials Chairs",
    papers: [
      {
        id: "WS-PREVIEW-01",
        title: "Proposal Submission Open Until February 15, 2027",
        authors: "Accepted Special Sessions, Tutorials & Workshops notified March 04, 2027",
        time: "09:00 – 12:30",
      },
    ],
  },
  {
    id: "s1",
    code: "ThA01",
    title: "Autonomous Systems, Robotics & Model Predictive Control",
    track: "SSE",
    trackName: "Systems Science & Engineering",
    day: "2027-10-07",
    dayLabel: "Day 2 · Oct 7, 2027",
    timeSlot: "10:45 – 12:15",
    room: "Grand Ballroom A",
    chair: "SSE Technical Program Committee",
    coChair: "Robotics & Mechatronics Track Chairs",
    papers: [
      {
        id: "SSE-PREVIEW-01",
        title: "Indicative Oral Slot — Multi-Agent Control & Autonomous Navigation",
        authors: "Final accepted PaperCept papers assigned after May 30, 2027 notification",
        time: "10:45 – 11:05",
      },
      {
        id: "SSE-PREVIEW-02",
        title: "Indicative Oral Slot — Smart Grids, Digital Twins & Industrial Automation",
        authors: "Submit 6-page IEEE manuscript by April 08, 2027",
        time: "11:05 – 11:25",
      },
    ],
  },
  {
    id: "s2",
    code: "ThB02",
    title: "Deep Learning, Computational Intelligence & Biomedical Cybernetics",
    track: "CYB",
    trackName: "Cybernetics",
    day: "2027-10-07",
    dayLabel: "Day 2 · Oct 7, 2027",
    timeSlot: "13:30 – 15:00",
    room: "Grand Ballroom B",
    chair: "CYB Technical Program Committee",
    coChair: "Machine Learning & Fuzzy Systems Track Chairs",
    papers: [
      {
        id: "CYB-PREVIEW-01",
        title: "Indicative Oral Slot — Agentic AI, Foundation Models & Evolutionary Optimization",
        authors: "Final accepted PaperCept papers assigned after May 30, 2027 notification",
        time: "13:30 – 13:50",
      },
      {
        id: "CYB-PREVIEW-02",
        title: "Indicative Oral Slot — Neuro-Symbolic Learning & Trustworthy Cybernetics",
        authors: "Submit 6-page IEEE manuscript by April 08, 2027",
        time: "13:50 – 14:10",
      },
    ],
  },
  {
    id: "s3",
    code: "FrA01",
    title: "Human-AI Symbiosis, Brain-Computer Interfaces & Wearable Systems",
    track: "HMS",
    trackName: "Human-Machine Systems",
    day: "2027-10-08",
    dayLabel: "Day 3 · Oct 8, 2027",
    timeSlot: "10:45 – 12:15",
    room: "Saigon Hall 1",
    chair: "HMS Technical Program Committee",
    coChair: "Human Factors & Interactive Systems Track Chairs",
    papers: [
      {
        id: "HMS-PREVIEW-01",
        title: "Indicative Oral Slot — Shared Autonomy, Exoskeletons & Cognitive Ergonomics",
        authors: "Final accepted PaperCept papers assigned after May 30, 2027 notification",
        time: "10:45 – 11:05",
      },
    ],
  },
  {
    id: "s3-ss",
    code: "SaS01",
    title: "Invited Special Sessions — Trustworthy Agentic AI & Smart Healthcare",
    track: "SS",
    trackName: "Special Sessions",
    day: "2027-10-09",
    dayLabel: "Day 4 · Oct 9, 2027",
    timeSlot: "13:30 – 15:00",
    room: "Mekong Hall 2",
    chair: "Special Sessions Program Chairs",
    coChair: "Invited Special Session Organizers",
    papers: [
      {
        id: "SS-PREVIEW-01",
        title: "Special Session Proposals Due February 15, 2027 · Full Papers Due April 08, 2027",
        authors: "Accepted Special Session schedules published after May 30, 2027",
        time: "13:30 – 15:00",
      },
    ],
  },
  {
    id: "s5",
    code: "SuP01",
    title: "Closing Plenary, IEEE SMC Society Awards & Future Symbiosis Panel",
    track: "SS",
    trackName: "Closing Plenary & Panels",
    day: "2027-10-10",
    dayLabel: "Day 5 · Oct 10, 2027",
    timeSlot: "09:30 – 12:30",
    room: "Grand Opera Ballroom",
    chair: "IEEE SMC 2027 General & Program Chairs",
    coChair: "IEEE SMC Society Awards Committee",
    papers: [
      {
        id: "SMC-PLENARY-05",
        title: "Closing Keynote & Industry-Academia Symbiosis Panel",
        authors: "Distinguished Plenary Speakers & Technical Track Chairs",
        time: "09:30 – 11:15",
      },
      {
        id: "SMC-AWARDS-05",
        title: "Best Paper, Best Student Paper & IEEE SMC 2028 Handover Ceremony",
        authors: "Submit 6-page IEEE manuscript by April 08, 2027",
        time: "11:15 – 12:30",
      },
    ],
  },
];

const CONFERENCE_DAYS = [
  "2027-10-06",
  "2027-10-07",
  "2027-10-08",
  "2027-10-09",
  "2027-10-10",
];

function fixManuscriptPageCopy(text: string | undefined): string {
  if (!text) return "";
  return text
    .replace(
      /Submit\s+4[–—-]6[- ]page\s+IEEE\s+manuscript(?:\s+by\s+April\s+0?8,\s*2027)?/gi,
      "Submit 6-page IEEE manuscript by April 08, 2027"
    )
    .replace(/\b4[–—-]6[- ]page\s+IEEE\s+manuscript\b/gi, "6-page IEEE manuscript");
}

function resolveCanonicalDay(day?: string, dayLabel?: string): string {
  if (day && /^\d{4}-\d{2}-\d{2}$/.test(day.trim())) {
    return day.trim();
  }
  const label = String(dayLabel || "");
  if (/Day\s*1|Oct\s*0?6/i.test(label)) return "2027-10-06";
  if (/Day\s*2|Oct\s*0?7/i.test(label)) return "2027-10-07";
  if (/Day\s*3|Oct\s*0?8/i.test(label)) return "2027-10-08";
  if (/Day\s*4|Oct\s*0?9/i.test(label)) return "2027-10-09";
  if (/Day\s*5|Oct\s*10/i.test(label)) return "2027-10-10";
  return day || "2027-10-99";
}

function parseStartMinutes(timeSlot?: string): number {
  const match = String(timeSlot || "").match(/(\d{1,2}):(\d{2})/);
  if (!match) return 9999;
  return Number(match[1]) * 60 + Number(match[2]);
}

function normalizeDbSessions(raw: unknown): StoredSessionItem[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return INITIAL_DB_SESSIONS;
  }

  const typed = raw.filter(
    (item): item is StoredSessionItem => Boolean(item && typeof item === "object")
  );
  if (typed.length === 0) {
    return INITIAL_DB_SESSIONS;
  }

  const hasLegacyFakeNames = typed.some(
    (s) =>
      /Nguyen Van B|Pham Thi C|Le Hoang D/i.test(`${s.chair || ""} ${s.coChair || ""}`) ||
      (s.papers || []).some((p) => /Sarah Connor/i.test(p?.authors || ""))
  );
  if (hasLegacyFakeNames) {
    return INITIAL_DB_SESSIONS;
  }

  const cleaned: StoredSessionItem[] = typed.map((s) => {
    const canonicalDay = resolveCanonicalDay(s.day, s.dayLabel);
    return {
      ...s,
      day: canonicalDay,
      title: fixManuscriptPageCopy(s.title),
      papers: Array.isArray(s.papers)
        ? s.papers.map((p) => ({
            ...p,
            title: fixManuscriptPageCopy(p?.title),
            authors: fixManuscriptPageCopy(p?.authors),
          }))
        : [],
    };
  });

  const presentDays = new Set(cleaned.map((s) => s.day));
  for (const confDay of CONFERENCE_DAYS) {
    if (!presentDays.has(confDay)) {
      const defaultsForDay = INITIAL_DB_SESSIONS.filter((s) => s.day === confDay);
      cleaned.push(...defaultsForDay);
    }
  }

  return cleaned.sort((a, b) => {
    const dayCmp = resolveCanonicalDay(a.day, a.dayLabel).localeCompare(
      resolveCanonicalDay(b.day, b.dayLabel)
    );
    if (dayCmp !== 0) return dayCmp;
    const timeCmp = parseStartMinutes(a.timeSlot) - parseStartMinutes(b.timeSlot);
    if (timeCmp !== 0) return timeCmp;
    return String(a.code || "").localeCompare(String(b.code || ""));
  });
}

function withNoStoreHeaders<T extends Record<string, unknown>>(payload: T) {
  const res = apiSuccess(payload);
  res.headers.set(
    "Cache-Control",
    "private, no-cache, no-store, max-age=0, must-revalidate"
  );
  return res;
}

export async function GET() {
  try {
    const record = await withTimeout(
      prisma.setting.findUnique({
        where: { key: PROGRAM_SESSIONS_KEY },
      }),
      4500,
      null
    );

    if (!record) {
      let seededUpdatedAt: Date | string = new Date().toISOString();
      try {
        const upserted = await withTimeout(
          prisma.setting.upsert({
            where: { key: PROGRAM_SESSIONS_KEY },
            update: {},
            create: {
              key: PROGRAM_SESSIONS_KEY,
              data: INITIAL_DB_SESSIONS as unknown as Prisma.InputJsonValue,
            },
          }),
          4500,
          null
        );
        if (upserted) {
          seededUpdatedAt = upserted.updatedAt;
          return withNoStoreHeaders({
            sessions: normalizeDbSessions(upserted.data),
            updatedAt: seededUpdatedAt,
          });
        }
      } catch {
        // Non-fatal: concurrent seed or unreachable DB falls back cleanly
      }
      return withNoStoreHeaders({
        sessions: INITIAL_DB_SESSIONS,
        updatedAt: seededUpdatedAt,
      });
    }

    const normalized = normalizeDbSessions(record.data);
    if (JSON.stringify(record.data) !== JSON.stringify(normalized)) {
      try {
        await withTimeout(
          prisma.setting.upsert({
            where: { key: PROGRAM_SESSIONS_KEY },
            update: {
              data: normalized as unknown as Prisma.InputJsonValue,
            },
            create: {
              key: PROGRAM_SESSIONS_KEY,
              data: normalized as unknown as Prisma.InputJsonValue,
            },
          }),
          3500,
          null
        );
      } catch {
        // Non-fatal best-effort heal
      }
    }

    return withNoStoreHeaders({
      sessions: normalized,
      updatedAt: record.updatedAt,
    });
  } catch (error: unknown) {
    console.warn(
      "[GET /api/program/sessions] Database unavailable, serving static 5-day schedule:",
      error instanceof Error ? error.message : error
    );
    return withNoStoreHeaders({
      sessions: INITIAL_DB_SESSIONS,
      updatedAt: new Date().toISOString(),
    });
  }
}

export async function PUT(request: Request) {
  const { errorResponse } = await requireAdminRequest();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const { sessions } = body;

    if (!Array.isArray(sessions)) {
      return apiError("sessions must be a JSON array", 400);
    }

    const updated = await prisma.setting.upsert({
      where: { key: PROGRAM_SESSIONS_KEY },
      update: {
        data: sessions as Prisma.InputJsonValue,
      },
      create: {
        key: PROGRAM_SESSIONS_KEY,
        data: sessions as Prisma.InputJsonValue,
      },
    });

    const allPages = await prisma.page.findMany({
      select: { id: true, slug: true, title: true, blocks: true, content: true },
    });
    for (const sessionsPage of allPages) {
      const currentBlocks = extractPageBlocks(sessionsPage);
      let pageChanged = false;
      const updatedBlocks = currentBlocks.map((b) => {
        if (b?.type === "TechnicalSessionsBlock") {
          pageChanged = true;
          return {
            ...b,
            props: { ...(b.props || {}), sessions },
          };
        }
        return b;
      });
      if (pageChanged) {
        const existingContent =
          sessionsPage.content && typeof sessionsPage.content === "object"
            ? (sessionsPage.content as Record<string, unknown>)
            : {};
        const existingRoot =
          existingContent.root && typeof existingContent.root === "object"
            ? (existingContent.root as Record<string, unknown>)
            : {};
        const savedSessionsPage = await prisma.page.update({
          where: { id: sessionsPage.id },
          data: {
            blocks: updatedBlocks as unknown as Prisma.InputJsonValue,
            content: {
              ...existingContent,
              root: {
                ...existingRoot,
                title: existingRoot.title || sessionsPage.title,
                slug: sessionsPage.slug,
              },
              content: updatedBlocks,
            } as unknown as Prisma.InputJsonValue,
            version: { increment: 1 },
          },
        });
        cmsService.setPageLkg({
          id: savedSessionsPage.id,
          slug: savedSessionsPage.slug,
          title: savedSessionsPage.title,
          blocks: savedSessionsPage.blocks,
          content: savedSessionsPage.content,
          version: savedSessionsPage.version,
          is_published: savedSessionsPage.isPublished,
          meta_title: savedSessionsPage.metaTitle,
          meta_description: savedSessionsPage.metaDescription,
          created_at: savedSessionsPage.createdAt.toISOString(),
          updated_at: savedSessionsPage.updatedAt.toISOString(),
        });
        revalidatePagePaths(sessionsPage.slug);
      }
    }
    revalidatePagePaths("program/sessions");

    return apiSuccess({
      sessions: updated.data,
      updatedAt: updated.updatedAt,
    });
  } catch (error: unknown) {
    return apiError(error, 500, "Failed to update technical sessions in database");
  }
}
