"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip as ChartTooltip,
} from "recharts";

import type { HostMetrics } from "@/lib/api-types";
import { httpGetJson } from "@/lib/http";
import { formatBytes, formatPct, formatUptime } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function OverviewPage() {
  const [series, setSeries] = React.useState<
    Array<{ t: string; cpu: number; mem: number; disk: number }>
  >([]);

  const metricsQ = useQuery({
    queryKey: ["host-metrics"],
    queryFn: () => httpGetJson<HostMetrics>("/api/host/metrics"),
    refetchInterval: 2000,
  });

  React.useEffect(() => {
    if (!metricsQ.data) return;
    const at = new Date(metricsQ.data.at);
    const t = at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const point = {
      t,
      cpu: metricsQ.data.cpu.usagePct,
      mem: metricsQ.data.memory.usedPct,
      disk: metricsQ.data.disk.usedPct,
    };
    setSeries((prev) => [...prev.slice(-59), point]);
  }, [metricsQ.data]);

  const m = metricsQ.data;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="bg-card/40 ring-1 ring-border/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">CPU</CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <div className="text-2xl font-semibold tracking-tight">
              {m ? formatPct(m.cpu.usagePct) : "--"}
            </div>
            <Badge variant="secondary">
              {metricsQ.isFetching ? "updating" : "live"}
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-card/40 ring-1 ring-border/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Memory</CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <div className="text-2xl font-semibold tracking-tight">
              {m ? formatPct(m.memory.usedPct) : "--"}
            </div>
            <Badge variant="secondary">
              {m
                ? `${formatBytes(m.memory.usedBytes)} / ${formatBytes(m.memory.totalBytes)}`
                : "--"}
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-card/40 ring-1 ring-border/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Disk</CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <div className="text-2xl font-semibold tracking-tight">
              {m ? formatPct(m.disk.usedPct) : "--"}
            </div>
            <Badge variant="secondary">
              {m
                ? `${formatBytes(m.disk.usedBytes)} / ${formatBytes(m.disk.totalBytes)}`
                : "--"}
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-card/40 ring-1 ring-border/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Uptime</CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <div className="text-2xl font-semibold tracking-tight">
              {m ? formatUptime(m.uptimeSeconds) : "--"}
            </div>
            <Badge variant="secondary">
              {m ? new Date(m.at).toLocaleTimeString() : "--"}
            </Badge>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2 bg-card/40 ring-1 ring-border/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Host health trend</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <XAxis
                  dataKey="t"
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  width={36}
                />
                <ChartTooltip
                  contentStyle={{
                    background: "hsl(var(--popover) / 0.9)",
                    border: "1px solid hsl(var(--border) / 0.6)",
                    borderRadius: 12,
                  }}
                  labelStyle={{ color: "hsl(var(--foreground))" }}
                />
                <Line
                  type="monotone"
                  dataKey="cpu"
                  stroke="hsl(var(--chart-4))"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="mem"
                  stroke="hsl(var(--chart-1))"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="disk"
                  stroke="hsl(var(--chart-2))"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-card/40 ring-1 ring-border/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Quick status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <div>CSGO: running</div>
            <div>Discord bot: running</div>
            <div>Tailnet: connected</div>
            {metricsQ.isError ? (
              <div className="text-destructive">
                Metrics error: {(metricsQ.error as Error).message}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

