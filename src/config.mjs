import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

/** Minimal .env reader so the crew has no dependency of its own. */
function loadEnvFile(path) {
  if (!existsSync(path)) return {};
  const out = {};
  for (const rawLine of readFileSync(path, "utf8").split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    out[key] = value;
  }
  return out;
}

const fileEnv = loadEnvFile(join(ROOT, ".env"));
const env = { ...fileEnv, ...process.env };

// The model provider reads its key from the process environment, so anything the .env
// file supplies is copied across before the crew starts.
for (const [key, value] of Object.entries(fileEnv)) {
  if (!process.env[key]) process.env[key] = value;
}

export const config = {
  root: ROOT,
  model: env.OMEGA_MODEL ?? "google:gemini-3.1-flash-lite",
  reportModel: env.OMEGA_REPORT_MODEL ?? env.OMEGA_MODEL ?? "google:gemini-3.1-flash-lite",
  github: {
    token: env.GITHUB_TOKEN ?? "",
    owner: env.GITHUB_OWNER ?? "Ankur2606",
    repo: env.GITHUB_REPO ?? "nightshift-crew"
  },
  sonar: {
    token: env.SONAR_TOKEN ?? "",
    org: env.SONAR_ORG ?? "ankur2606",
    projectKey: env.SONAR_PROJECT_KEY ?? "Ankur2606_nightshift-crew"
  },
  shiftHours: Number(env.SHIFT_HOURS ?? 6),
  tickSeconds: Number(env.SHIFT_TICK_SECONDS ?? 360),
  paths: {
    state: join(ROOT, ".nightshift", "state.json"),
    log: join(ROOT, "runs", "night-shift.log"),
    report: join(ROOT, "runs", "morning-report.md"),
    app: join(ROOT, "apps", "notes-api"),
    coverage: join(ROOT, "coverage")
  }
};

export function requireGithub() {
  if (!config.github.token) throw new Error("GITHUB_TOKEN is not set");
}
