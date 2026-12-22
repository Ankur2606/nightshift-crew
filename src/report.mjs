import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { runAgent, createProviderFromModel } from "@future-agi/omega-core";
import { config } from "./config.mjs";
import { loadState } from "./state.mjs";

function lastNight(log, hours = 12) {
  const cutoff = Date.now() - hours * 60 * 60 * 1000;
  return log
    .split("\n")
    .filter(Boolean)
    .filter((line) => {
      const at = Date.parse(line.slice(0, 24));
      return Number.isNaN(at) ? true : at >= cutoff;
    });
}

/** The morning report is written from the log, not from memory: every claim has a timestamp. */
export async function writeMorningReport(state = loadState()) {
  const log = readFileSync(config.paths.log, "utf8");
  const lines = lastNight(log);
  const failures = lines.filter((line) => line.includes('"ok":false') || line.includes("failed"));
  const model = createProviderFromModel(config.reportModel);
  const prompt = `Write the morning report for the engineer who owns this repo. Use only the log lines below, and say plainly what failed. Structure: what happened, what needs them, and one line on the quality gate. No marketing tone.\n\n${lines.join("\n")}`;
  let summary = "";
  try {
    const result = await runAgent(
      {
        name: "Reporter",
        instructions:
          "You write the morning report for a maintenance crew. Short, factual, no filler. Every claim must come from the log.",
        model: model.id
      },
      prompt,
      { providers: [model] }
    );
    summary = String(result.content ?? "").trim();
  } catch (error) {
    summary = `The crew could not reach a model for the summary: ${error.message}`;
  }

  const counts = {
    ticks: state.tickCount,
    issuesTriaged: state.issuesTriaged.length,
    depsBumped: state.depsBumped.length,
    flakyFixed: state.flakyFixed,
    sonarScans: state.sonar.scans,
    gate: state.sonar.lastStatus
  };

  const body = `# Morning report\n\nWritten ${new Date().toISOString()} after ${state.tickCount} ticks.\n\n${summary}\n\n## Counts\n\n\`\`\`json\n${JSON.stringify(counts, null, 2)}\n\`\`\`\n\n## Failures the crew logged\n\n${
    failures.length === 0 ? "None." : failures.map((line) => `- ${line}`).join("\n")
  }\n\n## Full log\n\nSee [runs/night-shift.log](night-shift.log).\n`;
  mkdirSync(dirname(config.paths.report), { recursive: true });
  writeFileSync(config.paths.report, body);
  return { path: config.paths.report, summary };
}
