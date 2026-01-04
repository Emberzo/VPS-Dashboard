import * as React from "react";
import { ResponsiveContainer } from "recharts";

import { cn } from "@/lib/utils";

export type ChartConfig = Record<
  string,
  {
    label: string;
    color: string; // any CSS color (we'll map to CSS vars)
  }
>;

type ChartContainerProps = React.HTMLAttributes<HTMLDivElement> & {
  config: ChartConfig;
  children: React.ReactNode;
};

export function ChartContainer({
  config,
  className,
  children,
  ...props
}: ChartContainerProps) {
  const style = React.useMemo(() => {
    const s: Record<string, string> = {};
    for (const [k, v] of Object.entries(config)) {
      s[`--color-${k}`] = v.color;
    }
    return s as React.CSSProperties;
  }, [config]);

  return (
    <div
      className={cn(
        "h-full w-full",
        "[&_.recharts-cartesian-grid-horizontal_line]:stroke-border/30",
        "[&_.recharts-cartesian-grid-vertical_line]:stroke-border/10",
        "[&_.recharts-tooltip-wrapper]:outline-none",
        className,
      )}
      style={style}
      {...props}
    >
      <ResponsiveContainer width="100%" height="100%">
        {children as unknown as React.ReactElement}
      </ResponsiveContainer>
    </div>
  );
}

type ChartTooltipPayloadItem = {
  name?: string;
  value?: number | string | null;
  color?: string;
  dataKey?: string | number;
};

export function ChartTooltipContent({
  label,
  payload,
}: {
  label?: string | number;
  payload?: readonly ChartTooltipPayloadItem[];
}) {
  if (!payload?.length) return null;

  return (
    <div className="rounded-xl border border-border/50 bg-popover/90 px-3 py-2 text-xs text-popover-foreground shadow-sm backdrop-blur">
      {label !== undefined && label !== null && label !== "" ? (
        <div className="mb-1 font-medium">{String(label)}</div>
      ) : null}
      <div className="flex flex-col gap-1">
        {payload.map((p) => {
          const key = (p.dataKey ?? p.name ?? "").toString();
          const dotColor =
            p.color ?? (key ? `var(--color-${key})` : "var(--foreground)");
          return (
            <div key={key} className="flex items-center justify-between gap-6">
              <div className="flex items-center gap-2 text-muted-foreground">
                <span
                  className="size-2 rounded-full"
                  style={{ background: dotColor as string }}
                />
                <span className="truncate">{p.name ?? p.dataKey}</span>
              </div>
              <div className="font-medium text-foreground">
                {typeof p.value === "number" ? `${Math.round(p.value)}%` : String(p.value ?? "")}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

