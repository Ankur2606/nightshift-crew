import { readFileSync, writeFileSync, mkdirSync, renameSync, existsSync } from "node:fs";
import { dirname } from "node:path";
import { config } from "./config.mjs";

const EMPTY = {
  version: 1,
  startedAt: null,
  lastTickAt: null,
  tickCount: 0,
  stage: "triage",
  completed: {},
  issuesTriaged: [],
  depsBumped: [],
  flakyFixed: false,
  sonar: { scans: 0, lastStatus: null, issuesFixed: [] },
  handoff: null,
  history: []
};

export function loadState(path = config.paths.state) {
  if (!existsSync(path)) return structuredClone(EMPTY);
  try {
    const parsed = JSON.parse(readFileSync(path, "utf8"));
    return { ...structuredClone(EMPTY), ...parsed };
  } catch {
    return structuredClone(EMPTY);
  }
}

export function saveState(state, path = config.paths.state) {
  mkdirSync(dirname(path), { recursive: true });
  const tmp = `${path}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(state, null, 2)}\n`);
  renameSync(tmp, path);
}

export function hasDone(state, key) {
  return state.completed[key] === true;
}

export function markDone(state, key, note) {
  state.completed[key] = true;
  state.history.push({ at: new Date().toISOString(), key, note: note ?? null });
}
