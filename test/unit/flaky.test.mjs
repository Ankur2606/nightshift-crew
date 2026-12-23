import test from "node:test";
import assert from "node:assert/strict";
import { huntFlaky } from "../../src/flaky.mjs";

test("hunting reports one result per run", () => {
  const hunt = huntFlaky({ runs: 2 });
  assert.equal(hunt.runs, 2);
  assert.equal(hunt.passed + hunt.failed, 2);
  assert.ok(Array.isArray(hunt.flakyTests));
});
