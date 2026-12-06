import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaKeepAliveStarted: boolean | undefined;
};

function createPrismaClient(): PrismaClient {
  const client = new PrismaClient({
    log: [
      { emit: "event", level: "error" },
      { emit: "event", level: "warn" },
    ],
  });

  // Filter out benign transient socket close events caused by Neon pooler auto-suspends.
  // Prisma engine automatically discards dead idle sockets and reconnects on next query.
  client.$on("error", (e) => {
    if (e.message?.includes("Closed") || e.message?.includes("kind: Closed")) {
      return;
    }
    console.error("[Prisma Error]", e.message);
  });

  client.$on("warn", (e) => {
    console.warn("[Prisma Warn]", e.message);
  });

  return client;
}

function isClientValid(client: unknown): boolean {
  if (!client || typeof client !== "object") return false;
  const c = client as Record<string, unknown> & {
    _runtimeDataModel?: {
      models?: { User?: { fields?: Array<{ name: string }> } };
    };
  };
  const hasModels = Boolean(c.registration && c.mediaFile && c.emailTemplate);
  const userFields = c._runtimeDataModel?.models?.User?.fields;
  const hasProfileData =
    Array.isArray(userFields) &&
    userFields.some((f) => f.name === "profileData");
  return hasModels && hasProfileData;
}

export const prisma = isClientValid(globalForPrisma.prisma)
  ? (globalForPrisma.prisma as PrismaClient)
  : createPrismaClient();

// Persist singleton across HMR and server invocations in all environments
globalForPrisma.prisma = prisma;

// Keep remote Neon pooler warm during active Next.js server runtime (never blocks exit via .unref())
const isNextRuntime = Boolean(process.env.NEXT_RUNTIME);
const isBuildPhase = Boolean(process.env.NEXT_PHASE);

if (isNextRuntime && !isBuildPhase && !globalForPrisma.prismaKeepAliveStarted) {
  globalForPrisma.prismaKeepAliveStarted = true;
  prisma.$connect().catch(() => {});
  const timer = setInterval(() => {
    prisma.$queryRaw`SELECT 1`.catch(() => {});
  }, 180_000);
  if (typeof timer.unref === "function") {
    timer.unref();
  }
}

export default prisma;
