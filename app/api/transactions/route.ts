import { NextResponse } from "next/server";
import { TransactionType } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createOrUpdatePortfolioSnapshot } from "@/lib/portfolio-snapshots";
import { transactionSchema } from "@/lib/validations";

const SELL_EXCEEDS_HOLDINGS = {
  error: "Cannot sell more than current holdings.",
  message: "Cannot sell more than current holdings.",
};

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const rows = await prisma.transaction.findMany({
    where: { userId: user.id },
    include: { investment: true },
    orderBy: { transactionDate: "desc" },
  });
  return NextResponse.json(
    rows.map((t) => ({
      id: t.id,
      investmentId: t.investmentId,
      type: t.type,
      quantity: t.quantity,
      price: t.price,
      transactionDate: t.transactionDate,
      notes: t.notes,
      symbol: t.investment.symbol,
      assetName: t.investment.name,
      totalAmount: t.quantity * t.price,
    })),
  );
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const parsed = transactionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Validation failed", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const data = parsed.data;

    type TxResult =
      | { ok: true; createdId: string }
      | { ok: false; status: number; body: Record<string, string> };

    const result: TxResult = await prisma.$transaction(async (tx) => {
      const inv = await tx.investment.findFirst({
        where: { id: data.investmentId, userId: user.id },
      });

      if (!inv) {
        return { ok: false, status: 404, body: { message: "Investment not found" } };
      }

      let nextQuantity: number;
      let nextAveragePurchasePrice: number;

      if (data.type === TransactionType.BUY) {
        const existingQuantity = inv.quantity;
        const existingPurchasePrice = inv.purchasePrice;
        const buyQuantity = data.quantity;
        const buyPrice = data.price;

        nextQuantity = existingQuantity + buyQuantity;
        nextAveragePurchasePrice =
          nextQuantity > 0
            ? (existingQuantity * existingPurchasePrice + buyQuantity * buyPrice) / nextQuantity
            : buyPrice;
      } else {
        if (data.quantity > inv.quantity) {
          return { ok: false, status: 400, body: SELL_EXCEEDS_HOLDINGS };
        }
        nextQuantity = inv.quantity - data.quantity;
        nextAveragePurchasePrice = inv.purchasePrice;
        if (nextQuantity < 0) {
          return { ok: false, status: 400, body: SELL_EXCEEDS_HOLDINGS };
        }
      }

      const nextCurrentPrice = data.useTransactionPriceAsCurrentPrice
        ? data.price
        : inv.currentPrice;

      const created = await tx.transaction.create({
        data: {
          userId: user.id,
          investmentId: inv.id,
          type: data.type,
          quantity: data.quantity,
          price: data.price,
          transactionDate: data.transactionDate,
          notes: data.notes,
        },
      });

      await tx.investment.update({
        where: { id: inv.id },
        data: {
          quantity: nextQuantity,
          purchasePrice: nextAveragePurchasePrice,
          currentPrice: nextCurrentPrice,
        },
      });

      await createOrUpdatePortfolioSnapshot(user.id, new Date(), tx);

      return { ok: true, createdId: created.id };
    });

    if (!result.ok) {
      return NextResponse.json(result.body, { status: result.status });
    }

    const created = await prisma.transaction.findFirst({
      where: { id: result.createdId },
      include: { investment: true },
    });

    if (!created) {
      return NextResponse.json({ message: "Could not create transaction" }, { status: 500 });
    }

    return NextResponse.json(
      {
        id: created.id,
        investmentId: created.investmentId,
        type: created.type,
        quantity: created.quantity,
        price: created.price,
        transactionDate: created.transactionDate,
        notes: created.notes,
        symbol: created.investment.symbol,
        assetName: created.investment.name,
        totalAmount: created.quantity * created.price,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ message: "Could not create transaction" }, { status: 500 });
  }
}
