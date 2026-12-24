import express from "express";
import type { ErrorRequestHandler } from "express";
import { authRouter } from "./routes/auth.js";
import cookieParser from "cookie-parser";
import { startSessionCleanupJob } from "./lib/session.js";

const PORT: number = Number(process.env["PORT"] ?? 4000);

const app = express();
app.set("trust proxy", 1);
app.use(express.json());
app.use(cookieParser());

const api = express.Router();

api.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

api.use("/auth", authRouter);

app.use("/api", api);

app.use((_req, res) => {
  res.status(404).json({ error: "not found" });
});

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status: number = err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? "internal server error" : "bad request" });
};
app.use(errorHandler);

const cleanupTimer = startSessionCleanupJob();

const server = app.listen(PORT, () => {
  console.log(`backend listening on port ${PORT}`);
});

process.on("SIGTERM", () => {
  clearInterval(cleanupTimer);
  server.close(() => process.exit(0));
});
