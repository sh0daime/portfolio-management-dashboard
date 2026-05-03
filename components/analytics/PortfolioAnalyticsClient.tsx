"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AnalyticsSeriesPoint, AnalyticsSummary } from "@/lib/analytics";
import { formatCurrency, formatDate, formatNumber, formatPercent, formatSignedPercent } from "@/lib/format";
import type { HistoryRange } from "@/lib/portfolio-snapshots";
import { cn } from "@/lib/utils";

const RANGES: { value: HistoryRange; label: string }[] = [
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "90d", label: "90D" },
  { value: "all", label: "All" },
];

type ApiResponse = {
  range: HistoryRange;
  riskFreeRate: number;
  summary: AnalyticsSummary;
  series: AnalyticsSeriesPoint[];
};

function safeDecimalToDisplayPct(v: number | null, digits = 2): string {
  if (v === null || !Number.isFinite(v)) return "N/A";
  return formatSignedPercent(v * 100, digits);
}

/** Annualized volatility as an unsigned risk metric (decimal ratio → percent). */
function safeUnsignedVolatilityDisplayPct(v: number | null, digits = 2): string {
  if (v === null || !Number.isFinite(v)) return "N/A";
  return formatPercent(Math.abs(v) * 100, digits);
}

function metricTone(v: number | null): string {
  if (v === null || !Number.isFinite(v)) return "text-muted-foreground";
  if (v > 0) return "text-emerald-600 dark:text-emerald-400";
  if (v < 0) return "text-red-600 dark:text-red-400";
  return "text-foreground";
}

function MetricCard({
  title,
  value,
  className,
  description,
}: {
  title: string;
  value: string;
  className?: string;
  description?: string;
}) {
  return (
    <Card className="border-border/80 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        {description ? <CardDescription className="text-xs">{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>
        <p className={cn("font-heading text-xl font-semibold tabular-nums tracking-tight", className)}>{value}</p>
      </CardContent>
    </Card>
  );
}

export function PortfolioAnalyticsClient() {
  const [range, setRange] = useState<HistoryRange>("30d");
  const [riskPctInput, setRiskPctInput] = useState("4");
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const raw = riskPctInput.trim();
    const pct = Number(raw);
    const riskFreeRate = raw === "" || !Number.isFinite(pct) ? 0.04 : pct / 100;

    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        range,
        riskFreeRate: String(riskFreeRate),
      });
      const res = await fetch(`/api/analytics/performance?${qs.toString()}`);
      const json = (await res.json()) as ApiResponse & { message?: string };
      if (!res.ok) {
        setError(json.message ?? "Could not load analytics");
        setData(null);
        return;
      }
      setData(json);
    } catch {
      setError("Could not load analytics");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [range, riskPctInput]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 350);
    return () => window.clearTimeout(t);
  }, [load]);

  const chartData =
    data?.series.map((row) => ({
      ...row,
      dailyReturnPct:
        row.dailyReturn === null || !Number.isFinite(row.dailyReturn) ? undefined : row.dailyReturn * 100,
      drawdownPct: Number.isFinite(row.drawdown) ? row.drawdown * 100 : 0,
    })) ?? [];

  const hasCharts = chartData.length > 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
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
        <div className="flex w-full max-w-xs flex-col gap-1.5">
          <Label htmlFor="risk-free-pct" className="text-xs font-medium text-muted-foreground">
            Annual risk-free rate (%)
          </Label>
          <Input
            id="risk-free-pct"
            type="number"
            step="0.01"
            className="h-9"
            value={riskPctInput}
            onChange={(e) => setRiskPctInput(e.target.value)}
            aria-describedby="risk-free-hint"
          />
          <p id="risk-free-hint" className="text-[11px] text-muted-foreground">
            Used for Sharpe / Sortino (annual decimal {data?.riskFreeRate ?? 0.04} in API). Default 4%.
          </p>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </div>
      ) : null}

      {loading && !data ? <p className="text-sm text-muted-foreground">Loading analytics…</p> : null}

      {data ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <MetricCard
              title="Start value"
              value={formatCurrency(data.summary.startValue)}
              description="First day in range"
            />
            <MetricCard
              title="End value"
              value={formatCurrency(data.summary.endValue)}
              description="Latest snapshot in range"
            />
            <MetricCard
              title="Cumulative return"
              value={safeDecimalToDisplayPct(data.summary.cumulativeReturn)}
              className={metricTone(data.summary.cumulativeReturn)}
            />
            <MetricCard
              title="Annualized return"
              value={safeDecimalToDisplayPct(data.summary.annualizedReturn)}
              className={metricTone(data.summary.annualizedReturn)}
            />
            <MetricCard
              title="Avg. daily return"
              value={safeDecimalToDisplayPct(data.summary.averageDailyReturn, 4)}
              className={metricTone(data.summary.averageDailyReturn)}
            />
            <MetricCard
              title="Annualized volatility"
              value={safeUnsignedVolatilityDisplayPct(data.summary.annualizedVolatility)}
            />
            <MetricCard
              title="Sharpe ratio"
              value={
                data.summary.sharpeRatio === null || !Number.isFinite(data.summary.sharpeRatio)
                  ? "N/A"
                  : formatNumber(data.summary.sharpeRatio, 2, 2)
              }
              className={metricTone(data.summary.sharpeRatio)}
            />
            <MetricCard
              title="Sortino ratio"
              value={
                data.summary.sortinoRatio === null || !Number.isFinite(data.summary.sortinoRatio)
                  ? "N/A"
                  : formatNumber(data.summary.sortinoRatio, 2, 2)
              }
              className={metricTone(data.summary.sortinoRatio)}
            />
            <MetricCard
              title="Max drawdown"
              value={safeDecimalToDisplayPct(data.summary.maxDrawdown)}
              className={metricTone(data.summary.maxDrawdown)}
              description="Peak to trough (portfolio value)"
            />
            <MetricCard
              title="Best day"
              value={safeDecimalToDisplayPct(data.summary.bestDay)}
              className={metricTone(data.summary.bestDay)}
            />
            <MetricCard
              title="Worst day"
              value={safeDecimalToDisplayPct(data.summary.worstDay)}
              className={metricTone(data.summary.worstDay)}
            />
            <MetricCard
              title="Positive day ratio"
              value={
                data.summary.positiveDayRatio === null || !Number.isFinite(data.summary.positiveDayRatio)
                  ? "N/A"
                  : `${(data.summary.positiveDayRatio * 100).toFixed(0)}%`
              }
            />
          </div>

          {!hasCharts ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                No snapshot series to chart for this range. Add activity or widen the date window.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 xl:grid-cols-1">
              <Card className="border-border/80 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base">Portfolio value</CardTitle>
                  <CardDescription>Daily total value from snapshots</CardDescription>
                </CardHeader>
                <CardContent className="min-h-[280px] min-w-0 pt-0">
                  <div className="h-[min(320px,45vh)] w-full min-h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border/60" vertical={false} />
                        <XAxis
                          dataKey="date"
                          tickLine={false}
                          axisLine={false}
                          minTickGap={28}
                          tickFormatter={(v) => formatDate(String(v))}
                          className="text-[11px] fill-muted-foreground"
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          width={56}
                          tickFormatter={(v) =>
                            new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(
                              Number(v),
                            )
                          }
                          className="text-[11px] fill-muted-foreground"
                        />
                        <Tooltip
                          content={({ active, payload, label }) => {
                            if (!active || !payload?.length) return null;
                            const row = payload[0]?.payload as (typeof chartData)[0] | undefined;
                            if (!row) return null;
                            return (
                              <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-md">
                                <p className="mb-1 text-xs text-muted-foreground">{formatDate(String(label))}</p>
                                <p className="font-medium tabular-nums">{formatCurrency(row.portfolioValue)}</p>
                              </div>
                            );
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="portfolioValue"
                          name="Value"
                          stroke="var(--chart-1)"
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/80 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base">Daily returns</CardTitle>
                  <CardDescription>Simple daily return vs prior snapshot</CardDescription>
                </CardHeader>
                <CardContent className="min-h-[280px] min-w-0 pt-0">
                  <div className="h-[min(300px,40vh)] w-full min-h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border/60" vertical={false} />
                        <XAxis
                          dataKey="date"
                          tickLine={false}
                          axisLine={false}
                          minTickGap={20}
                          tickFormatter={(v) => formatDate(String(v))}
                          className="text-[11px] fill-muted-foreground"
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          width={48}
                          tickFormatter={(v) => `${Number(v).toFixed(1)}%`}
                          className="text-[11px] fill-muted-foreground"
                        />
                        <Tooltip
                          content={({ active, payload, label }) => {
                            if (!active || !payload?.length) return null;
                            const row = payload[0]?.payload as (typeof chartData)[0] | undefined;
                            if (!row || row.dailyReturnPct == null) return null;
                            return (
                              <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-md">
                                <p className="mb-1 text-xs text-muted-foreground">{formatDate(String(label))}</p>
                                <p
                                  className={cn(
                                    "font-medium tabular-nums",
                                    metricTone((row.dailyReturnPct ?? 0) / 100),
                                  )}
                                >
                                  {formatSignedPercent(row.dailyReturnPct)}
                                </p>
                              </div>
                            );
                          }}
                        />
                        <Bar dataKey="dailyReturnPct" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/80 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base">Drawdown</CardTitle>
                  <CardDescription>Value / running peak − 1 (non-positive)</CardDescription>
                </CardHeader>
                <CardContent className="min-h-[280px] min-w-0 pt-0">
                  <div className="h-[min(300px,40vh)] w-full min-h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border/60" vertical={false} />
                        <XAxis
                          dataKey="date"
                          tickLine={false}
                          axisLine={false}
                          minTickGap={28}
                          tickFormatter={(v) => formatDate(String(v))}
                          className="text-[11px] fill-muted-foreground"
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          width={52}
                          tickFormatter={(v) => `${Number(v).toFixed(1)}%`}
                          className="text-[11px] fill-muted-foreground"
                        />
                        <Tooltip
                          content={({ active, payload, label }) => {
                            if (!active || !payload?.length) return null;
                            const row = payload[0]?.payload as (typeof chartData)[0] | undefined;
                            if (!row) return null;
                            return (
                              <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-md">
                                <p className="mb-1 text-xs text-muted-foreground">{formatDate(String(label))}</p>
                                <p className="font-medium tabular-nums text-red-600 dark:text-red-400">
                                  {formatSignedPercent(row.drawdownPct)}
                                </p>
                              </div>
                            );
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="drawdownPct"
                          name="Drawdown %"
                          stroke="var(--analytics-drawdown-line)"
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
