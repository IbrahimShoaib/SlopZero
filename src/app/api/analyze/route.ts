import { NextResponse } from 'next/server';
import { ApiError } from "@google/genai";
import { MAX_TEXT_LENGTH, MIN_TEXT_LENGTH } from "@/lib/analysis";
import { analyzeText } from "@/lib/analyze";
import { createRateLimiter } from "@/lib/rate-limit";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

const checkRateLimit = createRateLimiter([
  { max: 5, windowMs: MINUTE, message: "Too many scans. Please wait a minute and try again." },
  { max: 30, windowMs: 24 * HOUR, message: "You have reached the daily scan limit. Please try again tomorrow." },
  // 20 an hour is 480 a day, under Gemini's free limit of 500.
  { max: 20, windowMs: HOUR, message: "SlopZero is busy right now. Please try again later.", appWide: true },
]);

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const text: unknown = body?.text;

    if (typeof text !== "string" || text.trim().length < MIN_TEXT_LENGTH) {
      return NextResponse.json(
        { error: "Text is too short for meaningful analysis." },
        { status: 400 }
      );
    }

    if (text.length > MAX_TEXT_LENGTH) {
      return NextResponse.json(
        { error: `Text is too long. The limit is ${MAX_TEXT_LENGTH.toLocaleString("en-US")} characters.` },
        { status: 400 }
      );
    }

    // The last address is the one our own proxy added. Callers can fake the earlier ones.
    const visitor = req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
    const brokenLimit = checkRateLimit(visitor);
    if (brokenLimit) {
      return NextResponse.json({ error: brokenLimit.message }, { status: 429 });
    }

    const result = await analyzeText(text);
    if (!result) {
      return NextResponse.json(
        { error: "The AI sent back an unusable reply. Please try again." },
        { status: 502 }
      );
    }
    return NextResponse.json(result);
  } catch (error: unknown) {
    console.error("Error analyzing text:", error);
    if (error instanceof ApiError && error.status === 429) {
      return NextResponse.json(
        { error: "The Gemini quota is used up for now. Try again in a minute, or tomorrow if this keeps happening." },
        { status: 429 }
      );
    }
    return NextResponse.json(
      { error: "Something went wrong during analysis. Please try again." },
      { status: 500 }
    );
  }
}
