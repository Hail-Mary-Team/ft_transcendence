import type { CookieOptions } from "express";
import { prisma } from "../db.js";

export const SESSION_COOKIE_NAME = "sid";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const CLEANUP_INTERVAL_MS = 60 * 60 * 1000; // 1 hour

export const sessionClearCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",
};

export const sessionCookieOptions: CookieOptions = {
  ...sessionClearCookieOptions,
  maxAge: SESSION_TTL_MS,
};

export async function cleanupExpiredSessions(): Promise<number> {
  const { count } = await prisma.session.deleteMany({
    where: {
      expiresAt: { lte: new Date() },
    },
  });
  return count;
}

export function startSessionCleanupJob(): NodeJS.Timeout {
  const run = () => {
    cleanupExpiredSessions().catch((err) => {
      console.error("expired session cleanup failed:", err);
    });
  };

  run();
  return setInterval(run, CLEANUP_INTERVAL_MS);
}
