import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/format";

export type TransactionRow = {
  id: string;
  type: "BUY" | "SELL";
  quantity: number;
  price: number;
  transactionDate: Date;
  notes: string | null;
  symbol: string;
  assetName: string;
  totalAmount: number;
};

export function TransactionsTable({ rows }: { rows: TransactionRow[] }) {
  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
        No transactions recorded yet.
      </div>
    );
  }

  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Symbol</TableHead>
            <TableHead>Asset name</TableHead>
            <TableHead className="text-right">Quantity</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead>Notes</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((t) => (
            <TableRow key={t.id}>
              <TableCell className="whitespace-nowrap text-muted-foreground">
                {formatDate(t.transactionDate)}
              </TableCell>
              <TableCell>
                <Badge
                  variant={t.type === "BUY" ? "default" : "secondary"}
                  className={
                    t.type === "BUY"
                      ? "bg-emerald-600 hover:bg-emerald-600/90"
                      : "bg-amber-600 text-white hover:bg-amber-600/90"
                  }
                >
                  {t.type}
                </Badge>
              </TableCell>
              <TableCell className="font-medium tabular-nums">{t.symbol}</TableCell>
              <TableCell className="max-w-[200px] truncate">{t.assetName}</TableCell>
              <TableCell className="text-right tabular-nums">{t.quantity}</TableCell>
              <TableCell className="text-right tabular-nums">{formatCurrency(t.price)}</TableCell>
              <TableCell className="text-right font-medium tabular-nums">
                {formatCurrency(t.totalAmount)}
              </TableCell>
              <TableCell className="max-w-[160px] truncate text-muted-foreground text-sm">
                {t.notes ?? "—"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
