"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate, formatSignedPercent } from "@/lib/format";
import type { HistoryRange, PortfolioHistoryPoint } from "@/lib/portfolio-snapshots";
import { cn } from "@/lib/utils";

const RANGES: { value: HistoryRange; label: string }[] = [
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "90d", label: "90D" },
  { value: "all", label: "All" },
];

type ApiResponse = {
  range: HistoryRange;
  snapshots: PortfolioHistoryPoint[];
};

type Props = {
  latestTotalValue: number;
  latestReturnPercent: number;
};

export function PortfolioHistoryChart({ latestTotalValue, latestReturnPercent }: Props) {
  const [range, setRange] = useState<HistoryRange>("30d");
  const [data, setData] = useState<PortfolioHistoryPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (r: HistoryRange) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/portfolio/history?range=${encodeURIComponent(r)}`);
      const json = (await res.json()) as ApiResponse & { message?: string };
      if (!res.ok) {
        setError(json.message ?? "Could not load history");
        setData([]);
        return;
      }
      setData(json.snapshots ?? []);
    } catch {
      setError("Could not load history");
      setData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(range);
  }, [range, load]);

  const hasPlottable = data.length > 0;

  return (
    <Card className="border-border/80 bg-gradient-to-br from-card to-muted/20 shadow-sm">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="font-heading text-lg">Portfolio value over time</CardTitle>
          <CardDescription>
            Historical portfolio value and cost basis from stored daily snapshots.
          </CardDescription>
          <p className="pt-1 text-sm text-muted-foreground">
            <span className="text-foreground">Latest:</span>{" "}
            <span className="font-medium tabular-nums text-foreground">{formatCurrency(latestTotalValue)}</span>
            <span className="mx-1.5 text-border">·</span>
            <span
              className={cn(
                "font-medium tabular-nums",
                latestReturnPercent >= 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-red-600 dark:text-red-400",
              )}
            >
              {formatSignedPercent(latestReturnPercent)}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Time range">
          {RANGES.map(({ value, label }) => (
            <Button
              key={value}
              type="button"
              size="sm"
              variant={range === value ? "default" : "outline"}
              className="h-8 min-w-[2.75rem] px-2.5"
              onClick={() => setRange(value)}
            >
              {label}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {loading ? (
          <div className="flex min-h-[280px] items-center justify-center text-sm text-muted-foreground">
            Loading chart…
          </div>
        ) : error ? (
          <div className="flex min-h-[280px] items-center justify-center text-sm text-destructive" role="alert">
            {error}
          </div>
        ) : !hasPlottable ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
            <p>No snapshot history to show yet.</p>
            <p className="max-w-md text-xs">
              Snapshots are saved when you add or edit holdings or record a transaction. Visit the dashboard again
              after a change, or use the demo account with seeded history.
            </p>
          </div>
        ) : (
          <div className="h-[min(360px,50vh)] w-full min-h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="fillValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="fillCost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-3)" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="var(--chart-3)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/60" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={24}
                  tickFormatter={(v) => formatDate(String(v))}
                  className="text-[11px] fill-muted-foreground"
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  width={56}
                  tickFormatter={(v) =>
                    new Intl.NumberFormat("en-US", {
                      notation: "compact",
                      maximumFractionDigits: 1,
                    }).format(Number(v))
                  }
                  className="text-[11px] fill-muted-foreground"
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0]?.payload as PortfolioHistoryPoint | undefined;
                    if (!row) return null;
                    return (
                      <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-md">
                        <p className="mb-1.5 text-xs text-muted-foreground">{formatDate(String(label))}</p>
                        <p className="tabular-nums font-medium">Value: {formatCurrency(row.totalValue)}</p>
                        <p className="tabular-nums text-muted-foreground">Cost: {formatCurrency(row.totalCost)}</p>
                        <p
                          className={cn(
                            "tabular-nums text-xs",
                            row.returnPercent >= 0
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-red-600 dark:text-red-400",
                          )}
                        >
                          Return: {formatSignedPercent(row.returnPercent)}
                        </p>
                      </div>
                    );
                  }}
                />
                <Legend
                  wrapperStyle={{ paddingTop: 16, fontSize: 12 }}
                  formatter={(value) => <span className="text-muted-foreground">{value}</span>}
                />
                <Area
                  type="monotone"
                  dataKey="totalValue"
                  name="Portfolio value"
                  stroke="var(--chart-1)"
                  strokeWidth={2}
                  fill="url(#fillValue)"
                />
                <Area
                  type="monotone"
                  dataKey="totalCost"
                  name="Cost basis"
                  stroke="var(--chart-3)"
                  strokeWidth={1.5}
                  fill="url(#fillCost)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
