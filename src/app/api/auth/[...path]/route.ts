import { NextResponse } from "next/server";
import { getNeonAuth } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

function notConfiguredResponse() {
  return NextResponse.json(
    {
      error:
        "Authentication is not configured yet. Set NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET in environment variables.",
    },
    { status: 503 }
  );
}

export async function GET(request: Request, context: RouteContext) {
  const auth = getNeonAuth();
  if (!auth) return notConfiguredResponse();
  return auth.handler().GET(request, context);
}

export async function POST(request: Request, context: RouteContext) {
  const auth = getNeonAuth();
  if (!auth) return notConfiguredResponse();
  return auth.handler().POST(request, context);
}

export async function PUT(request: Request, context: RouteContext) {
  const auth = getNeonAuth();
  if (!auth) return notConfiguredResponse();
  return auth.handler().PUT(request, context);
}

export async function DELETE(request: Request, context: RouteContext) {
  const auth = getNeonAuth();
  if (!auth) return notConfiguredResponse();
  return auth.handler().DELETE(request, context);
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = getNeonAuth();
  if (!auth) return notConfiguredResponse();
  return auth.handler().PATCH(request, context);
}
