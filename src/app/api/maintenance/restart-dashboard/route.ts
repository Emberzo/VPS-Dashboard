import { NextResponse } from "next/server";

import { DASHBOARD_ENABLE_MAINTENANCE, DASHBOARD_READONLY, DASHBOARD_SERVICE_NAME } from "@/server/env";
import { spawn } from "node:child_process";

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
    // Fire-and-forget: if we await, the service may kill this process mid-flight.
    // --no-block queues the restart job and returns immediately.
    const child = spawn(
      "sudo",
      ["-n", "systemctl", "restart", "--no-block", unit],
      { detached: true, stdio: "ignore" },
    );
    child.unref();
    return NextResponse.json({ ok: true, queued: true });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message || "Failed" },
      { status: 500 },
    );
  }
}

