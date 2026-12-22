import { runTests } from "./deps.mjs";

/** Run the suite a few times and report which tests did not pass every time. */
export function huntFlaky({ runs = 5 } = {}) {
  const failures = new Map();
  const results = [];
  for (let i = 0; i < runs; i += 1) {
    const result = runTests();
    results.push(result.ok);
    if (!result.ok) {
      const names = [...result.output.matchAll(/not ok \d+ - (.+)/g)].map((match) => match[1].trim());
      for (const name of names) failures.set(name, (failures.get(name) ?? 0) + 1);
    }
  }
  return {
    runs,
    passed: results.filter(Boolean).length,
    failed: results.filter((ok) => !ok).length,
    flakyTests: [...failures.entries()].map(([name, count]) => ({ name, failures: count }))
  };
}
