import { Landmark, Percent, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

type Props = {
  totalValue: number;
  totalCost: number;
  totalGainLoss: number;
  returnPercent: number;
};

export function PortfolioSummaryCards({ totalValue, totalCost, totalGainLoss, returnPercent }: Props) {
  const positive = totalGainLoss >= 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card className="relative overflow-hidden border-border/80 bg-gradient-to-br from-card via-card to-muted/25 shadow-sm">
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="font-sans text-sm font-medium text-muted-foreground">
              Total Portfolio Value
            </CardTitle>
            <CardDescription className="text-xs">Live weight using latest prices</CardDescription>
          </div>
          <div className="rounded-lg bg-primary/10 p-2 text-primary">
            <Wallet className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <p className="font-heading text-2xl font-semibold tabular-nums tracking-tight">
            {formatCurrency(totalValue)}
          </p>
        </CardContent>
      </Card>
      <Card className="relative overflow-hidden border-border/80 bg-gradient-to-br from-card via-card to-muted/25 shadow-sm">
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Cost Basis</CardTitle>
            <CardDescription className="text-xs">Quantity × average purchase price</CardDescription>
          </div>
          <div className="rounded-lg bg-slate-500/10 p-2 text-slate-600 dark:text-slate-300">
            <Landmark className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <p className="font-heading text-2xl font-semibold tabular-nums tracking-tight">
            {formatCurrency(totalCost)}
          </p>
        </CardContent>
      </Card>
      <Card className="relative overflow-hidden border-border/80 bg-gradient-to-br from-card via-card to-muted/25 shadow-sm">
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="text-sm font-medium text-muted-foreground">Unrealized P/L</CardTitle>
            <CardDescription className="text-xs">Paper gain or loss vs cost</CardDescription>
          </div>
          <div
            className={cn(
              "rounded-lg p-2",
              positive
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "bg-red-500/15 text-red-600 dark:text-red-400",
            )}
          >
            {positive ? (
              <TrendingUp className="size-4" aria-hidden />
            ) : (
              <TrendingDown className="size-4" aria-hidden />
            )}
          </div>
        </CardHeader>
        <CardContent>
          <p
            className={cn(
              "font-heading text-2xl font-semibold tabular-nums tracking-tight",
              positive ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400",
            )}
          >
            {positive ? "+" : ""}
            {formatCurrency(totalGainLoss)}
          </p>
        </CardContent>
      </Card>
      <Card className="relative overflow-hidden border-border/80 bg-gradient-to-br from-card via-card to-muted/25 shadow-sm">
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="text-sm font-medium   text-muted-foreground">Portfolio Return</CardTitle>
            <CardDescription className="text-xs">Vs total cost basis</CardDescription>
          </div>
          <div className="rounded-lg bg-violet-500/10 p-2 text-violet-600 dark:text-violet-400">
            <Percent className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <p
            className={cn(
              "font-heading text-2xl font-semibold tabular-nums tracking-tight",
              positive ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400",
            )}
          >
            {positive ? "+" : ""}
            {formatPercent(returnPercent)}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
