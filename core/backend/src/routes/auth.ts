import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { Prisma } from "../generated/prisma/client.js";
import { signupSchema } from "../lib/validation.js";
import { hashPassword, verifyPassword } from "../lib/password.js";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  sessionClearCookieOptions,
  getSessionUser,
  sessionCookieOptions,
} from "../lib/session.js";
import { loginSchema } from "../lib/validation.js";
import { loginLimiter } from "../middleware/rateLimit.js";

export const authRouter = Router();

authRouter.post("/signup", async (req, res) => {
  const result = signupSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      error: "Invalid input",
      fields: z.flattenError(result.error).fieldErrors,
    });
    return;
  }

  const { email, username, password } = result.data;
  const passwordHash = await hashPassword(password);

  try {
    const user = await prisma.user.create({
      data: { email, username, passwordHash },
      select: { id: true, email: true, username: true },
    });

    res.status(201).json(user);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const emailTaken = await prisma.user.findUnique({
        where: { email },
        select: { id: true },
      });
      if (emailTaken) {
        res.status(409).json({
          error: "Email already used",
          fields: { email: ["Email already used"] },
        });
        return;
      }

      const usernameTaken = await prisma.user.findUnique({
        where: { username },
        select: { id: true },
      });
      if (usernameTaken) {
        res.status(409).json({
          error: "Username already taken",
          fields: { username: ["Username already taken"] },
        });
        return;
      }
    }

    throw error;
  }
});

const INVALID_CREDENTIALS_ERROR = "invalid credentials";

authRouter.post("/login", loginLimiter, async (req, res) => {
  const result = loginSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      error: "validation failed",
      fields: z.flattenError(result.error).fieldErrors,
    });
    return;
  }

  const { email, password } = result.data;

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      username: true,
      createdAt: true,
      passwordHash: true,
    },
  });

  if (!user || !user.passwordHash) {
    res.status(401).json({ error: INVALID_CREDENTIALS_ERROR });
    return;
  }

  const isValid = await verifyPassword(user.passwordHash, password);
  if (!isValid) {
    res.status(401).json({ error: INVALID_CREDENTIALS_ERROR });
    return;
  }

  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const session = await prisma.session.create({
    data: {
      userId: user.id,
      expiresAt,
    },
    select: { id: true },
  });

  res.cookie(SESSION_COOKIE_NAME, session.id, sessionCookieOptions);
  res.status(200).json({
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      createdAt: user.createdAt,
    },
  });
});

authRouter.post("/logout", async (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME];

  if (typeof sid === "string" && sid.length > 0 && sid.length <= 128) {
    await prisma.session.deleteMany({
      where: { id: sid },
    });
  }

  res.clearCookie(SESSION_COOKIE_NAME, sessionClearCookieOptions);
  res.status(204).end();
});

authRouter.get("/me", async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const user = await getSessionUser(req, res);
  res.status(200).json({ user });
});


