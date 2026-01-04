"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  Tooltip as ChartTooltip,
} from "recharts";

import type { HostMetrics } from "@/lib/api-types";
import { httpGetJson } from "@/lib/http";
import { formatBytes, formatPct, formatUptime } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function OverviewPage() {
  const [series, setSeries] = React.useState<
    Array<{ ts: number; cpu: number; mem: number }>
  >([]);

  const [range, setRange] = React.useState<"7d" | "30d" | "90d">("7d");

  const metricsQ = useQuery({
    queryKey: ["host-metrics"],
    queryFn: () => httpGetJson<HostMetrics>("/api/host/metrics"),
    // 1s feels much more “live” for host health.
    refetchInterval: 1000,
  });

  React.useEffect(() => {
    if (!metricsQ.data) return;
    const ts = new Date(metricsQ.data.at).getTime();
    const point = {
      ts,
      cpu: metricsQ.data.cpu.usagePct,
      mem: metricsQ.data.memory.usedPct,
    };
    // Keep ~2 minutes of 1s samples.
    setSeries((prev) => [...prev.slice(-119), point]);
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
          <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
            <div className="space-y-1">
              <CardTitle className="text-sm">Host health</CardTitle>
              <div className="text-xs text-muted-foreground">
                CPU + Memory trends (live)
              </div>
            </div>
            <Select
              value={range}
              onValueChange={(v) => setRange(v as "7d" | "30d" | "90d")}
            >
              <SelectTrigger className="h-9 w-[160px] rounded-2xl bg-card/30 ring-1 ring-border/40">
                <SelectValue placeholder="Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 3 months</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent className="h-[360px]">
            <ChartContainer
              className="h-full"
              config={{
                // NOTE: shadcn theme variables are OKLCH colors already (e.g. `oklch(...)`),
                // so we must NOT wrap them in `hsl(var(...))` or they become invalid/invisible.
                cpu: { label: "CPU", color: "var(--chart-4)" },
                mem: { label: "Memory", color: "var(--chart-1)" },
              }}
            >
              <AreaChart data={series} margin={{ left: 0, right: 0, top: 6, bottom: 0 }}>
                <defs>
                  <linearGradient id="fillCpu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-cpu)" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="var(--color-cpu)" stopOpacity={0.04} />
                  </linearGradient>
                  <linearGradient id="fillMem" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-mem)" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="var(--color-mem)" stopOpacity={0.03} />
                  </linearGradient>
                </defs>

                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="ts"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  minTickGap={28}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  tickFormatter={(v) =>
                    new Date(Number(v)).toLocaleTimeString([], {
                      minute: "2-digit",
                      second: "2-digit",
                    })
                  }
                />
                <ChartTooltip
                  cursor={{ stroke: "var(--border)", strokeOpacity: 0.6 }}
                  content={({ label, payload }) => (
                    <ChartTooltipContent
                      label={
                        typeof label === "number"
                          ? new Date(label).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                              second: "2-digit",
                            })
                          : label
                      }
                      payload={payload}
                    />
                  )}
                />
                <Area
                  type="monotone"
                  dataKey="cpu"
                  name="CPU"
                  stroke="var(--color-cpu)"
                  fill="url(#fillCpu)"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                  activeDot={{
                    r: 5,
                    fill: "hsl(var(--background))",
                    stroke: "var(--color-cpu)",
                    strokeWidth: 2,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="mem"
                  name="Memory"
                  stroke="var(--color-mem)"
                  fill="url(#fillMem)"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                  activeDot={{
                    r: 5,
                    fill: "hsl(var(--background))",
                    stroke: "var(--color-mem)",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ChartContainer>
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
            {range ? (
              <div className="text-xs text-muted-foreground">
                Range selector is UI-only for now (live data stream).
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

