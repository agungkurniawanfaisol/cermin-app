import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";

/**
 * Bump when Prisma schema fields change so dev HMR drops a stale client
 * (otherwise Turbopack keeps an old PrismaClient and throws Unknown field).
 */
const PRISMA_SCHEMA_REV = "session-phase-quiz-v13";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pgPool: Pool | undefined;
  prismaSchemaRev?: string;
};

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Set it in Vercel → Settings → Environment Variables.",
    );
  }
  const pool = new Pool({
    connectionString,
    // Supabase transaction pooler: small warm pool; keepAlive drops dead sockets
    max: 5,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 30_000,
    keepAlive: true,
    keepAliveInitialDelayMillis: 10_000,
    allowExitOnIdle: false,
  });
  pool.on("error", (err) => {
    console.error("[pg] idle client error:", err.message);
  });
  return pool;
}

function discardPoolAndClient(): void {
  const oldClient = globalForPrisma.prisma;
  const oldPool = globalForPrisma.pgPool;
  globalForPrisma.prisma = undefined;
  globalForPrisma.pgPool = undefined;
  globalForPrisma.prismaSchemaRev = undefined;
  // shortcut: fire-and-forget teardown; next getPrismaClient makes a fresh pool
  if (oldClient) void oldClient.$disconnect().catch(() => undefined);
  if (oldPool) void oldPool.end().catch(() => undefined);
}

function createPrismaClient(): PrismaClient {
  const pool = globalForPrisma.pgPool ?? createPool();
  globalForPrisma.pgPool = pool;
  const adapter = new PrismaPg(pool);
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

function getPrismaClient(): PrismaClient {
  if (
    process.env.NODE_ENV !== "production" &&
    globalForPrisma.prisma &&
    globalForPrisma.prismaSchemaRev !== PRISMA_SCHEMA_REV
  ) {
    discardPoolAndClient();
  }

  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient();
    globalForPrisma.prismaSchemaRev = PRISMA_SCHEMA_REV;
  }
  return globalForPrisma.prisma;
}

/**
 * Lazy proxy — jangan init pool saat import modul.
 * Next/Vercel "Collecting page data" mengimpor route handlers tanpa DATABASE_URL.
 */
export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getPrismaClient();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
