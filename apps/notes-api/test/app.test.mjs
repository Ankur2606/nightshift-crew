import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.mjs";

test("create then list returns the note", () => {
  const app = createApp();
  const created = app.handle("POST", "/notes", { title: "Plan the week", body: "monday first" });
  assert.equal(created.status, 201);
  const listed = app.handle("GET", "/notes", undefined);
  assert.equal(listed.status, 200);
  assert.equal(listed.body.length, 1);
  assert.equal(listed.body[0].title, "Plan the week");
});

test("a bad payload is rejected with a 400", () => {
  const app = createApp();
  const result = app.handle("POST", "/notes", { title: "" });
  assert.equal(result.status, 400);
});

test("patch and delete move through the store", () => {
  const app = createApp();
  const created = app.handle("POST", "/notes", { title: "Draft", body: "text" });
  const patched = app.handle("PATCH", `/notes/${created.body.id}`, { title: "Done" });
  assert.equal(patched.status, 200);
  assert.equal(patched.body.title, "Done");
  const deleted = app.handle("DELETE", `/notes/${created.body.id}`, undefined);
  assert.equal(deleted.status, 204);
});

test("unknown routes and missing notes are 404", () => {
  const app = createApp();
  assert.equal(app.handle("GET", "/nope", undefined).status, 404);
  assert.equal(app.handle("DELETE", "/notes/missing", undefined).status, 404);
});

test("the list endpoint honours tag and query parameters", () => {
  const app = createApp();
  app.handle("POST", "/notes", { title: "Buy milk", body: "", tags: ["home"] });
  app.handle("POST", "/notes", { title: "File taxes", body: "", tags: ["work"] });
  const byTag = app.handle("GET", "/notes?tag=home", undefined);
  assert.equal(byTag.body.length, 1);
  const byQuery = app.handle("GET", "/notes?q=taxes", undefined);
  assert.equal(byQuery.body.length, 1);
});

test("the list endpoint combines tag and query parameters", () => {
  const app = createApp();
  app.handle("POST", "/notes", { title: "Buy milk", body: "", tags: ["home"] });
  app.handle("POST", "/notes", { title: "Pay bills", body: "", tags: ["home", "work"] });
  const filtered = app.handle("GET", "/notes?q=pay&tag=work", undefined);
  assert.equal(filtered.body.length, 1);
  assert.equal(filtered.body[0].title, "Pay bills");
});

test("the list endpoint honours tag and query together", () => {
  const app = createApp();
  app.handle("POST", "/notes", { title: "Milk", body: "", tags: ["home"] });
  app.handle("POST", "/notes", { title: "Taxes", body: "", tags: ["work"] });
  const result = app.handle("GET", "/notes?q=Milk&tag=home", undefined);
  assert.equal(result.body.length, 1);
  assert.equal(result.body[0].title, "Milk");
});

test("health reports the number of notes", () => {
  const app = createApp();
  app.handle("POST", "/notes", { title: "One", body: "" });
  const health = app.handle("GET", "/health", undefined);
  assert.deepEqual(health.body, { ok: true, notes: 1 });
});
