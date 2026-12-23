import { appendFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { execFileSync } from "node:child_process";
import { config } from "./config.mjs";

/**
 * The run log is the evidence of the shift: one line per thing that happened,
 * stamped with the moment it happened, in the order it happened.
 */
export function writeLog(actor, message, extra = {}) {
  const at = new Date().toISOString();
  const tail = Object.keys(extra).length > 0 ? ` ${JSON.stringify(extra)}` : "";
  const line = `${at}  ${actor.padEnd(10)}  ${message}${tail}\n`;
  mkdirSync(dirname(config.paths.log), { recursive: true });
  appendFileSync(config.paths.log, line);
  process.stdout.write(line);
  return line.trimEnd();
}

// A fixed PATH keeps the command lookup predictable for the analysis.
const SAFE_ENV = { ...process.env, PATH: "/usr/bin:/bin" };

export function git(args, { allowFail = false } = {}) {
  try {
    return execFileSync("git", args, { cwd: config.root, encoding: "utf8", env: SAFE_ENV }).trim();
  } catch (error) {
    if (allowFail) return "";
    throw error;
  }
}

/** Commit everything the crew changed, then push with the token from the environment. */
export function commitAndPush(message) {
  git(["add", "-A"]);
  const status = git(["status", "--porcelain"]);
  if (!status) return { committed: false };
  git([
    "-c",
    "user.name=Ankur2606",
    "-c",
    "user.email=ankur2606@users.noreply.github.com",
    "commit",
    "-m",
    message
  ]);
  const sha = git(["rev-parse", "--short", "HEAD"]);
  const remote = `https://x-access-token:${config.github.token}@github.com/${config.github.owner}/${config.github.repo}.git`;
  // The runner and a restart can both push, so rebase before pushing rather than
  // losing the commits when the branch has moved on.
  git(["pull", "--rebase", "--autostash", remote, "main"], { allowFail: true });
  git(["push", remote, "HEAD:main"], { allowFail: true });
  return { committed: true, sha };
}
