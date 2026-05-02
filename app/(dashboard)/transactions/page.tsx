import { redirect } from "next/navigation";
import { Topbar } from "@/components/layout/Topbar";
import { TransactionsTable } from "@/components/transactions/TransactionsTable";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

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
    transactionDate: t.transactionDate,
    notes: t.notes,
    symbol: t.investment.symbol,
    assetName: t.investment.name,
    totalAmount: t.quantity * t.price,
  }));

  return (
    <>
      <Topbar title="Transactions" />
      <div className="flex flex-1 flex-col gap-6 overflow-auto p-4 md:p-6">
        <p className="text-sm text-muted-foreground">
          Buy and sell activity. Additional trades from the API update holdings quantity.
        </p>
        <TransactionsTable rows={data} />
      </div>
    </>
  );
}
