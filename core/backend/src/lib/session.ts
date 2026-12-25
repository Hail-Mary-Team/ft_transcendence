import type { CookieOptions, Request, Response } from "express";
import { prisma } from "../db.js";

export const SESSION_COOKIE_NAME = "sid";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const CLEANUP_INTERVAL_MS = 60 * 60 * 1000; // 1 hour

export type AuthUser = {
  id: number;
  email: string;
  username: string;
  createdAt: Date;
};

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

export async function getSessionUser(
  req: Request,
  res: Response
): Promise<AuthUser | null> {
  const sid = req.cookies?.[SESSION_COOKIE_NAME];

  if (typeof sid !== "string" || sid.length === 0 || sid.length > 128) {
    return null;
  }

  const session = await prisma.session.findUnique({
    where: { id: sid },
    select: {
      id: true,
      expiresAt: true,
      user: {
        select: {
          id: true,
          email: true,
          username: true,
          createdAt: true,
        },
      },
    },
  });

  if (!session) {
    res.clearCookie(SESSION_COOKIE_NAME, sessionClearCookieOptions);
    return null;
  }

  if (session.expiresAt <= new Date()) {
    await prisma.session.deleteMany({ where: { id: session.id } });
    res.clearCookie(SESSION_COOKIE_NAME, sessionClearCookieOptions);
    return null;
  }

  return session.user;
}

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
