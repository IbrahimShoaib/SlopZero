import type { SlopMatch } from "@/lib/analysis";

interface Part {
  text: string;
  /** Empty for the plain text between marked phrases. */
  matches: SlopMatch[];
}

/**
 * Splits text into plain parts and marked phrases, in reading order.
 * Phrases that overlap become one part with all their matches.
 */
export function markMatches(text: string, matches: SlopMatch[]): Part[] {
  const searchFrom = new Map<string, number>();
  const found = matches
    .flatMap((match) => {
      // A quote reported again means its next use in the text, if there is one.
      let start = text.indexOf(match.quote, searchFrom.get(match.quote));
      if (start === -1) start = text.indexOf(match.quote);
      if (start === -1) return [];
      const end = start + match.quote.length;
      searchFrom.set(match.quote, end);
      return [{ start, end, matches: [match] }];
    })
    .sort((a, b) => a.start - b.start);

  const spans: typeof found = [];
  for (const span of found) {
    const last = spans.at(-1);
    if (last && span.start < last.end) {
      last.end = Math.max(last.end, span.end);
      last.matches.push(...span.matches);
    } else {
      spans.push(span);
    }
  }

  const parts: Part[] = [];
  let at = 0;
  for (const span of spans) {
    parts.push(
      { text: text.slice(at, span.start), matches: [] },
      { text: text.slice(span.start, span.end), matches: span.matches },
    );
    at = span.end;
  }
  parts.push({ text: text.slice(at), matches: [] });
  return parts.filter((part) => part.text);
}
