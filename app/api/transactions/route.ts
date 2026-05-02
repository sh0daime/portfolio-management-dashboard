import { NextResponse } from "next/server";
import { TransactionType } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { transactionSchema } from "@/lib/validations";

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

    const inv = await prisma.investment.findFirst({
      where: { id: data.investmentId, userId: user.id },
    });
    if (!inv) {
      return NextResponse.json({ message: "Investment not found" }, { status: 404 });
    }

    const nextQty =
      data.type === TransactionType.BUY
        ? inv.quantity + data.quantity
        : inv.quantity - data.quantity;
    if (nextQty < 0) {
      return NextResponse.json({ message: "Sell quantity exceeds holdings" }, { status: 400 });
    }

    const created = await prisma.$transaction(async (tx) => {
      const t = await tx.transaction.create({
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
        data: { quantity: nextQty },
      });
      return t;
    });

    const withInv = await prisma.transaction.findFirst({
      where: { id: created.id },
      include: { investment: true },
    });

    return NextResponse.json(
      {
        id: created.id,
        investmentId: created.investmentId,
        type: created.type,
        quantity: created.quantity,
        price: created.price,
        transactionDate: created.transactionDate,
        notes: created.notes,
        symbol: withInv?.investment.symbol,
        assetName: withInv?.investment.name,
        totalAmount: created.quantity * created.price,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ message: "Could not create transaction" }, { status: 500 });
  }
}
