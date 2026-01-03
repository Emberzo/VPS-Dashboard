import { execFile } from "node:child_process";
import { promisify } from "node:util";

import type { SystemdUnitStatus } from "@/lib/api-types";
import type { UnitName } from "@/lib/schemas";

const execFileAsync = promisify(execFile);

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  let t: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, rej) => {
    t = setTimeout(() => rej(new Error("Timed out")), ms);
  });
  return Promise.race([p, timeout]).finally(() => {
    if (t) clearTimeout(t);
  });
}

function parseShow(output: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of output.split("\n")) {
    const idx = line.indexOf("=");
    if (idx <= 0) continue;
    const k = line.slice(0, idx);
    const v = line.slice(idx + 1);
    out[k] = v;
  }
  return out;
}

export async function getUnitStatus(name: UnitName): Promise<SystemdUnitStatus> {
  const { stdout } = await withTimeout(
    execFileAsync("systemctl", [
      "show",
      name,
      "--no-pager",
      "-p",
      "LoadState",
      "-p",
      "ActiveState",
      "-p",
      "SubState",
      "-p",
      "Description",
    ]),
    2000,
  );
  const parsed = parseShow(stdout);
  return {
    name,
    load: parsed.LoadState ?? "unknown",
    active: parsed.ActiveState ?? "unknown",
    sub: parsed.SubState ?? "unknown",
    description: parsed.Description,
  };
}

export async function systemctlAction(
  action: "start" | "stop" | "restart",
  name: UnitName,
): Promise<void> {
  // In production we will run under a dedicated user and allow this via sudoers.
  // For now, we attempt a passwordless sudo; if not allowed, it will fail safely.
  await withTimeout(
    execFileAsync("sudo", ["-n", "systemctl", action, name]),
    8000,
  );
}

