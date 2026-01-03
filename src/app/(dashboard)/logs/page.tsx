"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";

import type { LogsResponse } from "@/lib/api-types";
import { httpGetJson } from "@/lib/http";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function LogsPage() {
  const [unit, setUnit] = React.useState<"csgo.service" | "discord-bot.service">(
    "csgo.service",
  );
  const [wrap, setWrap] = React.useState(true);
  const [tail, setTail] = React.useState(true);
  const [limit, setLimit] = React.useState(200);

  const logsQ = useQuery({
    queryKey: ["logs", unit, limit],
    queryFn: () =>
      httpGetJson<LogsResponse>(`/api/logs?unit=${encodeURIComponent(unit)}&limit=${limit}`),
    refetchInterval: tail ? 2000 : false,
  });

  return (
    <div className="flex flex-col gap-4">
      <Card className="bg-card/40 ring-1 ring-border/40">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Logs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Tabs
              value={unit}
              onValueChange={(v) =>
                setUnit(v as "csgo.service" | "discord-bot.service")
              }
            >
              <TabsList>
                <TabsTrigger value="csgo.service">CSGO</TabsTrigger>
                <TabsTrigger value="discord-bot.service">Discord bot</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="ml-auto flex items-center gap-2">
              <Badge variant="secondary">
                {logsQ.isFetching ? "updating" : "idle"}
              </Badge>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                Tail
                <Switch checked={tail} onCheckedChange={setTail} />
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                Wrap
                <Switch checked={wrap} onCheckedChange={setWrap} />
              </div>
              <div className="hidden items-center gap-1 md:flex">
                <Button
                  type="button"
                  variant={limit === 200 ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setLimit(200)}
                >
                  200
                </Button>
                <Button
                  type="button"
                  variant={limit === 500 ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setLimit(500)}
                >
                  500
                </Button>
              </div>
              <Button
                variant="secondary"
                onClick={() => logsQ.refetch()}
                disabled={logsQ.isFetching}
              >
                Refresh
              </Button>
            </div>
          </div>

          <ScrollArea className="h-[520px] rounded-2xl bg-background/20 p-3 ring-1 ring-border/40">
            <pre
              className={[
                "text-xs leading-5 text-muted-foreground",
                wrap ? "whitespace-pre-wrap break-words" : "whitespace-pre",
              ].join(" ")}
            >
              {logsQ.isError
                ? `Error: ${(logsQ.error as Error).message}`
                : logsQ.data?.lines.join("\n") ?? "Loading…"}
            </pre>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

