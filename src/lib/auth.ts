import { createNeonAuth } from "@neondatabase/auth/next/server";

type NeonAuthInstance = ReturnType<typeof createNeonAuth>;

let cachedAuth: NeonAuthInstance | null = null;

export function isNeonAuthConfigured(): boolean {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  return Boolean(baseUrl && secret && secret.length >= 32);
}

export function getNeonAuth(): NeonAuthInstance | null {
  if (!isNeonAuthConfigured()) {
    return null;
  }
  if (!cachedAuth) {
    cachedAuth = createNeonAuth({
      baseUrl: process.env.NEON_AUTH_BASE_URL!,
      cookies: {
        secret: process.env.NEON_AUTH_COOKIE_SECRET!,
      },
    });
  }
  return cachedAuth;
}

export interface SessionUser {
  id: string;
  email: string;
  name?: string | null;
}

export async function getServerSession(): Promise<{
  user: SessionUser;
} | null> {
  const auth = getNeonAuth();
  if (!auth) return null;
  try {
    const result = await auth.getSession();
    const user = result?.data?.user;
    if (!user || !user.id) return null;
    return {
      user: {
        id: String(user.id),
        email: String(user.email ?? ""),
        name: user.name ? String(user.name) : null,
      },
    };
  } catch {
    return null;
  }
}
