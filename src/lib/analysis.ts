export const MIN_TEXT_LENGTH = 10;
export const MAX_TEXT_LENGTH = 20_000;

export const VERDICTS = [
  "Human",
  "Likely Human",
  "Uncertain",
  "Likely AI",
  "AI Slop",
] as const;

export interface SlopMatch {
  pattern: string;
  /** Copied from the analyzed text exactly as the writer typed it. */
  quote: string;
  reason: string;
  /** Empty when the quote is best deleted. */
  rewrite: string;
}

export interface SlopAnalysis {
  score: number;
  verdict: (typeof VERDICTS)[number];
  reasoning: string;
  matches: SlopMatch[];
}

/** Finds a quote in the text, ignoring differences in spacing and curly quotes. */
function findQuote(text: string, quote: string): string | undefined {
  const words = quote.split(/\s+/).filter(Boolean);
  if (words.length === 0) return undefined;

  const pattern = words
    .map((word) =>
      word
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        .replace(/['‘’]/g, "['‘’]")
        .replace(/["“”]/g, '["“”]'),
    )
    .join("\\s+");
  return text.match(new RegExp(pattern))?.[0];
}

const isMatch = (match: Partial<Record<keyof SlopMatch, unknown>> | null) =>
  typeof match?.pattern === "string" &&
  typeof match.quote === "string" &&
  typeof match.reason === "string" &&
  typeof match.rewrite === "string";

/**
 * Returns null when the model's reply is not a complete, valid analysis.
 * Drops matches whose quote is not really in the text.
 */
export function parseAnalysis(reply: string | undefined, text: string): SlopAnalysis | null {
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
    Array.isArray(data.matches) &&
    data.matches.every(isMatch);
  if (!valid) return null;

  const matches = (data as SlopAnalysis).matches.flatMap((match) => {
    const quote = findQuote(text, match.quote);
    return quote ? [{ ...match, quote }] : [];
  });
  return { ...data, matches };
}
