import test from "node:test";
import assert from "node:assert/strict";
import { agents } from "../../src/agents.mjs";

const crew = Object.entries(agents);

test("the crew has the four roles the log names", () => {
  assert.deepEqual(
    crew.map(([name]) => name).sort(),
    ["auditor", "fixer", "maintainer", "triage"]
  );
});

test("every agent carries a name, instructions and a model", () => {
  for (const [key, agent] of crew) {
    assert.equal(typeof agent.name, "string", key);
    assert.ok(agent.name.length > 2, key);
    assert.equal(typeof agent.instructions, "string", key);
    assert.ok(agent.instructions.length > 40, key);
    assert.ok(agent.model === undefined || typeof agent.model === "string", key);
  }
});

test("agent names are unique so the log stays readable", () => {
  const names = crew.map(([, agent]) => agent.name);
  assert.equal(new Set(names).size, names.length);
});
