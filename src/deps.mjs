import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { config } from "./config.mjs";

function run(cmd, args, cwd) {
  try {
    const stdout = execFileSync(cmd, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    return { ok: true, output: stdout };
  } catch (error) {
    return { ok: false, output: `${error.stdout ?? ""}${error.stderr ?? ""}` };
  }
}

export function outdated() {
  const result = run("npm", ["outdated", "--json"], config.paths.app);
  if (!result.output.trim()) return [];
  try {
    const parsed = JSON.parse(result.output);
    return Object.entries(parsed).map(([name, info]) => ({
      name,
      current: info.current,
      wanted: info.wanted,
      latest: info.latest,
      type: info.type
    }));
  } catch {
    return [];
  }
}

const semverParts = (v) => String(v).split(".").map((n) => Number.parseInt(n, 10) || 0);

/** Only patch and minor bumps are safe to take unattended. */
export function isSafeBump(from, to) {
  const [aMajor] = semverParts(from);
  const [bMajor, bMinor] = semverParts(to);
  if (bMajor !== aMajor) return false;
  void bMinor;
  return true;
}

export function bumpDependency(name, version) {
  const path = join(config.paths.app, "package.json");
  const pkg = JSON.parse(readFileSync(path, "utf8"));
  const section = pkg.dependencies?.[name] !== undefined ? "dependencies" : "devDependencies";
  if (!pkg[section]?.[name]) throw new Error(`${name} is not a direct dependency`);
  pkg[section][name] = version;
  writeFileSync(path, `${JSON.stringify(pkg, null, 2)}\n`);
  const installed = run("npm", ["install", "--no-audit", "--no-fund"], config.paths.app);
  return { section, installed: installed.ok, output: installed.output.slice(-600) };
}

/** Run the suite with the lcov reporter, so the analysis has real coverage to read. */
export function runTestsWithCoverage() {
  mkdirSync(`${config.root}/coverage`, { recursive: true });
  const result = run(
    "node",
    [
      "--test",
      "--experimental-test-coverage",
      "--test-reporter=lcov",
      "--test-reporter-destination=../../coverage/lcov.info",
      "--test-reporter=spec",
      "--test-reporter-destination=stdout",
      "test/**/*.test.mjs"
    ],
    config.paths.app
  );
  return { ok: result.ok, output: result.output.slice(-600) };
}

export function runTests() {
  const result = run("npm", ["test"], config.paths.app);
  return { ok: result.ok, output: result.output };
}
