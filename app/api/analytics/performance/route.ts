import { NextResponse } from "next/server";
import { calculateAnalyticsMetrics } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/auth";
import {
  createOrUpdatePortfolioSnapshot,
  getPortfolioHistory,
  normalizeHistoryRange,
} from "@/lib/portfolio-snapshots";

function parseRiskFreeRate(
  raw: string | null,
): { ok: true; value: number } | { ok: false; message: string } {
  if (raw === null || raw === "") {
    return { ok: true, value: 0.04 };
  }
  const x = Number(raw);
  if (!Number.isFinite(x)) {
    return { ok: false, message: "Invalid risk-free rate" };
  }
  if (x < -1 || x > 1) {
    return { ok: false, message: "Risk-free rate must be between -1 and 1" };
  }
  return { ok: true, value: x };
}

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const rawRange = searchParams.get("range");
  if (rawRange !== null && rawRange !== "" && !["7d", "30d", "90d", "all"].includes(rawRange)) {
    return NextResponse.json({ message: "Invalid range" }, { status: 400 });
  }
  const range = normalizeHistoryRange(rawRange);

  const rfParsed = parseRiskFreeRate(searchParams.get("riskFreeRate"));
  if (!rfParsed.ok) {
    return NextResponse.json({ message: rfParsed.message }, { status: 400 });
  }

  try {
    await createOrUpdatePortfolioSnapshot(user.id);
  } catch {
    return NextResponse.json({ message: "Could not update portfolio snapshot" }, { status: 500 });
  }

  const { snapshots } = await getPortfolioHistory(user.id, range);
  const points = snapshots.map((s) => ({ date: s.date, totalValue: s.totalValue }));
  const { summary, series } = calculateAnalyticsMetrics(points, rfParsed.value);

  return NextResponse.json({
    range,
    riskFreeRate: rfParsed.value,
    summary,
    series,
  });
}
