import http from "node:http";

const PORT: number = Number(process.env['PORT'] ?? 4000)

const server: http.Server = http.createServer((req, res) => {
  if (req.method == "GET" && req.url == "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "not found" }));
});

server.listen(PORT, () => {
  console.log(`backend listening on port ${PORT}`);
});

process.on("SIGTERM", () => {
  server.close(() => process.exit(0));
});
