#!/usr/bin/env node
/**
 * The night shift.
 *
 * One process, four specialists and a reporter, working through a round of maintenance
 * every few minutes for as long as the shift lasts. Every step is written to
 * runs/night-shift.log with the moment it happened, and the state file records what is
 * finished, so a process that is stopped in the middle of a round picks up at the stage
 * it had reached instead of starting the round again.
 */
import { runAgent, createProviderFromModel } from "@future-agi/omega-core";
import { config } from "./config.mjs";
import { agents } from "./agents.mjs";
import { commitAndPush, writeLog } from "./log.mjs";
import { hasDone, loadState, markDone, saveState } from "./state.mjs";
import { ensureLabels, listOpenIssues } from "./github.mjs";
import { outdated, runTestsWithCoverage } from "./deps.mjs";
import { huntFlaky } from "./flaky.mjs";
import { gateStatus, scan } from "./sonar.mjs";
import { writeMorningReport } from "./report.mjs";

const STAGES = ["triage", "maintain", "flaky", "audit"];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let provider;
function getProvider() {
  if (!provider) provider = createProviderFromModel(config.model);
  return provider;
}

async function runSpecialist(role, task) {
  const agent = agents[role];
  const model = getProvider();
  const result = await runAgent(
    { name: agent.name, instructions: agent.instructions, model: model.id, tools: agent.tools },
    task,
    { providers: [model] }
  );
  const toolCalls = (result.toolResults ?? []).map((call) => call.name);
  return { note: String(result.content ?? "").trim(), toolCalls };
}

async function triageStage(state) {
  await ensureLabels();
  const issues = await listOpenIssues();
  const untriaged = issues.filter((issue) => issue.labels.length === 0);
  if (untriaged.length === 0) return { ok: true, note: "no untriaged issues left", model: false };

  const batch = untriaged.slice(0, 2).map((issue) => ({ number: issue.number, title: issue.title }));
  const task = `New issues to sort: ${JSON.stringify(batch)}. Label each one and leave one comment per issue, then say what you did.`;
  const { note, toolCalls } = await runSpecialist("triage", task);
  for (const issue of batch) state.issuesTriaged.push(issue.number);
  return { ok: true, note, toolCalls, model: true };
}

async function maintainStage(state) {
  const candidates = outdated().filter((entry) => entry.wanted && entry.wanted !== entry.current);
  const remaining = candidates.filter((entry) => !hasDone(state, `dep:${entry.name}`));
  if (remaining.length === 0) return { ok: true, note: "no safe dependency bumps left", model: false };

  const task = `Outdated dependencies: ${JSON.stringify(remaining)}. Take exactly one patch or minor bump, run the tests, and commit if they pass.`;
  const { note, toolCalls } = await runSpecialist("maintainer", task);
  for (const entry of remaining) {
    if (note.toLowerCase().includes(entry.name.toLowerCase())) {
      markDone(state, `dep:${entry.name}`, note);
      state.depsBumped.push(entry.name);
      break;
    }
  }
  return { ok: true, note, toolCalls, model: true };
}

async function flakyStage(state) {
  if (state.flakyFixed) return { ok: true, note: "flaky test already fixed", model: false };
  const hunt = huntFlaky({ runs: 5 });
  writeLog("flaky", `ran the suite ${hunt.runs} times: ${hunt.passed} passed, ${hunt.failed} failed`, {
    flaky: hunt.flakyTests
  });
  if (hunt.flakyTests.length === 0) return { ok: true, note: "no flaky test seen in this window", model: false };

  const task = `The suite failed ${hunt.failed} of ${hunt.runs} runs. Unstable tests: ${JSON.stringify(
    hunt.flakyTests
  )}. Fix the instability without weakening the assertion, verify with the suite, and commit.`;
  const { note, toolCalls } = await runSpecialist("fixer", task);
  if (hunt.flakyTests.length > 0 && note) {
    state.flakyFixed = true;
    markDone(state, "flaky:first", note);
  }
  return { ok: true, note, toolCalls, model: true };
}

async function auditStage(state) {
  if (!config.sonar.token) {
    return { ok: true, note: "no SONAR_TOKEN yet, analysis skipped", model: false };
  }
  const coverage = runTestsWithCoverage();
  writeLog("auditor", `tests with coverage ${coverage.ok ? "passed" : "failed"}`);
  const analysis = scan();
  writeLog("auditor", `sonar analysis ${analysis.ok ? "finished" : "failed"}`);
  if (!analysis.ok) return { ok: false, note: analysis.output.slice(-300), model: false };

  const gate = await gateStatus();
  state.sonar.scans += 1;
  state.sonar.lastStatus = gate.status;
  writeLog("auditor", `quality gate: ${gate.status}`, { conditions: gate.conditions });
  if (gate.status === "OK") return { ok: true, note: "quality gate passing", model: false };

  const task = `The SonarQube quality gate is ${gate.status} with these failing conditions: ${JSON.stringify(
    gate.conditions.filter((condition) => condition.status === "ERROR")
  )}. Read the open issues, hand the most severe one to Tirion with a precise instruction, re-run the analysis, and commit if the gate improves.`;
  const { note, toolCalls } = await runSpecialist("auditor", task);
  return { ok: true, note, toolCalls, model: true };
}

const HANDLERS = { triage: triageStage, maintain: maintainStage, flaky: flakyStage, audit: auditStage };

async function tick(state) {
  const stage = STAGES.includes(state.stage) ? state.stage : "triage";
  const startedAt = new Date().toISOString();
  writeLog("crew", `tick ${state.tickCount + 1} starting the ${stage} stage`, { startedAt });

  let outcome;
  try {
    outcome = await HANDLERS[stage](state);
  } catch (error) {
    outcome = { ok: false, note: `stage failed: ${error.message}` };
  }

  const nextStage = STAGES[(STAGES.indexOf(stage) + 1) % STAGES.length];
  state.handoff = { from: stage, to: nextStage, note: outcome.note, at: new Date().toISOString() };
  state.stage = nextStage;
  state.tickCount += 1;
  state.lastTickAt = new Date().toISOString();

  writeLog(stage, outcome.note || "(no note)", { ok: outcome.ok, model: outcome.model ?? false });
  writeLog("crew", `handing off to ${nextStage}`, { from: stage });

  const commit = commitAndPush(`nightshift: ${stage} stage, tick ${state.tickCount}`);
  if (commit.committed) writeLog("crew", `committed ${commit.sha}`);
  saveState(state);
  return outcome;
}

function shiftOver(state) {
  if (!state.startedAt) return false;
  const elapsedMs = Date.now() - Date.parse(state.startedAt);
  return elapsedMs >= config.shiftHours * 60 * 60 * 1000;
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const state = loadState();

  if (args.has("--status")) {
    console.log(JSON.stringify({ ...state, history: state.history.slice(-10) }, null, 2));
    return;
  }

  if (!state.startedAt) {
    state.startedAt = new Date().toISOString();
    saveState(state);
    writeLog("crew", `shift started for ${config.shiftHours} hours`, { model: config.model });
  } else {
    writeLog("crew", "process restarted, resuming from the saved state", { stage: state.stage });
  }

  if (args.has("--once")) {
    await tick(state);
    return;
  }

  while (!shiftOver(state)) {
    await tick(state);
    const remainingMs = config.tickSeconds * 1000;
    writeLog("crew", `sleeping ${Math.round(remainingMs / 1000)}s until the next tick`);
    await sleep(remainingMs);
  }

  writeLog("crew", "shift finished, writing the morning report");
  const report = await writeMorningReport(state);
  writeLog("crew", `morning report written to ${report.path}`);
  const commit = commitAndPush("nightshift: morning report");
  if (commit.committed) writeLog("crew", `committed ${commit.sha}`);
}

const isMain = process.argv[1] && import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  main().catch((error) => {
    writeLog("crew", `fatal: ${error.message}`);
    process.exitCode = 1;
  });
}

export { tick, shiftOver };
