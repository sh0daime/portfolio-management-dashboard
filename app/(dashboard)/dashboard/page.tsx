import { redirect } from "next/navigation";
import { Topbar } from "@/components/layout/Topbar";
import { AssetAllocationChart } from "@/components/dashboard/AssetAllocationChart";
import { PerformanceOverview } from "@/components/dashboard/PerformanceOverview";
import { PortfolioHistoryChart } from "@/components/dashboard/PortfolioHistoryChart";
import { PortfolioInsights } from "@/components/dashboard/PortfolioInsights";
import { PortfolioSummaryCards } from "@/components/dashboard/PortfolioSummaryCards";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { calculatePortfolioSummary, getPortfolioInsights } from "@/lib/portfolio";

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
  const insights = getPortfolioInsights(
    investments,
    summary.totalValue,
    summary.totalGainLoss,
    summary.allocation,
  );

  const recentForClient = summary.recentTransactions.map((t) => ({
    ...t,
    transactionDate: t.transactionDate.toISOString(),
  }));

  return (
    <>
      <Topbar title="Dashboard" />
      <div className="flex flex-1 flex-col gap-8 overflow-auto bg-gradient-to-b from-background to-muted/40 p-4 md:p-6">
        <PortfolioSummaryCards
          totalValue={summary.totalValue}
          totalCost={summary.totalCost}
          totalGainLoss={summary.totalGainLoss}
          returnPercent={summary.returnPercent}
        />
        <PortfolioHistoryChart
          latestTotalValue={summary.totalValue}
          latestReturnPercent={summary.returnPercent}
        />
        <PortfolioInsights data={insights} />
        <div className="grid gap-6 xl:grid-cols-5 xl:items-stretch">
          <div className="flex h-full min-h-0 w-full min-w-0 flex-col xl:col-span-2">
            <AssetAllocationChart allocation={summary.allocation} />
          </div>
          <div className="flex h-full min-h-0 w-full min-w-0 flex-col xl:col-span-3">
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
