import { NextResponse } from "next/server";

import type { LogsResponse } from "@/lib/api-types";
import { LogQuerySchema, UnitNameSchema } from "@/lib/schemas";
import { getAllowedUnits } from "@/server/units";
import { readUnitLogs } from "@/server/journal";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const parsed = LogQuerySchema.safeParse({
    unit: url.searchParams.get("unit"),
    limit: url.searchParams.get("limit") ?? undefined,
    since: url.searchParams.get("since") ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { unit, limit, since } = parsed.data;
  const name = UnitNameSchema.parse(unit);
  const allowed = await getAllowedUnits();
  if (!allowed.includes(name)) {
    return NextResponse.json({ error: "Unit not allowed" }, { status: 403 });
  }

  const lines = await readUnitLogs({ unit: name, limit, since });
  const body: LogsResponse = { unit: name, lines };
  return NextResponse.json(body);
}

