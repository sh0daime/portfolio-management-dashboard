import { NextResponse } from "next/server";
import { createToken, setAuthCookie, toSafeUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { loginSchema } from "@/lib/validations";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Validation failed", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json({ message: "Invalid email or password" }, { status: 401 });
    }
    const token = await createToken(user.id);
    const res = NextResponse.json(toSafeUser(user));
    await setAuthCookie(res, token);
    return res;
  } catch {
    return NextResponse.json({ message: "Login failed" }, { status: 500 });
  }
}
