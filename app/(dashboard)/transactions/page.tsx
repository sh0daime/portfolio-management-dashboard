import Link from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Topbar } from "@/components/layout/Topbar";
import { TransactionsTable } from "@/components/transactions/TransactionsTable";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { cn } from "@/lib/utils";

export default async function TransactionsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const rows = await prisma.transaction.findMany({
    where: { userId: user.id },
    include: { investment: true },
    orderBy: { transactionDate: "desc" },
  });

  const data = rows.map((t) => ({
    id: t.id,
    type: t.type,
    quantity: t.quantity,
    price: t.price,
    transactionDate: t.transactionDate.toISOString(),
    notes: t.notes,
    symbol: t.investment.symbol,
    assetName: t.investment.name,
    totalAmount: t.quantity * t.price,
  }));

  return (
    <>
      <Topbar title="Transactions" />
      <div className="flex flex-1 flex-col gap-6 overflow-auto p-4 md:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Buy and sell activity. Trades update quantity; buys also refresh weighted average purchase price. You can
            optionally use the transaction price as the latest current price for valuation.
          </p>
          <Link href="/transactions/new" className={cn(buttonVariants())}>
            Record transaction
          </Link>
        </div>
        <TransactionsTable rows={data} />
      </div>
    </>
  );
}
