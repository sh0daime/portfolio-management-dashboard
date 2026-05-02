import Link from "next/link";
import { AssetType } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatPercent } from "@/lib/format";
import { calculateInvestmentMetrics } from "@/lib/portfolio";
import { cn } from "@/lib/utils";
import type { Investment } from "@prisma/client";
import { InvestmentsActions } from "@/components/investments/InvestmentsActions";

function typeBadgeVariant(t: AssetType) {
  switch (t) {
    case AssetType.STOCK:
      return "default";
    case AssetType.BOND:
      return "secondary";
    case AssetType.MUTUAL_FUND:
      return "outline";
    default:
      return "outline";
  }
}

export function InvestmentsTable({ investments }: { investments: Investment[] }) {
  if (investments.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
        No investments yet.{" "}
        <Link href="/investments/new" className="font-medium text-primary underline-offset-4 hover:underline">
          Add your first holding
        </Link>
        .
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Symbol</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Asset type</TableHead>
            <TableHead className="text-right">Qty</TableHead>
            <TableHead className="text-right">Purchase</TableHead>
            <TableHead className="text-right">Current</TableHead>
            <TableHead className="text-right">Value</TableHead>
            <TableHead className="text-right">Gain / loss</TableHead>
            <TableHead className="text-right">Return</TableHead>
            <TableHead className="text-right w-[120px]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {investments.map((inv) => {
            const m = calculateInvestmentMetrics(inv);
            const pos = m.gainLoss >= 0;
            return (
              <TableRow key={inv.id}>
                <TableCell className="font-medium tabular-nums">{inv.symbol}</TableCell>
                <TableCell className="max-w-[180px] truncate">{inv.name}</TableCell>
                <TableCell>
                  <Badge variant={typeBadgeVariant(inv.assetType)} className="text-[10px] uppercase">
                    {inv.assetType.replace(/_/g, " ")}
                  </Badge>
                </TableCell>
                <TableCell className="text-right tabular-nums">{inv.quantity}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatCurrency(inv.purchasePrice)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatCurrency(inv.currentPrice)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatCurrency(m.currentValue)}
                </TableCell>
                <TableCell
                  className={cn(
                    "text-right tabular-nums font-medium",
                    pos ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400",
                  )}
                >
                  {pos ? "+" : ""}
                  {formatCurrency(m.gainLoss)}
                </TableCell>
                <TableCell
                  className={cn(
                    "text-right tabular-nums",
                    pos ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400",
                  )}
                >
                  {pos ? "+" : ""}
                  {formatPercent(m.returnPercent)}
                </TableCell>
                <TableCell className="text-right">
                  <InvestmentsActions investmentId={inv.id} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
