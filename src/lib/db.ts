import { AsyncLocalStorage } from "node:async_hooks";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";

/**
 * Bump when Prisma schema fields change so dev HMR drops a stale client
 * (otherwise Turbopack keeps an old PrismaClient and throws Unknown field).
 */
const PRISMA_SCHEMA_REV = "story-card-v18";
const dbRetry = new AsyncLocalStorage<true>();

const READ_OPS = new Set([
  "findUnique",
  "findUniqueOrThrow",
  "findFirst",
  "findFirstOrThrow",
  "findMany",
  "count",
  "aggregate",
  "groupBy",
]);

/** Jaringan Supabase putus-nyambung (WSL). Bukan error skema. */
export function isTransientDbError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const e = error as { code?: string; message?: string };
  const code = e.code ?? "";
  const message = e.message ?? "";
  const body = (e as { body?: { code?: string; message?: string } }).body;
  const transient =
    code === "ETIMEDOUT" ||
    code === "ECONNRESET" ||
    code === "ECONNREFUSED" ||
    code === "P1001" ||
    code === "P1002" ||
    code === "P1017" ||
    body?.code === "FAILED_TO_GET_SESSION" ||
    message.includes("ETIMEDOUT") ||
    message.includes("ECONNRESET") ||
    message.includes("Failed to get session") ||
    (body?.message?.includes("Failed to get session") ?? false) ||
    message.includes("Connection terminated unexpectedly");
  if (transient) return true;
  const cause = (e as { cause?: unknown }).cause;
  return cause != null && cause !== error && isTransientDbError(cause);
}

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
  globalForPrisma.prisma = undefined;
  globalForPrisma.pgPool = undefined;
  globalForPrisma.prismaSchemaRev = undefined;
}

function createPrismaClient(): PrismaClient {
  const pool = globalForPrisma.pgPool ?? createPool();
  globalForPrisma.pgPool = pool;
  const adapter = new PrismaPg(pool);
  const base = new PrismaClient({
    adapter,
    log: ["warn"],
  });
  return base.$extends({
    query: {
      $allModels: {
        async $allOperations({ operation, args, query }) {
          try {
            return await query(args);
          } catch (error) {
            if (
              dbRetry.getStore() ||
              !READ_OPS.has(operation) ||
              !isTransientDbError(error)
            ) {
              throw error;
            }
            return dbRetry.run(true, () => query(args));
          }
        },
      },
    },
  }) as unknown as PrismaClient;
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
