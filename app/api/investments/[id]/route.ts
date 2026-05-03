import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createOrUpdatePortfolioSnapshot } from "@/lib/portfolio-snapshots";
import { investmentJson } from "@/lib/portfolio";
import { updateInvestmentSchema } from "@/lib/validations";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const inv = await prisma.investment.findFirst({
    where: { id, userId: user.id },
  });
  if (!inv) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }
  return NextResponse.json(investmentJson(inv));
}

export async function PUT(req: Request, ctx: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const existing = await prisma.investment.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }
  try {
    const body = await req.json();
    const parsed = updateInvestmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Validation failed", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const data = parsed.data;
    const updated = await prisma.$transaction(async (tx) => {
      const u = await tx.investment.update({
        where: { id },
        data: {
          symbol: data.symbol,
          name: data.name,
          assetType: data.assetType,
          quantity: data.quantity,
          purchasePrice: data.purchasePrice,
          currentPrice: data.currentPrice,
          purchaseDate: data.purchaseDate,
        },
      });
      await createOrUpdatePortfolioSnapshot(user.id, new Date(), tx);
      return u;
    });
    return NextResponse.json(investmentJson(updated));
  } catch {
    return NextResponse.json({ message: "Could not update investment" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const existing = await prisma.investment.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }
  await prisma.$transaction(async (tx) => {
    await tx.investment.delete({ where: { id } });
    await createOrUpdatePortfolioSnapshot(user.id, new Date(), tx);
  });
  return NextResponse.json({ ok: true });
}
