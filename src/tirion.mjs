import { execFileSync } from "node:child_process";
import { config } from "./config.mjs";

/**
 * Tirion runs headless: one prompt in, the transcript out. The crew uses it whenever
 * a change needs real code, so the edit is made by the coding agent and checked after.
 */
export function askTirion(prompt, { timeoutMs = 600000 } = {}) {
  const bin = `${process.env.HOME}/.local/bin/tirion`;
  const args = [
    "--prompt",
    prompt,
    "--prompt-permission-mode",
    "allow-and-record",
    "--allow-network=registry.npmjs.org"
  ];
  try {
    const stdout = execFileSync(bin, args, {
      cwd: config.root,
      encoding: "utf8",
      timeout: timeoutMs,
      env: { ...process.env, TIRION_BUILD_PROVIDER_PROFILE: "google" },
      maxBuffer: 20 * 1024 * 1024
    });
    return { ok: true, output: stdout };
  } catch (error) {
    return { ok: false, output: `${error.stdout ?? ""}\n${error.stderr ?? ""}`.slice(-4000) };
  }
}
