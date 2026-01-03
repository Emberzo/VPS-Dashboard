import type { ReactNode } from "react";
import { headers } from "next/headers";

import { AppShell } from "@/components/app-shell/app-shell";

function tailnetSubtitle() {
  const h = headers();
  const host = h.get("host");
  if (!host) return "Tailscale-only access";
  return `Tailscale-only: ${host}`;
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell title="My Dashboard" subtitle={tailnetSubtitle()}>
      {children}
    </AppShell>
  );
}

