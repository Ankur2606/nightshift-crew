import { tool } from "@future-agi/omega-core";
import { addLabels, comment, listOpenIssues, LABELS } from "./github.mjs";
import { bumpDependency, isSafeBump, outdated, runTests } from "./deps.mjs";
import { huntFlaky } from "./flaky.mjs";
import { gateStatus, openIssues, scan } from "./sonar.mjs";
import { askTirion } from "./tirion.mjs";
import { commitAndPush } from "./log.mjs";

const LABEL_NAMES = LABELS.map((label) => label.name);

const listIssuesTool = tool({
  name: "list_issues",
  description: "List the open issues that still have no label.",
  inputSchema: {},
  execute: async () => {
    const issues = await listOpenIssues();
    const untriaged = issues
      .filter((issue) => issue.labels.length === 0)
      .map((issue) => ({ number: issue.number, title: issue.title, body: (issue.body ?? "").slice(0, 600) }));
    return { count: untriaged.length, issues: untriaged };
  }
});

const labelIssueTool = tool({
  name: "label_issue",
  description: `Apply labels to an issue. Allowed labels: ${LABEL_NAMES.join(", ")}.`,
  inputSchema: { number: "number", labels: { type: "array", items: { type: "string" } } },
  execute: async ({ number, labels }) => {
    const clean = labels.filter((label) => LABEL_NAMES.includes(label));
    if (clean.length === 0) return { applied: [], rejected: labels, reason: "no allowed label given" };
    await addLabels(number, clean);
    return { applied: clean, rejected: labels.filter((label) => !clean.includes(label)) };
  }
});

const commentTool = tool({
  name: "comment_issue",
  description: "Leave a comment on an issue. Keep it to two sentences and name the next step.",
  inputSchema: { number: "number", body: "string" },
  execute: async ({ number, body }) => {
    await comment(number, body);
    return { commented: number };
  }
});

const outdatedTool = tool({
  name: "list_outdated",
  description: "List outdated dependencies of the notes service, with current and wanted versions.",
  inputSchema: {},
  execute: async () => ({ packages: outdated() })
});

const bumpTool = tool({
  name: "bump_dependency",
  description: "Set one dependency to a new version and install it. Major bumps are refused.",
  inputSchema: { name: "string", version: "string" },
  execute: async ({ name, version }) => {
    const current = outdated().find((entry) => entry.name === name);
    if (!current) return { bumped: false, reason: `${name} is not outdated` };
    if (!isSafeBump(current.current, version)) {
      return { bumped: false, reason: `${version} is a major bump from ${current.current}; left for a human` };
    }
    const result = bumpDependency(name, version);
    const tests = runTests();
    return { bumped: true, from: current.current, to: version, testsPass: tests.ok, output: result.output.slice(-300) };
  }
});

const testTool = tool({
  name: "run_tests",
  description: "Run the notes service test suite once.",
  inputSchema: {},
  execute: () => {
    const result = runTests();
    return { passed: result.ok, tail: result.output.slice(-800) };
  }
});

const flakyTool = tool({
  name: "hunt_flaky",
  description: "Run the suite several times and report which tests did not pass every time.",
  inputSchema: { runs: "number" },
  execute: ({ runs }) => huntFlaky({ runs: Math.min(Math.max(runs ?? 5, 2), 10) })
});

const tirionTool = tool({
  name: "ask_tirion",
  description:
    "Hand a code change to Tirion, the coding agent, and get its transcript back. Use it for edits that need judgement, never for shell chores.",
  inputSchema: { instruction: "string" },
  execute: ({ instruction }) => {
    const result = askTirion(instruction);
    return { ok: result.ok, tail: result.output.slice(-1500) };
  }
});

const commitTool = tool({
  name: "commit_work",
  description: "Commit every change with a message and push it to main.",
  inputSchema: { message: "string" },
  execute: ({ message }) => commitAndPush(message)
});

const sonarScanTool = tool({
  name: "sonar_scan",
  description: "Run the SonarQube Cloud analysis for this project.",
  inputSchema: {},
  execute: () => {
    const result = scan();
    return { ok: result.ok, tail: result.output.slice(-800) };
  }
});

const sonarGateTool = tool({
  name: "sonar_gate",
  description: "Read the SonarQube Cloud quality gate for this project.",
  inputSchema: {},
  execute: () => gateStatus()
});

const sonarIssuesTool = tool({
  name: "sonar_issues",
  description: "List the open SonarQube issues for this project, most severe first.",
  inputSchema: { limit: "number" },
  execute: ({ limit }) => ({ issues: openIssues({ limit: Math.min(Math.max(limit ?? 5, 1), 10) }) })
});

const COMMON = `You are one specialist on an overnight maintenance crew. Do the job with the tools you are given, never invent a result, and finish with one short sentence that says what you actually did.`;

export const agents = {
  triage: {
    name: "Triage",
    instructions: `${COMMON} You sort new issues. For each issue, pick one area label and one severity label from the allowed list, then leave a comment that says what you think it is and what the next step is. Label at most two issues per turn.`,
    tools: [listIssuesTool, labelIssueTool, commentTool]
  },
  maintainer: {
    name: "Maintainer",
    instructions: `${COMMON} You keep dependencies current. Look at the outdated list, pick one package whose wanted version is a patch or minor bump, bump it, run the tests, and only if they pass say so. Never take a major bump.`,
    tools: [outdatedTool, bumpTool, testTool, commitTool]
  },
  fixer: {
    name: "Fixer",
    instructions: `${COMMON} You hunt flaky tests. Run the suite a few times, read which test is unstable, then hand a precise instruction to Tirion to make that test deterministic without weakening what it checks. Run the tests again and commit only if they pass.`,
    tools: [flakyTool, tirionTool, testTool, commitTool]
  },
  auditor: {
    name: "Auditor",
    instructions: `${COMMON} You own code quality. Run the SonarQube analysis, read the quality gate, and when the gate fails read the open issues and hand the most severe one to Tirion with a precise instruction. Re-run the analysis and commit only if the gate improves.`,
    tools: [sonarScanTool, sonarGateTool, sonarIssuesTool, tirionTool, commitTool]
  }
};
