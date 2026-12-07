import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  const client = new PrismaClient({
    log: [
      { emit: "event", level: "error" },
      { emit: "event", level: "warn" },
    ],
  });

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

globalForPrisma.prisma = prisma;

export default prisma;
