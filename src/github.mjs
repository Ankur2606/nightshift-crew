import { config } from "./config.mjs";

const API = "https://api.github.com";

export const LABELS = [
  { name: "area:api", color: "1d76db", description: "HTTP surface and routing" },
  { name: "area:store", color: "0e8a16", description: "Notes store and events" },
  { name: "area:cache", color: "5319e7", description: "TTL cache and batching" },
  { name: "area:docs", color: "c5def5", description: "README and docs" },
  { name: "severity:high", color: "b60205", description: "Data loss or a broken main path" },
  { name: "severity:medium", color: "d93f0b", description: "Wrong result in an edge case" },
  { name: "severity:low", color: "fbca04", description: "Polish and small paper cuts" },
  { name: "needs-info", color: "ededed", description: "Cannot act without a repro" },
  { name: "nightshift", color: "000000", description: "Handled by the overnight crew" }
];

async function api(path, { method = "GET", body } = {}) {
  if (!config.github.token) throw new Error("GITHUB_TOKEN is not set");
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      authorization: `Bearer ${config.github.token}`,
      accept: "application/vnd.github+json",
      "content-type": "application/json",
      "user-agent": "nightshift-crew"
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok && response.status !== 422) {
    throw new Error(`GitHub ${method} ${path} failed: ${response.status} ${text.slice(0, 200)}`);
  }
  return { status: response.status, data };
}

const repoPath = () => `/repos/${config.github.owner}/${config.github.repo}`;

export async function ensureLabels() {
  for (const label of LABELS) {
    await api(`${repoPath()}/labels`, { method: "POST", body: label });
  }
}

export async function listOpenIssues() {
  const { data } = await api(`${repoPath()}/issues?state=open&per_page=50`);
  return (data ?? []).filter((issue) => !issue.pull_request);
}

export async function addLabels(number, labels) {
  await api(`${repoPath()}/issues/${number}/labels`, { method: "POST", body: { labels } });
}

export async function comment(number, body) {
  await api(`${repoPath()}/issues/${number}/comments`, { method: "POST", body: { body } });
}

export async function whoAmI() {
  const { data } = await api("/user");
  return { login: data.login, id: data.id };
}
