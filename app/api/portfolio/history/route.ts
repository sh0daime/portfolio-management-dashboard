import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  createOrUpdatePortfolioSnapshot,
  getPortfolioHistory,
  normalizeHistoryRange,
} from "@/lib/portfolio-snapshots";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const range = normalizeHistoryRange(searchParams.get("range"));

  try {
    await createOrUpdatePortfolioSnapshot(user.id);
  } catch {
    return NextResponse.json({ message: "Could not update portfolio snapshot" }, { status: 500 });
  }

  const payload = await getPortfolioHistory(user.id, range);
  return NextResponse.json(payload);
}
