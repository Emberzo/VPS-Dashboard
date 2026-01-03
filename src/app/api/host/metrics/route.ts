import { NextResponse } from "next/server";

import type { HostMetrics } from "@/lib/api-types";
import { getHostMetrics } from "@/server/metrics";

export async function GET() {
  const metrics: HostMetrics = await getHostMetrics();
  return NextResponse.json(metrics);
}

