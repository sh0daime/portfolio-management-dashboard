import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { calculatePortfolioSummary } from "@/lib/portfolio";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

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

  return NextResponse.json({
    totalValue: summary.totalValue,
    totalCost: summary.totalCost,
    totalGainLoss: summary.totalGainLoss,
    returnPercent: summary.returnPercent,
    allocation: summary.allocation,
    topPerformers: summary.topPerformers.map((p) => ({
      id: p.id,
      symbol: p.symbol,
      name: p.name,
      assetType: p.assetType,
      returnPercent: p.returnPercent,
      gainLoss: p.gainLoss,
      currentValue: p.currentValue,
    })),
    worstPerformers: summary.worstPerformers.map((p) => ({
      id: p.id,
      symbol: p.symbol,
      name: p.name,
      assetType: p.assetType,
      returnPercent: p.returnPercent,
      gainLoss: p.gainLoss,
      currentValue: p.currentValue,
    })),
    recentTransactions: summary.recentTransactions,
  });
}
