import { Router } from "express";

export const authRouter = Router();

authRouter.post("/signup", (_req, res) => {
  res.status(501).json({ error: "Signup is not implemented yet" });
});

