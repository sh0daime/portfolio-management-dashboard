import { NextResponse } from "next/server";
import { TransactionType } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createOrUpdatePortfolioSnapshot } from "@/lib/portfolio-snapshots";
import { investmentJson } from "@/lib/portfolio";
import { createInvestmentSchema } from "@/lib/validations";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const list = await prisma.investment.findMany({
    where: { userId: user.id },
    orderBy: { symbol: "asc" },
  });
  return NextResponse.json(list.map(investmentJson));
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const parsed = createInvestmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Validation failed", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const data = parsed.data;

    const created = await prisma.$transaction(async (tx) => {
      const inv = await tx.investment.create({
        data: {
          userId: user.id,
          symbol: data.symbol,
          name: data.name,
          assetType: data.assetType,
          quantity: data.quantity,
          purchasePrice: data.purchasePrice,
          currentPrice: data.currentPrice,
          purchaseDate: data.purchaseDate,
        },
      });
      await tx.transaction.create({
        data: {
          userId: user.id,
          investmentId: inv.id,
          type: TransactionType.BUY,
          quantity: data.quantity,
          price: data.purchasePrice,
          transactionDate: data.purchaseDate,
          notes: "Initial purchase",
        },
      });
      await createOrUpdatePortfolioSnapshot(user.id, new Date(), tx);
      return inv;
    });

    return NextResponse.json(investmentJson(created), { status: 201 });
  } catch {
    return NextResponse.json({ message: "Could not create investment" }, { status: 500 });
  }
}
