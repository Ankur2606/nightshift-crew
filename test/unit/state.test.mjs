import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { hasDone, loadState, markDone, saveState } from "../../src/state.mjs";

const tempState = () => join(mkdtempSync(join(tmpdir(), "crew-state-")), "state.json");

test("a missing file loads an empty checkpoint", () => {
  const state = loadState(tempState());
  assert.equal(state.tickCount, 0);
  assert.deepEqual(state.completed, {});
});

test("a saved checkpoint reads back", () => {
  const path = tempState();
  const state = loadState(path);
  state.tickCount = 7;
  state.stage = "audit";
  saveState(state, path);
  const again = loadState(path);
  assert.equal(again.tickCount, 7);
  assert.equal(again.stage, "audit");
});

test("markDone and hasDone track finished work", () => {
  const state = loadState(tempState());
  assert.equal(hasDone(state, "dep:nanoid"), false);
  markDone(state, "dep:nanoid", "bumped");
  assert.equal(hasDone(state, "dep:nanoid"), true);
  assert.equal(state.history.at(-1).note, "bumped");
});
