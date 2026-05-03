import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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

type Tx = {
  id: string;
  type: "BUY" | "SELL";
  quantity: number;
  price: number;
  transactionDate: string;
  notes: string | null;
  symbol: string;
  assetName: string;
  totalAmount: number;
};

export function RecentTransactions({ items }: { items: Tx[] }) {
  return (
    <Card className="flex w-full min-w-0 flex-1 flex-col border-border/80 bg-gradient-to-br from-card to-muted/20 shadow-sm">
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
        <CardDescription>Latest activity across your portfolio</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col min-h-0">
        {items.length === 0 ? (
          <p className="flex flex-1 items-center text-sm text-muted-foreground">
            No transactions yet.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-md border transition-shadow duration-300 ease-out motion-reduce:transition-none hover:shadow-sm">
            <Table className="min-w-[520px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Symbol</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((t) => (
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
                    <TableCell className="text-right tabular-nums">{t.quantity}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCurrency(t.totalAmount)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
