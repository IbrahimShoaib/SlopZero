import type { SlopMatch, Verdict } from "@/lib/analysis";
import { SLOP_PATTERNS } from "@/lib/patterns";

export const MIN_WORDS = 40;
/** Shorter texts count as this long, so one weak word can't dominate them. */
const MIN_COUNTED_WORDS = 100;
/** Score for each point of pattern weight per 100 words. */
const SCORE_PER_POINT = 15;

const weights = new Map(SLOP_PATTERNS.map((p) => [p.pattern, p.weight]));

export function scoreMatches(
  text: string,
  matches: SlopMatch[],
): { score: number | null; verdict: Verdict } {
  const words = text.split(/\s+/).filter(Boolean).length;
  if (words < MIN_WORDS) return { score: null, verdict: "Too short to score" };

  const points = matches.reduce((sum, match) => sum + (weights.get(match.pattern) ?? 1), 0);
  const per100Words = (points / Math.max(words, MIN_COUNTED_WORDS)) * 100;
  const score = Math.min(100, Math.round(per100Words * SCORE_PER_POINT));

  const verdict = score < 20 ? "Clean" : score < 60 ? "Some slop" : "Heavy slop";
  return { score, verdict };
}
