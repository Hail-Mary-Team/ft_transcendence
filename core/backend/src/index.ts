import express from "express";

const PORT: number = Number(process.env["PORT"] ?? 4000);

const app = express();
app.use(express.json());

const api = express.Router();

api.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", api);

const server = app.listen(PORT, () => {
  console.log(`backend listening on port ${PORT}`);
});

process.on("SIGTERM", () => {
  server.close(() => process.exit(0));
});
