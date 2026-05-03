import type { AssetType, Investment, Transaction } from "@prisma/client";
import type { SafeUser } from "@/lib/auth";

export type InvestmentMetrics = {
  currentValue: number;
  costBasis: number;
  gainLoss: number;
  returnPercent: number;
};

export function calculateInvestmentMetrics(inv: {
  quantity: number;
  currentPrice: number;
  purchasePrice: number;
}): InvestmentMetrics {
  const currentValue = inv.quantity * inv.currentPrice;
  const costBasis = inv.quantity * inv.purchasePrice;
  const gainLoss = currentValue - costBasis;
  const returnPercent = costBasis > 0 ? (gainLoss / costBasis) * 100 : 0;
  return { currentValue, costBasis, gainLoss, returnPercent };
}

export function groupAllocationByAssetType(investments: Investment[]) {
  const map = new Map<AssetType, number>();
  for (const inv of investments) {
    const m = calculateInvestmentMetrics(inv);
    map.set(inv.assetType, (map.get(inv.assetType) ?? 0) + m.currentValue);
  }
  return [...map.entries()].map(([assetType, value]) => ({ assetType, value }));
}

export type InvestmentWithMetrics = Investment & InvestmentMetrics;

export type RecentTransactionView = {
  id: string;
  type: Transaction["type"];
  quantity: number;
  price: number;
  transactionDate: Date;
  notes: string | null;
  symbol: string;
  assetName: string;
  totalAmount: number;
};

export type PortfolioSummary = {
  totalValue: number;
  totalCost: number;
  totalGainLoss: number;
  returnPercent: number;
  allocation: { assetType: AssetType; value: number }[];
  topPerformers: InvestmentWithMetrics[];
  worstPerformers: InvestmentWithMetrics[];
  recentTransactions: RecentTransactionView[];
};

function withMetrics(inv: Investment): InvestmentWithMetrics {
  const m = calculateInvestmentMetrics(inv);
  return { ...inv, ...m };
}

export function calculatePortfolioSummary(
  investments: Investment[],
  recent: (Transaction & { investment: Investment })[],
): PortfolioSummary {
  const metrics = investments.map(withMetrics);
  const totalValue = metrics.reduce((s, i) => s + i.currentValue, 0);
  const totalCost = metrics.reduce((s, i) => s + i.costBasis, 0);
  const totalGainLoss = totalValue - totalCost;
  const returnPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

  const sortedByReturn = [...metrics].sort((a, b) => b.returnPercent - a.returnPercent);
  const topPerformers = sortedByReturn.slice(0, 3);
  const worstPerformers = [...sortedByReturn].reverse().slice(0, 3);

  const allocation = groupAllocationByAssetType(investments);

  const recentTransactions: RecentTransactionView[] = recent.map((t) => ({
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

  return {
    totalValue,
    totalCost,
    totalGainLoss,
    returnPercent,
    allocation,
    topPerformers,
    worstPerformers,
    recentTransactions,
  };
}

export function investmentJson(inv: Investment) {
  return {
    id: inv.id,
    userId: inv.userId,
    symbol: inv.symbol,
    name: inv.name,
    assetType: inv.assetType,
    quantity: inv.quantity,
    purchasePrice: inv.purchasePrice,
    currentPrice: inv.currentPrice,
    purchaseDate: inv.purchaseDate,
    createdAt: inv.createdAt,
    updatedAt: inv.updatedAt,
    ...calculateInvestmentMetrics(inv),
  };
}

export function userJson(user: SafeUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export type PortfolioInsightsData = {
  largestHolding: {
    symbol: string;
    name: string;
    currentValue: number;
    assetType: AssetType;
  } | null;
  bestPerformer: {
    symbol: string;
    name: string;
    returnPercent: number;
    gainLoss: number;
  } | null;
  worstPerformer: {
    symbol: string;
    name: string;
    returnPercent: number;
    gainLoss: number;
  } | null;
  largestAllocation: {
    assetType: AssetType;
    value: number;
    sharePercent: number;
  } | null;
  totalUnrealizedGainLoss: number;
};

export function getPortfolioInsights(
  investments: Investment[],
  totalPortfolioValue: number,
  totalUnrealizedGainLoss: number,
  allocation: { assetType: AssetType; value: number }[],
): PortfolioInsightsData {
  if (investments.length === 0) {
    return {
      largestHolding: null,
      bestPerformer: null,
      worstPerformer: null,
      largestAllocation: null,
      totalUnrealizedGainLoss,
    };
  }

  const rows = investments.map((inv) => ({
    inv,
    ...calculateInvestmentMetrics(inv),
  }));

  const largestHolding = rows.reduce((a, b) => (a.currentValue >= b.currentValue ? a : b));
  const bestPerformer = rows.reduce((a, b) => (a.returnPercent >= b.returnPercent ? a : b));
  const worstPerformer = rows.reduce((a, b) => (a.returnPercent <= b.returnPercent ? a : b));

  let largestAllocation: PortfolioInsightsData["largestAllocation"] = null;
  if (allocation.length > 0) {
    const top = allocation.reduce((a, b) => (a.value >= b.value ? a : b));
    largestAllocation = {
      assetType: top.assetType,
      value: top.value,
      sharePercent:
        totalPortfolioValue > 0 ? (top.value / totalPortfolioValue) * 100 : 0,
    };
  }

  return {
    largestHolding: {
      symbol: largestHolding.inv.symbol,
      name: largestHolding.inv.name,
      currentValue: largestHolding.currentValue,
      assetType: largestHolding.inv.assetType,
    },
    bestPerformer: {
      symbol: bestPerformer.inv.symbol,
      name: bestPerformer.inv.name,
      returnPercent: bestPerformer.returnPercent,
      gainLoss: bestPerformer.gainLoss,
    },
    worstPerformer: {
      symbol: worstPerformer.inv.symbol,
      name: worstPerformer.inv.name,
      returnPercent: worstPerformer.returnPercent,
      gainLoss: worstPerformer.gainLoss,
    },
    largestAllocation,
    totalUnrealizedGainLoss,
  };
}
