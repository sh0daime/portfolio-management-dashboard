import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { AUTH_COOKIE, verifyTokenEdge } from "@/lib/auth-edge";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const secret = process.env.JWT_SECRET ?? "";
  const session = token && secret.length >= 16 ? await verifyTokenEdge(token, secret) : null;

  if (pathname === "/" || pathname === "") {
    const url = request.nextUrl.clone();
    url.pathname = session ? "/dashboard" : "/login";
    return NextResponse.redirect(url);
  }

  // Do not redirect /login or /register based on JWT alone: after a DB reset the token may
  // still verify while the user row is gone, which would loop with dashboard → /login.
  // Login/register pages use getCurrentUser() to send truly logged-in users to /dashboard.

  if (
    !session &&
    (pathname.startsWith("/dashboard") ||
      pathname.startsWith("/investments") ||
      pathname.startsWith("/transactions") ||
      pathname.startsWith("/analytics") ||
      pathname.startsWith("/profile"))
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/investments/:path*",
    "/transactions/:path*",
    "/analytics/:path*",
    "/profile/:path*",
    "/login",
    "/register",
  ],
};
