import Link from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { InvestmentsTable } from "@/components/investments/InvestmentsTable";
import { Topbar } from "@/components/layout/Topbar";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { cn } from "@/lib/utils";

export default async function InvestmentsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const rows = await prisma.investment.findMany({
    where: { userId: user.id },
    orderBy: { symbol: "asc" },
  });

  const investments = rows.map((investment) => ({
    ...investment,
    purchaseDate: investment.purchaseDate.toISOString(),
    createdAt: investment.createdAt.toISOString(),
    updatedAt: investment.updatedAt.toISOString(),
  }));

  return (
    <>
      <Topbar title="Investments" />
      <div className="flex flex-1 flex-col gap-6 overflow-auto p-4 md:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Manage holdings, prices, and cost basis. New positions record an opening buy.
          </p>
          <Link href="/investments/new" className={cn(buttonVariants())}>
            Add investment
          </Link>
        </div>
        <InvestmentsTable investments={investments} />
      </div>
    </>
  );
}
