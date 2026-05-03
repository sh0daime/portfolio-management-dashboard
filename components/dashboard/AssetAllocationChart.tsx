"use client";

import { Pie, PieChart, ResponsiveContainer, Cell, Legend, Tooltip } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

type Slice = { assetType: string; value: number };

/**
 * Pie size: edit `innerRadius` / `outerRadius` on `<Pie>` below.
 * - Numbers (e.g. 90): fixed pixels in the chart coordinate system (do not grow with the card).
 * - Percent strings (e.g. "45%"): scale with the chart area — best when the card height changes.
 * You can also change `min-h-[...]` on the chart wrapper div for more vertical space.
 */
const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

export function AssetAllocationChart({ allocation }: { allocation: Slice[] }) {
  if (allocation.length === 0) {
    return (
      <Card className="flex min-h-[280px] w-full min-w-0 flex-1 flex-col border-border/80 bg-gradient-to-br from-card to-muted/20 shadow-sm @container/card">
        <CardHeader>
          <CardTitle>Allocation</CardTitle>
          <CardDescription>By asset type</CardDescription>
        </CardHeader>
        <CardContent className="flex min-h-[200px] flex-1 items-center justify-center text-sm text-muted-foreground">
          Add investments to see allocation.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="flex min-h-[280px] w-full min-w-0 flex-1 flex-col border-border/80 bg-gradient-to-br from-card to-muted/20 shadow-sm">
      <CardHeader>
        <CardTitle>Allocation</CardTitle>
        <CardDescription>Market value by asset type</CardDescription>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col pt-0">
        <div className="min-h-[260px] flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={allocation}
                dataKey="value"
                nameKey="assetType"
                cx="50%"
                cy="45%"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={2}
              >
                {allocation.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip
                formatter={(v) => formatCurrency(Number(v))}
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  background: "var(--card)",
                }}
              />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
