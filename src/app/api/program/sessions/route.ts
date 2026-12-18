import { Prisma } from "@prisma/client";
import { cmsService } from "@/services";
import { prisma, requireAdminRequest, apiSuccess, apiError, revalidatePagePaths } from "@/lib";
import { extractPageBlocks } from "@/lib/page-blocks";

export const dynamic = "force-dynamic";

const PROGRAM_SESSIONS_KEY = "program_sessions";

const INITIAL_DB_SESSIONS = [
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
        authors: "Submit 4–6 page IEEE manuscript by April 08, 2027",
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
        authors: "Submit 4–6 page IEEE manuscript by April 08, 2027",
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
];

export async function GET() {
  try {
    let record = await prisma.setting.findUnique({
      where: { key: PROGRAM_SESSIONS_KEY },
    });

    if (!record) {
      record = await prisma.setting.create({
        data: {
          key: PROGRAM_SESSIONS_KEY,
          data: INITIAL_DB_SESSIONS as unknown as Prisma.InputJsonValue,
        },
      });
    }

    const sessions = Array.isArray(record.data) ? record.data : INITIAL_DB_SESSIONS;

    const res = apiSuccess({
      sessions,
      updatedAt: record.updatedAt,
    });
    res.headers.set(
      "Cache-Control",
      "private, no-cache, no-store, max-age=0, must-revalidate"
    );
    return res;
  } catch (error: unknown) {
    return apiError(error, 500, "Failed to load technical sessions from database");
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
