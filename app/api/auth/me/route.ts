import { NextResponse } from "next/server";
import { getCurrentUser, toSafeUser } from "@/lib/auth";

export async function GET() {
  const full = await getCurrentUser();
  if (!full) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(toSafeUser(full));
}
