import test from "node:test";
import assert from "node:assert/strict";
import { createCache } from "../src/cache.mjs";

test("a value stays readable inside its ttl", () => {
  const cache = createCache({ ttlMs: 1000 });
  cache.set("k", "v");
  assert.equal(cache.get("k"), "v");
});

test("an entry is still readable just before its ttl and gone just after", async () => {
  const cache = createCache({ ttlMs: 30 });
  cache.set("k", "v");
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(cache.get("k"), "v");
  await new Promise((resolve) => setTimeout(resolve, 18));
  assert.equal(cache.get("k"), undefined);
});

test("clear empties the cache", () => {
  const cache = createCache();
  cache.set("a", 1);
  cache.set("b", 2);
  cache.clear();
  assert.equal(cache.size(), 0);
});
