import { jwtVerify } from "jose";

export const AUTH_COOKIE = "portfolio_auth";

/** Edge-safe verify: pass JWT_SECRET from env (must be available in middleware). */
export async function verifyTokenEdge(
  token: string,
  secret: string,
): Promise<{ sub: string } | null> {
  try {
    if (!secret || secret.length < 16) return null;
    const key = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, key);
    if (typeof payload.sub !== "string") return null;
    return { sub: payload.sub };
  } catch {
    return null;
  }
}
