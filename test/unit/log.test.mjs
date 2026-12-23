import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { writeLog } from "../../src/log.mjs";

const tempLog = () => join(mkdtempSync(join(tmpdir(), "crew-log-")), "run.log");

test("a log line carries an ISO timestamp, the actor and the message", () => {
  const path = tempLog();
  const line = writeLog("triage", "labelled two issues", { ok: true }, path);
  assert.match(line, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z\s+triage\s+labelled two issues \{"ok":true\}$/);
  assert.equal(readFileSync(path, "utf8").trim(), line);
});

test("lines append in the order they happened", () => {
  const path = tempLog();
  writeLog("crew", "first", {}, path);
  writeLog("crew", "second", {}, path);
  const lines = readFileSync(path, "utf8").trim().split("\n");
  assert.equal(lines.length, 2);
  assert.ok(lines[0].endsWith("first"));
  assert.ok(lines[1].endsWith("second"));
});
