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
import type { SystemdUnitsResponse, TailscaleStatusResponse } from "@/lib/api-types";

export default function OverviewPage() {
  const [series, setSeries] = React.useState<
    Array<{ ts: number; cpu: number; mem: number }>
  >([]);

  // Live window selector (we don't have historical storage yet).
  const [range, setRange] = React.useState<"30s" | "2m" | "10m">("2m");

  const metricsQ = useQuery({
    queryKey: ["host-metrics"],
    queryFn: () => httpGetJson<HostMetrics>("/api/host/metrics"),
    // 1s feels much more “live” for host health.
    refetchInterval: 1000,
  });

  const unitsQ = useQuery({
    queryKey: ["systemd-units"],
    queryFn: () => httpGetJson<SystemdUnitsResponse>("/api/systemd/units"),
    refetchInterval: 3000,
  });

  const tsQ = useQuery({
    queryKey: ["tailscale-status"],
    queryFn: () => httpGetJson<TailscaleStatusResponse>("/api/tailscale/status"),
    refetchInterval: 5000,
  });

  React.useEffect(() => {
    if (!metricsQ.data) return;
    const ts = new Date(metricsQ.data.at).getTime();
    const point = {
      ts,
      cpu: metricsQ.data.cpu.usagePct,
      mem: metricsQ.data.memory.usedPct,
    };
    // Keep up to ~10 minutes of 1s samples.
    setSeries((prev) => [...prev.slice(-599), point]);
  }, [metricsQ.data]);

  const m = metricsQ.data;
  const units = unitsQ.data?.units ?? [];
  const csgo = units.find((u) => u.name === "csgo.service");
  const bot = units.find((u) => u.name === "discord-bot.service");
  const tail = tsQ.data;

  const windowSeconds = range === "30s" ? 30 : range === "10m" ? 600 : 120;
  const [nowTs, setNowTs] = React.useState(() => Date.now());

  React.useEffect(() => {
    // Keep chart window moving even if data is momentarily stale.
    const t = setInterval(() => setNowTs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const chartData = React.useMemo(() => {
    return series.filter((p) => p.ts >= nowTs - windowSeconds * 1000);
  }, [series, nowTs, windowSeconds]);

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
              onValueChange={(v) => setRange(v as "30s" | "2m" | "10m")}
            >
              <SelectTrigger className="h-9 w-[160px] rounded-2xl bg-card/30 ring-1 ring-border/40">
                <SelectValue placeholder="Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30s">Last 30 seconds</SelectItem>
                <SelectItem value="2m">Last 2 minutes</SelectItem>
                <SelectItem value="10m">Last 10 minutes</SelectItem>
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
              <AreaChart data={chartData} margin={{ left: 0, right: 0, top: 6, bottom: 0 }}>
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
                  isAnimationActive
                  animationDuration={450}
                  animationEasing="ease-out"
                  activeDot={false}
                />
                <Area
                  type="monotone"
                  dataKey="mem"
                  name="Memory"
                  stroke="var(--color-mem)"
                  fill="url(#fillMem)"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive
                  animationDuration={450}
                  animationEasing="ease-out"
                  activeDot={false}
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
            <div className="flex items-center justify-between gap-3">
              <span>CSGO</span>
              <Badge variant="secondary">
                {csgo ? `${csgo.active}/${csgo.sub}` : unitsQ.isFetching ? "loading" : "unknown"}
              </Badge>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span>Discord bot</span>
              <Badge variant="secondary">
                {bot ? `${bot.active}/${bot.sub}` : unitsQ.isFetching ? "loading" : "unknown"}
              </Badge>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span>Tailnet</span>
              <Badge variant="secondary">
                {tail ? (tail.self.online ? "connected" : "offline") : tsQ.isFetching ? "loading" : "unknown"}
              </Badge>
            </div>
            {tail?.serveUrl ? (
              <div className="text-xs text-muted-foreground">
                Serve: <span className="text-foreground/80">{tail.serveUrl}</span>
              </div>
            ) : null}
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

