import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

type Row = {
  id: string;
  symbol: string;
  name: string;
  assetType: string;
  returnPercent: number;
  gainLoss: number;
  currentValue: number;
};

export function PerformanceOverview({
  topPerformers,
  worstPerformers,
}: {
  topPerformers: Row[];
  worstPerformers: Row[];
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Top Performers</CardTitle>
          <CardDescription>Highest return % in your portfolio</CardDescription>
        </CardHeader>
        <CardContent>
          {topPerformers.length === 0 ? (
            <p className="text-sm text-muted-foreground">No data yet.</p>
          ) : (
            <div className="divide-y divide-border">
              {topPerformers.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 py-3 transition-colors duration-200 first:pt-0 hover:bg-muted/35 motion-reduce:transition-none sm:-mx-1 sm:rounded-md sm:px-2"
                >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium tabular-nums">{p.symbol}</span>
                    <Badge variant="secondary" className="shrink-0 text-[10px]">
                      {p.assetType.replace(/_/g, " ")}
                    </Badge>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">{p.name}</p>
                </div>
                <div className="text-right">
                  <p
                    className={cn(
                      "text-sm font-medium tabular-nums",
                      p.returnPercent >= 0
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400",
                    )}
                  >
                    {p.returnPercent >= 0 ? "+" : ""}
                    {formatPercent(p.returnPercent)}
                  </p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {formatCurrency(p.currentValue)}
                  </p>
                </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Worst Performers</CardTitle>
          <CardDescription>Lowest return % (for review, not advice)</CardDescription>
        </CardHeader>
        <CardContent>
          {worstPerformers.length === 0 ? (
            <p className="text-sm text-muted-foreground">No data yet.</p>
          ) : (
            <div className="divide-y divide-border">
              {worstPerformers.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 py-3 transition-colors duration-200 first:pt-0 hover:bg-muted/35 motion-reduce:transition-none sm:-mx-1 sm:rounded-md sm:px-2"
                >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium tabular-nums">{p.symbol}</span>
                    <Badge variant="secondary" className="shrink-0 text-[10px]">
                      {p.assetType.replace(/_/g, " ")}
                    </Badge>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">{p.name}</p>
                </div>
                <div className="text-right">
                  <p
                    className={cn(
                      "text-sm font-medium tabular-nums",
                      p.returnPercent >= 0
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400",
                    )}
                  >
                    {p.returnPercent >= 0 ? "+" : ""}
                    {formatPercent(p.returnPercent)}
                  </p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {formatCurrency(p.currentValue)}
                  </p>
                </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
