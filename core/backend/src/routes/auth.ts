import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { hashPassword } from "../lib/password.js";
import { signupSchema } from "../lib/validation.js";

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

  const user = await prisma.user.create({
    data: { email, username, passwordHash },
    select: { id: true, email: true, username: true },
  });

  res.status(201).json(user);
});
