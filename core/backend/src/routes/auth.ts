import { Router } from "express";
import { z } from "zod";
import { signupSchema } from "../lib/validation.js";

export const authRouter = Router();

authRouter.post("/signup", (req, res) => {
  const result = signupSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      error: "Invalid input",
      fields: z.flattenError(result.error).fieldErrors,
    });
    return;
  }

  res.status(501).json({ error: "Signup is not implemented yet" });
});
