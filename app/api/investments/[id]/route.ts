import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { investmentJson } from "@/lib/portfolio";
import { investmentSchema } from "@/lib/validations";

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
    const parsed = investmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Validation failed", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const data = parsed.data;
    const updated = await prisma.investment.update({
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
  await prisma.investment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
