import { NextResponse } from "next/server";

import type { SystemdUnitsResponse } from "@/lib/api-types";
import { DASHBOARD_ENABLE_SYSTEMD } from "@/server/env";
import { getAllowedUnits } from "@/server/units";
import { getUnitStatus } from "@/server/systemd";

export async function GET() {
  if (!DASHBOARD_ENABLE_SYSTEMD) {
    return NextResponse.json({ error: "Systemd disabled" }, { status: 403 });
  }

  const allowed = await getAllowedUnits();
  const units = await Promise.all(allowed.map((u) => getUnitStatus(u)));
  const body: SystemdUnitsResponse = { units };
  return NextResponse.json(body);
}

