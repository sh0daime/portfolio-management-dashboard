import type { Investment, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { calculateInvestmentMetrics } from "@/lib/portfolio";

export function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function startOfUtcDay(date: Date): Date {
  const dateKey = toDateKey(date);
  return new Date(`${dateKey}T00:00:00.000Z`);
}

export type PortfolioSnapshotTotals = {
  totalValue: number;
  totalCost: number;
  totalGainLoss: number;
  returnPercent: number;
};

export function computePortfolioSnapshotTotals(investments: Investment[]): PortfolioSnapshotTotals {
  let totalValue = 0;
  let totalCost = 0;
  for (const inv of investments) {
    const m = calculateInvestmentMetrics(inv);
    totalValue += m.currentValue;
    totalCost += m.costBasis;
  }
  const totalGainLoss = totalValue - totalCost;
  const returnPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;
  return { totalValue, totalCost, totalGainLoss, returnPercent };
}

type DbClient = Prisma.TransactionClient | typeof prisma;

export async function createOrUpdatePortfolioSnapshot(
  userId: string,
  date: Date = new Date(),
  db: DbClient = prisma,
): Promise<void> {
  const investments = await db.investment.findMany({ where: { userId } });
  const totals = computePortfolioSnapshotTotals(investments);
  const dateKey = toDateKey(date);
  const snapshotDate = startOfUtcDay(date);

  await db.portfolioSnapshot.upsert({
    where: { userId_dateKey: { userId, dateKey } },
    create: {
      userId,
      dateKey,
      snapshotDate,
      totalValue: totals.totalValue,
      totalCost: totals.totalCost,
      totalGainLoss: totals.totalGainLoss,
      returnPercent: totals.returnPercent,
    },
    update: {
      snapshotDate,
      totalValue: totals.totalValue,
      totalCost: totals.totalCost,
      totalGainLoss: totals.totalGainLoss,
      returnPercent: totals.returnPercent,
    },
  });
}

export type HistoryRange = "7d" | "30d" | "90d" | "all";

const RANGE_DAYS: Record<Exclude<HistoryRange, "all">, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

export function normalizeHistoryRange(param: string | null): HistoryRange {
  if (param === "7d" || param === "30d" || param === "90d" || param === "all") {
    return param;
  }
  return "30d";
}

/** Inclusive UTC day window: first dateKey included for range (oldest of window). */
function rangeStartDateKey(range: HistoryRange): string | null {
  if (range === "all") return null;
  const days = RANGE_DAYS[range];
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - (days - 1));
  return toDateKey(d);
}

export async function getPortfolioHistory(
  userId: string,
  range: HistoryRange,
): Promise<{ range: HistoryRange; snapshots: PortfolioHistoryPoint[] }> {
  const startKey = rangeStartDateKey(range);
  const rows = await prisma.portfolioSnapshot.findMany({
    where: {
      userId,
      ...(startKey ? { dateKey: { gte: startKey } } : {}),
    },
    orderBy: { snapshotDate: "asc" },
    select: {
      dateKey: true,
      totalValue: true,
      totalCost: true,
      totalGainLoss: true,
      returnPercent: true,
    },
  });

  return {
    range,
    snapshots: rows.map((r) => ({
      date: r.dateKey,
      totalValue: r.totalValue,
      totalCost: r.totalCost,
      totalGainLoss: r.totalGainLoss,
      returnPercent: r.returnPercent,
    })),
  };
}

export type PortfolioHistoryPoint = {
  date: string;
  totalValue: number;
  totalCost: number;
  totalGainLoss: number;
  returnPercent: number;
};

/**
 * Deterministic ~90 daily snapshots for demo; last day should match live portfolio math via separate upsert.
 */
export async function generateDemoPortfolioSnapshots(userId: string, db: DbClient = prisma): Promise<void> {
  const investments = await db.investment.findMany({ where: { userId } });
  const current = computePortfolioSnapshotTotals(investments);

  const now = new Date();
  now.setUTCHours(0, 0, 0, 0);

  for (let i = 0; i < 90; i++) {
    const dayOffset = 89 - i;
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - dayOffset);
    const snapshotDate = startOfUtcDay(d);
    const dateKey = toDateKey(d);

    let totals: PortfolioSnapshotTotals;
    if (dayOffset === 0) {
      totals = current;
    } else {
      const trend = 0.88 + (i / 89) * 0.12;
      const wave = Math.sin(i / 5) * 0.015;
      const noise = Math.sin(i * 1.7) * 0.008;
      const valueMultiplier = trend + wave + noise;
      const costTrend = 0.96 + (i / 89) * 0.04;
      const costWave = Math.sin(i / 7) * 0.004;
      const costMultiplier = costTrend + costWave;

      const totalValue = Math.max(0, current.totalValue * valueMultiplier);
      const totalCost = Math.max(0, current.totalCost * costMultiplier);
      const totalGainLoss = totalValue - totalCost;
      const returnPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;
      totals = { totalValue, totalCost, totalGainLoss, returnPercent };
    }

    await db.portfolioSnapshot.upsert({
      where: { userId_dateKey: { userId, dateKey } },
      create: {
        userId,
        dateKey,
        snapshotDate,
        totalValue: totals.totalValue,
        totalCost: totals.totalCost,
        totalGainLoss: totals.totalGainLoss,
        returnPercent: totals.returnPercent,
      },
      update: {
        snapshotDate,
        totalValue: totals.totalValue,
        totalCost: totals.totalCost,
        totalGainLoss: totals.totalGainLoss,
        returnPercent: totals.returnPercent,
      },
    });
  }
}
