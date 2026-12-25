export const MIN_TEXT_LENGTH = 10;
export const MAX_TEXT_LENGTH = 20_000;

export const VERDICTS = [
  "Human",
  "Likely Human",
  "Uncertain",
  "Likely AI",
  "AI Slop",
] as const;

export interface SlopAnalysis {
  score: number;
  verdict: (typeof VERDICTS)[number];
  reasoning: string;
  detectedPatterns: string[];
}

/** Returns null when the model's reply is not a complete, valid analysis. */
export function parseAnalysis(reply: string | undefined): SlopAnalysis | null {
  let data;
  try {
    data = JSON.parse(reply ?? "");
  } catch {
    return null;
  }

  const valid =
    typeof data?.score === "number" &&
    data.score >= 0 &&
    data.score <= 100 &&
    VERDICTS.includes(data.verdict) &&
    typeof data.reasoning === "string" &&
    Array.isArray(data.detectedPatterns) &&
    data.detectedPatterns.every((p: unknown) => typeof p === "string");

  return valid ? data : null;
}
