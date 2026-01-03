"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function RightRail() {
  return (
    <aside className="hidden w-[360px] shrink-0 border-l border-border/40 bg-background/20 p-4 backdrop-blur supports-[backdrop-filter]:bg-background/10 xl:block">
      <div className="flex flex-col gap-4">
        <Card className="bg-card/40 ring-1 ring-border/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Recent events</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Skeleton className="h-4 w-[85%]" />
            <Skeleton className="h-4 w-[70%]" />
            <Skeleton className="h-4 w-[90%]" />
          </CardContent>
        </Card>

        <Card className="bg-card/40 ring-1 ring-border/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Active alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Skeleton className="h-4 w-[65%]" />
            <Skeleton className="h-4 w-[55%]" />
          </CardContent>
        </Card>

        <Card className="bg-card/40 ring-1 ring-border/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Notes</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Keep v1 simple. No web terminal. Allowlisted systemd actions only.
          </CardContent>
        </Card>
      </div>
    </aside>
  );
}

