import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { Prisma } from "../generated/prisma/client.js";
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
