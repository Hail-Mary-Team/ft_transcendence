import type { NextFunction, Request, Response } from "express";
import { getSessionUser, type AuthUser } from "../lib/session.js";

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const user = await getSessionUser(req, res);

  if (!user) {
    res.status(401).json({ error: "unauthorized" });
    return;
  }

  req.user = user;
  next();
}
