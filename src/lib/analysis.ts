export const MIN_TEXT_LENGTH = 10;
export const MAX_TEXT_LENGTH = 20_000;

export type Verdict = "Clean" | "Some slop" | "Heavy slop" | "Too short to score";

export interface SlopMatch {
  pattern: string;
  /** Copied from the analyzed text exactly as the writer typed it. */
  quote: string;
  reason: string;
  /** Empty when the quote is best deleted. */
  rewrite: string;
}

/** What Gemini reports. The score is worked out from it in score.ts. */
export interface Findings {
  reasoning: string;
  matches: SlopMatch[];
}

export interface SlopAnalysis extends Findings {
  /** 0 to 100, or null when the text is too short. */
  score: number | null;
  verdict: Verdict;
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
 * Returns null when the model's reply is incomplete or malformed.
 * Drops matches whose quote is not really in the text.
 */
export function parseFindings(reply: string | undefined, text: string): Findings | null {
  let data;
  try {
    data = JSON.parse(reply ?? "");
  } catch {
    return null;
  }

  const valid =
    typeof data?.reasoning === "string" &&
    Array.isArray(data.matches) &&
    data.matches.every(isMatch);
  if (!valid) return null;

  const { reasoning, matches }: Findings = data;
  return {
    reasoning,
    matches: matches.flatMap((match) => {
      const quote = findQuote(text, match.quote);
      return quote ? [{ ...match, quote }] : [];
    }),
  };
}
