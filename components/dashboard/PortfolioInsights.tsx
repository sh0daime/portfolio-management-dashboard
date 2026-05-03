import {
  ArrowUpRight,
  ChartCandlestick,
  Landmark,
  PieChart,
  Scale,
  Sparkles,
  TrendingDown,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/lib/format";
import type { PortfolioInsightsData } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

function assetLabel(t: string) {
  return t.replace(/_/g, " ");
}

export function PortfolioInsights({ data }: { data: PortfolioInsightsData }) {
  const gainPositive = data.totalUnrealizedGainLoss >= 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <Card className="border-border/80 bg-gradient-to-br from-card to-muted/30 shadow-sm">
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="text-base font-semibold">Largest Position</CardTitle>
            <CardDescription>By current market value</CardDescription>
          </div>
          <div className="rounded-xl bg-primary/10 p-3 text-primary">
            <ChartCandlestick className="size-8" strokeWidth={1.75} aria-hidden />
          </div>
        </CardHeader>
        <CardContent>
          {data.largestHolding ? (
            <>
              <p className="text-2xl font-semibold tabular-nums tracking-tight">
                {data.largestHolding.symbol}
              </p>
              <p className="line-clamp-2 text-sm text-muted-foreground">{data.largestHolding.name}</p>
              <p className="mt-2 text-sm font-semibold tabular-nums text-foreground">
                {formatCurrency(data.largestHolding.currentValue)}
              </p>
              <p className="text-xs text-muted-foreground">
                {assetLabel(data.largestHolding.assetType)}
              </p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Insights need at least one holding.{" "}
              <Link href="/investments/new" className="font-medium text-primary underline-offset-4 hover:underline">
                Add an investment
              </Link>{" "}
              or run{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-xs">npx prisma db seed</code> for the demo
              portfolio.
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/80 bg-gradient-to-br from-card to-muted/30 shadow-sm">
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="text-base font-semibold">Standouts</CardTitle>
            <CardDescription>Best and weakest return so far</CardDescription>
          </div>
          <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-600 dark:text-emerald-400">
            <Trophy className="size-8" strokeWidth={1.75} aria-hidden />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.bestPerformer && data.worstPerformer ? (
            <>
              <div className="flex gap-3">
                <div className="mt-0.5 text-emerald-600 dark:text-emerald-400">
                  <ArrowUpRight className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Best performer
                  </p>
                  <p className="truncate font-semibold">{data.bestPerformer.symbol}</p>
                  <p
                    className={cn(
                      "text-sm font-semibold tabular-nums",
                      data.bestPerformer.returnPercent >= 0
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400",
                    )}
                  >
                    {data.bestPerformer.returnPercent >= 0 ? "+" : ""}
                    {formatPercent(data.bestPerformer.returnPercent)}
                  </p>
                </div>
              </div>
              <div className="flex gap-3 border-t border-border/60 pt-3">
                <div className="mt-0.5 text-red-600 dark:text-red-400">
                  <TrendingDown className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Worst performer
                  </p>
                  <p className="truncate font-semibold">{data.worstPerformer.symbol}</p>
                  <p
                    className={cn(
                      "text-sm font-semibold tabular-nums",
                      data.worstPerformer.returnPercent >= 0
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400",
                    )}
                  >
                    {data.worstPerformer.returnPercent >= 0 ? "+" : ""}
                    {formatPercent(data.worstPerformer.returnPercent)}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Add holdings first, or seed the demo account if this user has no positions yet.
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/80 bg-gradient-to-br from-card to-muted/30 shadow-sm sm:col-span-2 xl:col-span-1">
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="text-base font-semibold">Allocation & Unrealized P/L</CardTitle>
            <CardDescription>Where capital concentrates and paper P/L</CardDescription>
          </div>
          <div className="rounded-xl bg-violet-500/10 p-3 text-violet-600 dark:text-violet-400">
            <PieChart className="size-8" strokeWidth={1.75} aria-hidden />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.largestAllocation ? (
            <div className="flex gap-3">
              <div className="mt-0.5 text-muted-foreground">
                <Scale className="size-4" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Largest asset bucket
                </p>
                <p className="font-semibold">{assetLabel(data.largestAllocation.assetType)}</p>
                <p className="text-sm text-muted-foreground tabular-nums">
                  {formatCurrency(data.largestAllocation.value)} ·{" "}
                  {formatPercent(data.largestAllocation.sharePercent)}
                  <span className="text-muted-foreground/80"> of portfolio</span>
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No allocation breakdown yet.</p>
          )}
          <div className="flex gap-3 border-t border-border/60 pt-3">
            <div className={cn("mt-0.5", gainPositive ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400")}>
              <Landmark className="size-4" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Total unrealized gain / loss
              </p>
              <p
                className={cn(
                  "text-xl font-semibold tabular-nums",
                  gainPositive ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400",
                )}
              >
                {gainPositive ? "+" : ""}
                {formatCurrency(data.totalUnrealizedGainLoss)}
              </p>
              <p className="text-xs text-muted-foreground">
                Market value minus cost basis across all open positions.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div
        className="flex flex-col gap-3 rounded-xl border border-dashed border-primary/20 bg-primary/[0.03] px-4 py-3 sm:col-span-2 sm:flex-row sm:items-start sm:gap-4 xl:col-span-3"
        role="note"
        aria-label="How portfolio insights are calculated"
      >
        <div className="shrink-0 rounded-full bg-primary/10 p-2 text-primary">
          <Sparkles className="size-4" />
        </div>
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            About these figures
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            These metrics use your latest quantities and stored prices. Trades you record update
            holdings; buys also refresh the weighted average purchase price used for return
            calculations.
          </p>
        </div>
      </div>
    </div>
  );
}
