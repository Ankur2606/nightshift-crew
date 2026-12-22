import test from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../src/store.mjs";

test("create returns a note with an id and timestamps", () => {
  const store = createStore();
  const note = store.create({ title: "Ship the release", body: "tag and push", tags: ["work"] });
  assert.equal(typeof note.id, "string");
  assert.ok(note.createdAt > 0);
  assert.deepEqual(note.tags, ["work"]);
});

test("update keeps the id and records an event", () => {
  const store = createStore();
  const note = store.create({ title: "Draft", body: "", tags: [] });
  const updated = store.update(note.id, { title: "Final" });
  assert.equal(updated.id, note.id);
  assert.equal(updated.title, "Final");
  assert.equal(store.events().length, 2);
});

test("remove reports whether the note existed", () => {
  const store = createStore();
  const note = store.create({ title: "Temp", body: "", tags: [] });
  assert.equal(store.remove(note.id), true);
  assert.equal(store.remove(note.id), false);
});

test("search matches title and body, and ignores an empty term", () => {
  const store = createStore();
  store.create({ title: "Groceries", body: "milk and bread", tags: ["home"] });
  store.create({ title: "Release notes", body: "shipped the cache fix", tags: ["work"] });
  assert.equal(store.search("milk").length, 1);
  assert.equal(store.search("CACHE").length, 1);
  assert.equal(store.search("   ").length, 0);
});

test("list filters by tag", () => {
  const store = createStore();
  store.create({ title: "One", body: "", tags: ["work"] });
  store.create({ title: "Two", body: "", tags: ["home"] });
  assert.equal(store.list({ tag: "work" }).length, 1);
  assert.equal(store.list().length, 2);
});
