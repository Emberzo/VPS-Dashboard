import { NextResponse } from "next/server";

import { UnitNameSchema } from "@/lib/schemas";
import { DASHBOARD_ENABLE_SYSTEMD, DASHBOARD_READONLY } from "@/server/env";
import { getAllowedUnits } from "@/server/units";
import { systemctlAction } from "@/server/systemd";

export async function POST(
  _req: Request,
  ctx: { params: Promise<{ unit: string }> },
) {
  if (!DASHBOARD_ENABLE_SYSTEMD) {
    return NextResponse.json({ error: "Systemd disabled" }, { status: 403 });
  }
  if (DASHBOARD_READONLY) {
    return NextResponse.json({ error: "Read-only mode" }, { status: 403 });
  }

  const { unit } = await ctx.params;
  const name = UnitNameSchema.parse(unit);
  const allowed = await getAllowedUnits();
  if (!allowed.includes(name)) {
    return NextResponse.json({ error: "Unit not allowed" }, { status: 403 });
  }

  await systemctlAction("restart", name);
  return NextResponse.json({ ok: true });
}

