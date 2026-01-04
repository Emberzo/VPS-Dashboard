import { NextResponse } from "next/server";

import { DASHBOARD_ENABLE_MAINTENANCE, DASHBOARD_READONLY, DASHBOARD_SERVICE_NAME } from "@/server/env";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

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

export async function POST() {
  if (!DASHBOARD_ENABLE_MAINTENANCE) {
    return NextResponse.json({ error: "Maintenance disabled" }, { status: 403 });
  }
  if (DASHBOARD_READONLY) {
    return NextResponse.json({ error: "Read-only mode" }, { status: 403 });
  }

  const unit = DASHBOARD_SERVICE_NAME.endsWith(".service")
    ? DASHBOARD_SERVICE_NAME
    : `${DASHBOARD_SERVICE_NAME}.service`;

  try {
    await withTimeout(
      // Use --no-block so the command can return before this service gets restarted.
      execFileAsync("sudo", ["-n", "systemctl", "restart", "--no-block", unit]),
      8000,
    );
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message || "Failed" },
      { status: 500 },
    );
  }
}

