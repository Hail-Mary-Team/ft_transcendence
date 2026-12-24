import type { CookieOptions } from "express";

export const SESSION_COOKIE_NAME = "sid";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export const sessionCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",
  maxAge: SESSION_TTL_MS,
};
