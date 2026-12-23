import test from "node:test";
import assert from "node:assert/strict";
import { config, ROOT, requireGithub } from "../../src/config.mjs";

test("paths are absolute and rooted in the project", () => {
  assert.ok(config.paths.log.startsWith(ROOT));
  assert.ok(config.paths.state.endsWith("state.json"));
  assert.ok(config.paths.app.endsWith("notes-api"));
});

test("the shift window and tick are numbers", () => {
  assert.equal(typeof config.shiftHours, "number");
  assert.equal(typeof config.tickSeconds, "number");
  assert.ok(config.shiftHours > 0);
});

test("the github guard is a function", () => {
  assert.equal(typeof requireGithub, "function");
});
