import { describe, expect, it } from "vitest";
import { scoreMatches } from "./score";

const words = (count: number) => Array(count).fill("word").join(" ");
const found = (...patterns: string[]) =>
  patterns.map((pattern) => ({ pattern, quote: "word", reason: "", rewrite: "" }));

const STRONG = "Not X. Not Y. Just Z.";
const WEAK = "Overused AI words and phrases";

describe("scoreMatches", () => {
  it("scores text with no matches as clean", () => {
    expect(scoreMatches(words(200), [])).toEqual({ score: 0, verdict: "Clean" });
  });

  it("does not call one overused word slop, even in a short text", () => {
    expect(scoreMatches(words(40), found(WEAK)).verdict).toBe("Clean");
  });

  it("counts a strong pattern for more than a weak one", () => {
    // 3 points in 200 words is 1.5 per 100 words; each of those is worth 15.
    expect(scoreMatches(words(200), found(STRONG))).toEqual({ score: 23, verdict: "Some slop" });
    expect(scoreMatches(words(200), found(WEAK))).toEqual({ score: 8, verdict: "Clean" });
  });

  it("scores the same matches lower in a longer text", () => {
    const matches = found(STRONG, STRONG, STRONG);
    expect(scoreMatches(words(200), matches).verdict).toBe("Heavy slop");
    expect(scoreMatches(words(400), matches).verdict).toBe("Some slop");
    expect(scoreMatches(words(2000), matches).verdict).toBe("Clean");
  });

  it("never goes above 100", () => {
    expect(scoreMatches(words(50), found(...Array(20).fill(STRONG))).score).toBe(100);
  });

  it("does not score text under 40 words", () => {
    expect(scoreMatches(words(39), found(STRONG))).toEqual({
      score: null,
      verdict: "Too short to score",
    });
  });
});
