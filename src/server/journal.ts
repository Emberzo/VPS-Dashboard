import { execFile } from "node:child_process";
import { promisify } from "node:util";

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

async function runJournalctl(args: string[]): Promise<string> {
  // Try without sudo first (works if user is in systemd-journal group).
  try {
    const { stdout } = await withTimeout(execFileAsync("journalctl", args), 4000);
    return stdout;
  } catch {
    const { stdout } = await withTimeout(
      execFileAsync("sudo", ["-n", "journalctl", ...args]),
      4000,
    );
    return stdout;
  }
}

export async function readUnitLogs(opts: {
  unit: UnitName;
  limit: number;
  since?: string;
}): Promise<string[]> {
  const args = [
    "-u",
    opts.unit,
    "-n",
    String(opts.limit),
    "--no-pager",
    "--output",
    "short-iso",
  ];
  if (opts.since) {
    args.push("--since", opts.since);
  }
  const stdout = await runJournalctl(args);
  return stdout
    .split("\n")
    .map((l) => l.trimEnd())
    .filter((l) => l.length > 0);
}

