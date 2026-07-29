import { PrismaClient } from "@prisma/client";

/**
 * Singleton PrismaClient for Next.js.
 *
 * In development, Next.js hot-reload creates new module instances on every
 * change, which would exhaust the database connection pool. We store the
 * client on the global object so it survives module re-evaluation.
 *
 * In production, `globalThis.prisma` is undefined so a fresh client is
 * created once per process lifetime.
 */

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
