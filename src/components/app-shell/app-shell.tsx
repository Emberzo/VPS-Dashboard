"use client";

import * as React from "react";

import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { RightRail } from "./right-rail";
import { CommandPalette } from "@/components/command-palette";
import { TooltipProvider } from "@/components/ui/tooltip";

type AppShellProps = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
};

export function AppShell({ title, subtitle, children }: AppShellProps) {
  return (
    <TooltipProvider>
      <div className="relative flex min-h-screen bg-[radial-gradient(1200px_circle_at_10%_-10%,rgba(99,102,241,0.20),transparent_45%),radial-gradient(900px_circle_at_90%_0%,rgba(168,85,247,0.16),transparent_40%)]">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar title={title} subtitle={subtitle} />

          <div className="flex min-h-0 flex-1">
            <main className="min-w-0 flex-1 p-4 lg:p-6">{children}</main>
            <RightRail />
          </div>
        </div>
        <CommandPalette />
      </div>
    </TooltipProvider>
  );
}

