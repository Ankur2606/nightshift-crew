import test from "node:test";
import assert from "node:assert/strict";
import { LABELS } from "../../src/github.mjs";

test("every label has a colour and a description", () => {
  assert.ok(LABELS.length >= 8);
  for (const label of LABELS) {
    assert.match(label.name, /^[a-z:-]+$/);
    assert.match(label.color, /^[0-9a-f]{6}$/);
    assert.ok(label.description.length > 5);
  }
});

test("label names are unique", () => {
  const names = LABELS.map((label) => label.name);
  assert.equal(new Set(names).size, names.length);
});
