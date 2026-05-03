import { NextResponse } from "next/server";
import { getCurrentUser, toSafeUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { profileUpdateSchema } from "@/lib/validations";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const safe = toSafeUser(user);
  return NextResponse.json({
    id: safe.id,
    name: safe.name,
    email: safe.email,
    createdAt: safe.createdAt.toISOString(),
    updatedAt: safe.updatedAt.toISOString(),
  });
}

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Validation failed", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const { name, email } = parsed.data;

    const emailOwner = await prisma.user.findFirst({
      where: {
        email,
        id: { not: user.id },
      },
    });
    if (emailOwner) {
      return NextResponse.json(
        { message: "That email is already in use by another account." },
        { status: 409 },
      );
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { name, email },
    });

    const safe = toSafeUser(updated);
    return NextResponse.json({
      id: safe.id,
      name: safe.name,
      email: safe.email,
      createdAt: safe.createdAt.toISOString(),
      updatedAt: safe.updatedAt.toISOString(),
    });
  } catch {
    return NextResponse.json({ message: "Could not update profile" }, { status: 500 });
  }
}
