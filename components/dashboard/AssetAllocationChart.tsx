"use client";

import { Pie, PieChart, ResponsiveContainer, Cell, Legend, Tooltip } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

type Slice = { assetType: string; value: number };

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
      <Card className="h-[360px]">
        <CardHeader>
          <CardTitle>Allocation</CardTitle>
          <CardDescription>By asset type</CardDescription>
        </CardHeader>
        <CardContent className="flex h-[240px] items-center justify-center text-sm text-muted-foreground">
          Add investments to see allocation.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-[360px]">
      <CardHeader>
        <CardTitle>Allocation</CardTitle>
        <CardDescription>Market value by asset type</CardDescription>
      </CardHeader>
      <CardContent className="h-[280px] pt-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={allocation}
              dataKey="value"
              nameKey="assetType"
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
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
      </CardContent>
    </Card>
  );
}
