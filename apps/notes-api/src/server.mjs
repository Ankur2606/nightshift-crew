import { createServer } from "node:http";
import { createApp } from "./app.mjs";

const PORT = Number(process.env.PORT ?? 8080);
const app = createApp();

const server = createServer((req, res) => {
  const chunks = [];
  req.on("data", (chunk) => chunks.push(chunk));
  req.on("end", () => {
    let payload;
    if (chunks.length > 0) {
      try {
        payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      } catch {
        res.writeHead(400, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: "invalid json" }));
        return;
      }
    }
    const result = app.handle(req.method ?? "GET", req.url ?? "/", payload);
    res.writeHead(result.status, { "content-type": "application/json" });
    res.end(result.body === null ? "" : JSON.stringify(result.body));
  });
});

server.listen(PORT, () => {
  console.log(`notes-api listening on ${PORT}`);
});
