"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Gauge,
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  Server,
  Wrench,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import type { NavItem } from "./nav";

const NAV: NavItem[] = [
  { href: "/overview", label: "Overview", icon: Gauge },
  { href: "/services", label: "Services", icon: Server },
  { href: "/logs", label: "Logs", icon: ScrollText },
  { href: "/maintenance", label: "Maintenance", icon: Wrench },
];

export function Sidebar() {
  const pathname = usePathname();
  const expanded = useUiStore((s) => s.sidebarExpanded);
  const toggle = useUiStore((s) => s.toggleSidebarExpanded);

  return (
    <aside
      className={cn(
        "relative flex h-full shrink-0 flex-col border-r border-border/40 bg-sidebar/30 backdrop-blur supports-[backdrop-filter]:bg-sidebar/15",
        expanded ? "w-64" : "w-16",
      )}
    >
      <div className="flex h-16 items-center justify-between px-2">
        <div className={cn("flex items-center gap-2", expanded ? "px-2" : "px-1")}>
          <div className="grid size-9 place-items-center rounded-xl bg-sidebar-primary/25 ring-1 ring-sidebar-border/60">
            <Activity className="size-5 text-sidebar-primary" />
          </div>
          {expanded ? (
            <div className="leading-tight">
              <div className="text-sm font-semibold text-sidebar-foreground">
                VPS Dashboard
              </div>
              <div className="text-xs text-muted-foreground">tailnet-only</div>
            </div>
          ) : null}
        </div>
      </div>

      <Separator className="opacity-60" />

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 py-3">
        {NAV.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;

          const link = (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent/50 text-sidebar-foreground ring-1 ring-sidebar-border/50"
                  : "text-muted-foreground hover:bg-sidebar-accent/30 hover:text-sidebar-foreground",
                !expanded && "justify-center px-0",
              )}
            >
              <Icon className={cn("size-5", active && "text-sidebar-primary")} />
              {expanded ? <span className="truncate">{item.label}</span> : null}
            </Link>
          );

          if (expanded) return link;

          return (
            <Tooltip key={item.href} delayDuration={150}>
              <TooltipTrigger asChild>{link}</TooltipTrigger>
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          );
        })}
      </nav>

      <div className="p-2">
        <Tooltip delayDuration={150}>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size={expanded ? "default" : "icon"}
              className={cn(
                "w-full rounded-xl text-muted-foreground hover:text-foreground",
                expanded ? "justify-start gap-2" : "justify-center",
              )}
              onClick={toggle}
              aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
            >
              {expanded ? (
                <>
                  <PanelLeftClose className="size-4" />
                  <span className="text-sm">Collapse</span>
                </>
              ) : (
                <PanelLeftOpen className="size-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">
            {expanded ? "Collapse sidebar" : "Expand sidebar"}
          </TooltipContent>
        </Tooltip>
      </div>
    </aside>
  );
}

