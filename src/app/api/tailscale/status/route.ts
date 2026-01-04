import { NextResponse } from "next/server";

import type { TailscaleStatusResponse } from "@/lib/api-types";
import { getTailscaleStatus } from "@/server/tailscale";

export async function GET() {
  const s = await getTailscaleStatus();
  const body: TailscaleStatusResponse = {
    self: {
      online: s.online,
      hostname: s.hostname,
      tailnetName: s.tailnetName,
    },
    serveUrl: s.serveUrl,
  };
  return NextResponse.json(body);
}

