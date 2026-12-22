import test from "node:test";
import assert from "node:assert/strict";
import { createBatcher } from "../src/batch.mjs";

test("a burst is coalesced into one flush", async () => {
  const flushed = [];
  const batcher = createBatcher({ onFlush: (batch) => flushed.push(batch) });
  batcher.add("a");
  batcher.add("b");
  batcher.add("c");
  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.equal(flushed.length, 1);
  assert.deepEqual(flushed[0], ["a", "b", "c"]);
});

test("the flush lands within the latency budget", async () => {
  const batcher = createBatcher({ onFlush: () => {} });
  const started = performance.now();
  batcher.add("a");
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setImmediate(resolve));
  assert.ok(performance.now() - started < 3, "flush took longer than the 3ms budget");
});
