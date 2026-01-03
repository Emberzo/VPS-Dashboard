"use client";

import * as React from "react";
import { Bell, Search, RefreshCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type TopbarProps = {
  title: string;
  subtitle?: string;
};

export function Topbar({ title, subtitle }: TopbarProps) {
  const setCommandOpen = useUiStore((s) => s.setCommandOpen);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        setCommandOpen(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setCommandOpen]);

  return (
    <header className="flex h-16 items-center gap-4 border-b border-border/40 bg-background/40 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/20">
      <div className="min-w-0">
        <div className="truncate text-lg font-semibold tracking-tight">
          {title}
        </div>
        {subtitle ? (
          <div className="truncate text-xs text-muted-foreground">{subtitle}</div>
        ) : null}
      </div>

      <div className="ml-auto flex min-w-0 items-center gap-2">
        <div className="relative hidden min-w-[280px] max-w-[520px] flex-1 md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            readOnly
            aria-label="Search"
            className={cn(
              "h-10 rounded-2xl bg-card/40 pl-9 text-sm ring-1 ring-border/40",
              "cursor-pointer hover:bg-card/55",
            )}
            placeholder="Search…  ( / or Ctrl K )"
            onClick={() => setCommandOpen(true)}
          />
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="rounded-2xl text-muted-foreground hover:text-foreground"
              aria-label="Refresh"
            >
              <RefreshCcw className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Refresh</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="rounded-2xl text-muted-foreground hover:text-foreground"
              aria-label="Notifications"
            >
              <Bell className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Notifications</TooltipContent>
        </Tooltip>

        <div className="ml-1 grid size-9 place-items-center rounded-2xl bg-card/60 ring-1 ring-border/40">
          <div className="size-5 rounded-full bg-gradient-to-br from-violet-400 to-indigo-400 opacity-80" />
        </div>
      </div>
    </header>
  );
}

