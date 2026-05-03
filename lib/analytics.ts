/**
 * Portfolio performance analytics from daily snapshot total values (UTC dateKey order).
 * Annualization uses 252 trading days. Risk-free rate is annual decimal (e.g. 0.04).
 */

export type SnapshotForAnalytics = {
  date: string;
  totalValue: number;
};

export type AnalyticsSeriesPoint = {
  date: string;
  portfolioValue: number;
  dailyReturn: number | null;
  drawdown: number;
};

export type AnalyticsSummary = {
  startValue: number;
  endValue: number;
  cumulativeReturn: number | null;
  annualizedReturn: number | null;
  averageDailyReturn: number | null;
  annualizedVolatility: number | null;
  sharpeRatio: number | null;
  sortinoRatio: number | null;
  maxDrawdown: number | null;
  bestDay: number | null;
  worstDay: number | null;
  positiveDayRatio: number | null;
};

const TRADING_DAYS = 252;

export function mean(values: number[]): number | null {
  const v = values.filter((x) => Number.isFinite(x));
  if (v.length === 0) return null;
  return v.reduce((a, b) => a + b, 0) / v.length;
}

/** Sample standard deviation (n − 1). */
export function standardDeviation(values: number[]): number | null {
  const v = values.filter((x) => Number.isFinite(x));
  if (v.length < 2) return null;
  const m = v.reduce((a, b) => a + b, 0) / v.length;
  const variance = v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1);
  return Math.sqrt(variance);
}

/**
 * Daily simple returns: value[t] / value[t-1] - 1.
 * Length = snapshots.length - 1 (aligned with day index 1..end).
 */
export function calculateDailyReturns(totalValues: number[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < totalValues.length; i++) {
    const prev = totalValues[i - 1];
    const cur = totalValues[i];
    if (!Number.isFinite(prev) || !Number.isFinite(cur) || prev <= 0) {
      out.push(Number.NaN);
    } else {
      out.push(cur / prev - 1);
    }
  }
  return out;
}

/** Running-peak drawdown: value / runningPeak - 1 (non-positive). */
export function calculateDrawdowns(totalValues: number[]): number[] {
  const out: number[] = [];
  let peak = Number.NaN;
  for (let i = 0; i < totalValues.length; i++) {
    const v = totalValues[i];
    if (!Number.isFinite(v) || v < 0) {
      out.push(Number.NaN);
      continue;
    }
    if (!Number.isFinite(peak) || v > peak) peak = v;
    out.push(peak > 0 ? v / peak - 1 : Number.NaN);
  }
  return out;
}

/**
 * Downside deviation of returns below MAR (per-period): sqrt(mean(min(0, r - MAR)²)).
 */
export function downsideDeviation(returns: number[], mar: number): number | null {
  const v = returns.filter((x) => Number.isFinite(x));
  if (v.length === 0) return null;
  let sumSq = 0;
  for (const r of v) {
    const ex = Math.min(0, r - mar);
    sumSq += ex * ex;
  }
  const d = Math.sqrt(sumSq / v.length);
  if (!Number.isFinite(d) || d <= 0) return null;
  return d;
}

export function calculateAnalyticsMetrics(
  snapshots: SnapshotForAnalytics[],
  riskFreeRateAnnual: number,
): { summary: AnalyticsSummary; series: AnalyticsSeriesPoint[] } {
  const sorted = [...snapshots].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const values = sorted.map((s) => s.totalValue);

  const n = sorted.length;
  const startValue = n > 0 ? values[0] : 0;
  const endValue = n > 0 ? values[n - 1] : 0;

  const emptySummary = (sv: number, ev: number): AnalyticsSummary => ({
    startValue: sv,
    endValue: ev,
    cumulativeReturn: null,
    annualizedReturn: null,
    averageDailyReturn: null,
    annualizedVolatility: null,
    sharpeRatio: null,
    sortinoRatio: null,
    maxDrawdown: null,
    bestDay: null,
    worstDay: null,
    positiveDayRatio: null,
  });

  if (n < 2 || !Number.isFinite(startValue) || !Number.isFinite(endValue)) {
    const drawdowns = n > 0 ? calculateDrawdowns(values) : [];
    const series: AnalyticsSeriesPoint[] = sorted.map((s, i) => ({
      date: s.date,
      portfolioValue: s.totalValue,
      dailyReturn: null,
      drawdown: Number.isFinite(drawdowns[i]) ? drawdowns[i] : 0,
    }));
    const finiteDrawdownsEarly = drawdowns.filter(Number.isFinite);
    const maxDrawdownEarly =
      finiteDrawdownsEarly.length > 0 ? Math.min(...finiteDrawdownsEarly) : null;

    return {
      summary:
        n === 0
          ? { ...emptySummary(0, 0) }
          : {
              ...emptySummary(startValue, endValue),
              maxDrawdown:
                maxDrawdownEarly !== null && Number.isFinite(maxDrawdownEarly) ? maxDrawdownEarly : null,
            },
      series,
    };
  }

  const dailyReturns = calculateDailyReturns(values);
  const finiteReturns = dailyReturns.filter(Number.isFinite);
  const drawdowns = calculateDrawdowns(values);

  let cumulativeReturn: number | null = null;
  if (startValue > 0 && Number.isFinite(endValue)) {
    cumulativeReturn = endValue / startValue - 1;
  }

  const numberOfReturnDays = finiteReturns.length;
  let annualizedReturn: number | null = null;
  if (
    cumulativeReturn !== null &&
    numberOfReturnDays > 0 &&
    Number.isFinite(cumulativeReturn) &&
    1 + cumulativeReturn > 0
  ) {
    annualizedReturn = Math.pow(1 + cumulativeReturn, TRADING_DAYS / numberOfReturnDays) - 1;
    if (!Number.isFinite(annualizedReturn)) annualizedReturn = null;
  }

  const averageDailyReturn = mean(finiteReturns);

  const dailyStd = standardDeviation(finiteReturns);
  let annualizedVolatility: number | null = null;
  if (dailyStd !== null && dailyStd > 0) {
    annualizedVolatility = dailyStd * Math.sqrt(TRADING_DAYS);
  }

  const dailyRf = Number.isFinite(riskFreeRateAnnual) ? riskFreeRateAnnual / TRADING_DAYS : 0;

  let sharpeRatio: number | null = null;
  if (dailyStd !== null && dailyStd > 0 && averageDailyReturn !== null) {
    sharpeRatio = ((averageDailyReturn - dailyRf) / dailyStd) * Math.sqrt(TRADING_DAYS);
    if (!Number.isFinite(sharpeRatio)) sharpeRatio = null;
  }

  let sortinoRatio: number | null = null;
  const ddev = downsideDeviation(finiteReturns, dailyRf);
  if (ddev !== null && ddev > 0 && averageDailyReturn !== null) {
    sortinoRatio = ((averageDailyReturn - dailyRf) / ddev) * Math.sqrt(TRADING_DAYS);
    if (!Number.isFinite(sortinoRatio)) sortinoRatio = null;
  }

  const finiteDd = drawdowns.filter(Number.isFinite);
  let maxDrawdown: number | null = null;
  if (finiteDd.length > 0) {
    maxDrawdown = Math.min(...finiteDd);
    if (!Number.isFinite(maxDrawdown)) maxDrawdown = null;
  }

  let bestDay: number | null = null;
  let worstDay: number | null = null;
  if (finiteReturns.length > 0) {
    bestDay = Math.max(...finiteReturns);
    worstDay = Math.min(...finiteReturns);
    if (!Number.isFinite(bestDay)) bestDay = null;
    if (!Number.isFinite(worstDay)) worstDay = null;
  }

  let positiveDayRatio: number | null = null;
  if (finiteReturns.length > 0) {
    const pos = finiteReturns.filter((r) => r > 0).length;
    positiveDayRatio = pos / finiteReturns.length;
    if (!Number.isFinite(positiveDayRatio)) positiveDayRatio = null;
  }

  const series: AnalyticsSeriesPoint[] = sorted.map((s, i) => ({
    date: s.date,
    portfolioValue: s.totalValue,
    dailyReturn: i === 0 ? null : Number.isFinite(dailyReturns[i - 1]) ? dailyReturns[i - 1] : null,
    drawdown: Number.isFinite(drawdowns[i]) ? drawdowns[i] : 0,
  }));

  return {
    summary: {
      startValue,
      endValue,
      cumulativeReturn,
      annualizedReturn,
      averageDailyReturn,
      annualizedVolatility,
      sharpeRatio,
      sortinoRatio,
      maxDrawdown,
      bestDay,
      worstDay,
      positiveDayRatio,
    },
    series,
  };
}
