import test from "node:test";
import assert from "node:assert/strict";
import { bumpDependency, isSafeBump, outdated, runTests, runTestsWithCoverage } from "../../src/deps.mjs";

test("patch and minor bumps are safe, major bumps are not", () => {
  assert.equal(isSafeBump("5.0.3", "5.1.16"), true);
  assert.equal(isSafeBump("3.22.4", "3.25.76"), true);
  assert.equal(isSafeBump("3.22.4", "4.6.7"), false);
  assert.equal(isSafeBump("5.0.3", "6.0.2"), false);
});

test("outdated returns a list with the fields the crew reads", () => {
  const list = outdated();
  assert.ok(Array.isArray(list));
  for (const entry of list) {
    assert.equal(typeof entry.name, "string");
    assert.ok("current" in entry && "wanted" in entry && "latest" in entry);
  }
});

test("the suite passes for the notes service", () => {
  const result = runTests();
  assert.equal(result.ok, true, result.output.slice(-400));
});

test("the coverage run writes an lcov report the analysis can read", () => {
  const result = runTestsWithCoverage();
  assert.equal(result.ok, true, result.output.slice(-400));
});

test("bumping a package that is not a direct dependency is refused", () => {
  assert.throws(() => bumpDependency("left-pad", "1.0.0"), /not a direct dependency/);
});
