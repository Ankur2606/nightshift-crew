import test from "node:test";
import assert from "node:assert/strict";
import { git } from "../../src/log.mjs";

test("git runs against the project and returns trimmed output", () => {
  const branch = git(["rev-parse", "--abbrev-ref", "HEAD"]);
  assert.equal(typeof branch, "string");
  assert.ok(branch.length > 0);
});

test("a failed git call is swallowed only when the caller allows it", () => {
  assert.equal(git(["rev-parse", "--verify", "no-such-ref-here"], { allowFail: true }), "");
  assert.throws(() => git(["rev-parse", "--verify", "no-such-ref-here"]));
});

test("a git failure is reported unless the caller opts out", () => {
  assert.throws(() => git(["rev-parse", "--verify", "no-such-ref"]));
  assert.equal(git(["rev-parse", "--verify", "no-such-ref"], { allowFail: true }), "");
});
