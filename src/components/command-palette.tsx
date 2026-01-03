"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Gauge, Server, ScrollText, Wrench } from "lucide-react";

import { useUiStore } from "@/store/ui";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

const PAGES = [
  { href: "/overview", label: "Overview", icon: Gauge },
  { href: "/services", label: "Services", icon: Server },
  { href: "/logs", label: "Logs", icon: ScrollText },
  { href: "/maintenance", label: "Maintenance", icon: Wrench },
];

export function CommandPalette() {
  const open = useUiStore((s) => s.commandOpen);
  const setOpen = useUiStore((s) => s.setCommandOpen);
  const router = useRouter();

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setOpen]);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search pages…" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Navigate">
          {PAGES.map((p) => {
            const Icon = p.icon;
            return (
              <CommandItem
                key={p.href}
                onSelect={() => {
                  setOpen(false);
                  router.push(p.href);
                }}
              >
                <Icon className="mr-2 size-4 text-muted-foreground" />
                <Link href={p.href} className="flex-1">
                  {p.label}
                </Link>
              </CommandItem>
            );
          })}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Shortcuts">
          <CommandItem
            onSelect={() => {
              setOpen(false);
              router.push("/services");
            }}
          >
            Restart services (coming soon)
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

