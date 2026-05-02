import { redirect } from "next/navigation";
import { Topbar } from "@/components/layout/Topbar";
import { AssetAllocationChart } from "@/components/dashboard/AssetAllocationChart";
import { PerformanceOverview } from "@/components/dashboard/PerformanceOverview";
import { PortfolioSummaryCards } from "@/components/dashboard/PortfolioSummaryCards";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { calculatePortfolioSummary } from "@/lib/portfolio";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [investments, recentRows] = await Promise.all([
    prisma.investment.findMany({ where: { userId: user.id } }),
    prisma.transaction.findMany({
      where: { userId: user.id },
      include: { investment: true },
      orderBy: { transactionDate: "desc" },
      take: 10,
    }),
  ]);

  const summary = calculatePortfolioSummary(investments, recentRows);

  const recentForClient = summary.recentTransactions.map((t) => ({
    ...t,
    transactionDate: t.transactionDate.toISOString(),
  }));

  return (
    <>
      <Topbar title="Dashboard" />
      <div className="flex flex-1 flex-col gap-6 overflow-auto p-4 md:p-6">
        <PortfolioSummaryCards
          totalValue={summary.totalValue}
          totalCost={summary.totalCost}
          totalGainLoss={summary.totalGainLoss}
          returnPercent={summary.returnPercent}
        />
        <div className="grid gap-6 xl:grid-cols-5">
          <div className="xl:col-span-2">
            <AssetAllocationChart allocation={summary.allocation} />
          </div>
          <div className="xl:col-span-3">
            <RecentTransactions items={recentForClient} />
          </div>
        </div>
        <PerformanceOverview
          topPerformers={summary.topPerformers.map((p) => ({
            id: p.id,
            symbol: p.symbol,
            name: p.name,
            assetType: p.assetType,
            returnPercent: p.returnPercent,
            gainLoss: p.gainLoss,
            currentValue: p.currentValue,
          }))}
          worstPerformers={summary.worstPerformers.map((p) => ({
            id: p.id,
            symbol: p.symbol,
            name: p.name,
            assetType: p.assetType,
            returnPercent: p.returnPercent,
            gainLoss: p.gainLoss,
            currentValue: p.currentValue,
          }))}
        />
      </div>
    </>
  );
}
