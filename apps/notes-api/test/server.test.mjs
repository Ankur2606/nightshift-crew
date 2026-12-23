import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";

const PORT = 18000 + Math.floor(Math.random() * 2000);

async function startServer() {
  const child = spawn(process.execPath, ["src/server.mjs"], {
    cwd: new URL("..", import.meta.url).pathname,
    env: { ...process.env, PORT: String(PORT) },
    stdio: ["ignore", "pipe", "pipe"]
  });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("server did not start")), 8000);
    child.stdout.on("data", (chunk) => {
      if (String(chunk).includes("listening")) {
        clearTimeout(timer);
        resolve();
      }
    });
    child.on("exit", (code) => reject(new Error(`server exited early with ${code}`)));
  });
  return child;
}

const url = (path) => `http://127.0.0.1:${PORT}${path}`;

test("the server answers over http and shuts down cleanly", async () => {
  const child = await startServer();
  try {
    const created = await fetch(url("/notes"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "from the wire", body: "written over http" })
    });
    assert.equal(created.status, 201);
    const note = await created.json();
    assert.equal(note.title, "from the wire");

    const listed = await fetch(url("/notes"));
    assert.equal(listed.status, 200);
    const body = await listed.json();
    assert.ok(body !== undefined && body !== null);

    const bad = await fetch(url("/notes"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{not json"
    });
    assert.equal(bad.status, 400);
    assert.deepEqual(await bad.json(), { error: "invalid json" });

    const missing = await fetch(url("/nope"));
    assert.equal(missing.status, 404);
  } finally {
    child.kill("SIGTERM");
    await once(child, "exit");
  }
});
