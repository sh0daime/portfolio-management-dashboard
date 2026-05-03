import { redirect } from "next/navigation";
import { Topbar } from "@/components/layout/Topbar";
import { TransactionForm } from "@/components/transactions/TransactionForm";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function NewTransactionPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const investments = await prisma.investment.findMany({
    where: { userId: user.id },
    orderBy: { symbol: "asc" },
    select: { id: true, symbol: true, name: true },
  });

  return (
    <>
      <Topbar title="Record transaction" />
      <div className="flex flex-1 flex-col gap-6 overflow-auto p-4 md:p-6">
        <div className="mx-auto w-full max-w-3xl space-y-6">
          <p className="text-sm text-muted-foreground md:text-base">
            Buys increase quantity and update weighted average cost. Sells reduce quantity and keep cost basis
            unchanged.
          </p>
          <TransactionForm investments={investments} />
        </div>
      </div>
    </>
  );
}
