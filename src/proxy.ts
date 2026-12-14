import { NextRequest, NextResponse } from "next/server";
import { getNeonAuth } from "@/lib/auth";

const PROTECTED_ROUTES = ["/saved"];

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const hasVerifier = searchParams.has("neon_auth_session_verifier");
  const isProtected = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (hasVerifier || isProtected) {
    const auth = getNeonAuth();
    if (auth) {
      return auth.middleware({ loginUrl: "/auth/sign-in" })(request);
    }
    if (isProtected) {
      const loginUrl = new URL("/auth/sign-in", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export default proxy;

export const config = {
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map)$).*)",
  ],
};
