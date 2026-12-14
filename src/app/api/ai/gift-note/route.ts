import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      {
        code: "unauthorized",
        error: "Please sign in to polish a gift tag note with AI.",
      },
      { status: 401 }
    );
  }

  const aiUrl = process.env.APP_GENERATOR_AI_URL;
  const aiToken = process.env.APP_GENERATOR_AI_TOKEN;

  if (!aiUrl || !aiToken) {
    return NextResponse.json(
      {
        code: "unavailable",
        error:
          "AI gift tag writing is not configured in this environment. Set APP_GENERATOR_AI_URL and APP_GENERATOR_AI_TOKEN to enable it.",
      },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { code: "bad_request", error: "Invalid request body." },
      { status: 400 }
    );
  }

  const draft = typeof body.draft === "string" ? body.draft.trim() : "";
  const occasion =
    typeof body.occasion === "string" ? body.occasion.trim().slice(0, 60) : "";
  const tone =
    typeof body.tone === "string" ? body.tone.trim().slice(0, 40) : "warm";
  const boxSummary =
    typeof body.boxSummary === "string"
      ? body.boxSummary.trim().slice(0, 140)
      : "";

  if (!draft) {
    return NextResponse.json(
      {
        code: "bad_request",
        error: "Enter a short draft message or recipient details first.",
      },
      { status: 400 }
    );
  }

  const input = [
    occasion ? `Occasion: ${occasion}` : null,
    boxSummary ? `Gift box: ${boxSummary}` : null,
    `Draft note: ${draft}`,
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 8000);

  const instructions =
    `Rewrite this into a short, ${tone} gift tag note (2 to 3 sentences, plain text only, no markdown or emojis) ready to handwrite on a gift tag.`.slice(
      0,
      400
    );

  try {
    const response = await fetch(aiUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${aiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        operation: "rewrite",
        input,
        instructions,
        maxOutputTokens: 160,
      }),
      cache: "no-store",
    });

    if (response.status === 403) {
      return NextResponse.json(
        {
          code: "ai_disabled",
          error: "AI gift tag writing is currently disabled for this app.",
        },
        { status: 403 }
      );
    }

    if (response.status === 429) {
      let code = "rate_limited";
      try {
        const errData = (await response.json()) as { error?: string; code?: string };
        code = errData.code || errData.error || "rate_limited";
      } catch {
        // ignore parse failure
      }
      const message =
        code === "quota_exceeded"
          ? "AI usage quota has been reached for now. You can still write your tag note directly."
          : "Too many AI requests right now. Please wait a moment and try again.";
      return NextResponse.json({ code, error: message }, { status: 429 });
    }

    if (response.status === 503) {
      return NextResponse.json(
        {
          code: "unavailable",
          error:
            "AI gift tag writing is temporarily unavailable. Please try again later.",
        },
        { status: 503 }
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        {
          code: "ai_error",
          error: "Could not polish the gift note right now. Please try again.",
        },
        { status: 502 }
      );
    }

    const data = (await response.json()) as { output?: unknown };
    const output = typeof data.output === "string" ? data.output.trim() : "";
    if (!output) {
      return NextResponse.json(
        {
          code: "empty_output",
          error: "No note was returned. Please try again.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ output });
  } catch {
    return NextResponse.json(
      {
        code: "unavailable",
        error: "Unable to reach the AI service right now. Please try again.",
      },
      { status: 503 }
    );
  }
}
