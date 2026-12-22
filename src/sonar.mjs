import { execFileSync } from "node:child_process";
import { config } from "./config.mjs";

const CLOUD = "https://sonarcloud.io";

function basicAuth() {
  return `Basic ${Buffer.from(`${config.sonar.token}:`).toString("base64")}`;
}

async function webApi(path) {
  if (!config.sonar.token) throw new Error("SONAR_TOKEN is not set");
  const response = await fetch(`${CLOUD}${path}`, { headers: { authorization: basicAuth() } });
  const text = await response.text();
  if (!response.ok) throw new Error(`Sonar ${path} failed: ${response.status} ${text.slice(0, 200)}`);
  return JSON.parse(text);
}

/** Run the analysis from the repo root with the scanner that ships with npm. */
export function scan() {
  if (!config.sonar.token) return { ok: false, output: "SONAR_TOKEN is not set" };
  try {
    const stdout = execFileSync(
      "npx",
      [
        "--yes",
        "sonarqube-scanner",
        `-Dsonar.projectKey=${config.sonar.projectKey}`,
        `-Dsonar.organization=${config.sonar.org}`,
        "-Dsonar.sources=src,apps",
        "-Dsonar.tests=apps/notes-api/test",
        "-Dsonar.test.inclusions=apps/notes-api/test/**/*.test.mjs",
        "-Dsonar.exclusions=node_modules/**,**/node_modules/**,runs/**,.nightshift/**",
        "-Dsonar.javascript.lcov.reportPaths=coverage/lcov.info",
        "-Dsonar.host.url=https://sonarcloud.io"
      ],
      {
        cwd: config.root,
        encoding: "utf8",
        timeout: 600000,
        env: { ...process.env, PATH: "/usr/local/bin:/usr/bin:/bin", SONAR_TOKEN: config.sonar.token },
        maxBuffer: 20 * 1024 * 1024
      }
    );
    return { ok: true, output: stdout.slice(-4000) };
  } catch (error) {
    return { ok: false, output: `${error.stdout ?? ""}\n${error.stderr ?? ""}`.slice(-4000) };
  }
}

export async function gateStatus() {
  const data = await webApi(
    `/api/qualitygates/project_status?projectKey=${encodeURIComponent(config.sonar.projectKey)}`
  );
  const status = data.projectStatus;
  return {
    status: status.status,
    conditions: (status.conditions ?? []).map((c) => ({
      metric: c.metricKey,
      status: c.status,
      actual: c.actualValue,
      threshold: c.errorThreshold
    }))
  };
}

export async function openIssues({ limit = 10 } = {}) {
  const data = await webApi(
    `/api/issues/search?componentKeys=${encodeURIComponent(config.sonar.projectKey)}&resolved=false&ps=${limit}&s=SEVERITY&asc=false`
  );
  return (data.issues ?? []).map((issue) => ({
    key: issue.key,
    rule: issue.rule,
    severity: issue.severity,
    message: issue.message,
    component: issue.component,
    line: issue.line
  }));
}
