// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Home from "./page";

const fetchMock = vi.fn();
const OUT_OF_DATE = /text has changed since this scan/i;

const scanMatches = [
  {
    pattern: "Overused AI words and phrases",
    quote: "a testament to",
    reason: "It says nothing specific.",
    rewrite: "shows",
  },
  {
    pattern: "It's worth noting that...",
    quote: "Notably,",
    reason: "Filler.",
    rewrite: "",
  },
];

const scanResult = (reasoning: string, overrides = {}) =>
  Response.json({
    score: 72,
    verdict: "Heavy slop",
    reasoning,
    matches: scanMatches,
    ...overrides,
  });

const type = (value: string) =>
  fireEvent.change(screen.getByRole("textbox"), { target: { value } });
const scan = () =>
  fireEvent.click(screen.getByRole("button", { name: /scan text/i }));

const highlight = (name: string) => screen.getByRole("button", { name });

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn(); // missing from jsdom
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("scrollTo", vi.fn());
});

afterEach(() => {
  cleanup();
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("scan results", () => {
  it("show each quote with its reason and what to do about it", async () => {
    fetchMock.mockResolvedValueOnce(scanResult("First scan."));
    render(<Home />);
    type("Notably, this is a testament to our work.");
    scan();

    await screen.findByText(/a testament to/, { selector: "q" });
    expect(screen.getByText("It says nothing specific.")).toBeTruthy();
    expect(screen.getByText("Try: shows")).toBeTruthy();
    expect(screen.getByText("Try: delete it")).toBeTruthy();
  });

  it("mark weak phrases in the text, and clicking one shows only its advice", async () => {
    fetchMock.mockResolvedValueOnce(scanResult("First scan."));
    render(<Home />);
    type("Notably, this is a testament to our work.");
    scan();
    await screen.findByText("First scan.");
    expect(highlight("a testament to")).toBeTruthy();

    fireEvent.click(highlight("Notably,"));
    expect(screen.getByText("Filler.")).toBeTruthy();
    expect(screen.queryByText("It says nothing specific.")).toBeNull();

    fireEvent.keyDown(highlight("a testament to"), { key: "Enter" });
    expect(screen.getByText("It says nothing specific.")).toBeTruthy();
    expect(screen.queryByText("Filler.")).toBeNull();

    fireEvent.click(highlight("a testament to"));
    expect(screen.getByText("It says nothing specific.")).toBeTruthy();
    expect(screen.getByText("Filler.")).toBeTruthy();
  });

  it("mark overlapping phrases as one, and show the advice for both", async () => {
    const [match] = scanMatches;
    fetchMock.mockResolvedValueOnce(
      scanResult("First scan.", {
        matches: [
          { ...match, quote: "testament to our work", reason: "Second reason." },
          { ...match, quote: "is a testament to", reason: "First reason." },
        ],
      }),
    );
    render(<Home />);
    type("Notably, this is a testament to our work.");
    scan();
    await screen.findByText("First scan.");

    fireEvent.click(highlight("is a testament to our work"));
    expect(screen.getByText("First reason.")).toBeTruthy();
    expect(screen.getByText("Second reason.")).toBeTruthy();
  });

  it("mark each use of a phrase that is reported twice", async () => {
    const [, match] = scanMatches;
    fetchMock.mockResolvedValueOnce(
      scanResult("First scan.", { matches: [match, match] }),
    );
    render(<Home />);
    type("Notably, this works. Notably, so does that.");
    scan();
    await screen.findByText("First scan.");

    const marks = screen.getAllByRole("button", { name: "Notably," });
    expect(marks).toHaveLength(2);
    expect(marks[0].parentElement?.textContent).toBe(
      "Notably, this works. Notably, so does that.",
    );
  });

  it("show the score and its label", async () => {
    fetchMock.mockResolvedValueOnce(scanResult("First scan."));
    render(<Home />);
    type("The first draft of my text.");
    scan();

    await screen.findByText("Heavy slop");
    expect(screen.getByText("72/100")).toBeTruthy();
    const bar = screen.getByTestId("score-bar");
    await waitFor(() => expect(bar.style.width).toBe("72%"), { timeout: 2000 });
  });

  it("ask for more text instead of showing a score when the text is too short", async () => {
    fetchMock.mockResolvedValueOnce(
      scanResult("First scan.", { score: null, verdict: "Too short to score" }),
    );
    render(<Home />);
    type("The first draft of my text.");
    scan();

    await screen.findByText("Too short to score");
    expect(screen.getByText(/at least 40 words/i)).toBeTruthy();
    expect(screen.queryByText(/\/100/)).toBeNull();
  });

  it("are marked out of date when the text changes, until the next scan", async () => {
    fetchMock.mockResolvedValueOnce(scanResult("First scan."));
    render(<Home />);
    type("The first draft of my text.");
    scan();
    await screen.findByText("First scan.");
    expect(screen.queryByText(OUT_OF_DATE)).toBeNull();

    type("The second draft of my text.");
    expect(screen.getByText(OUT_OF_DATE)).toBeTruthy();
    expect(screen.getByText("First scan.")).toBeTruthy();

    fetchMock.mockResolvedValueOnce(scanResult("Second scan."));
    scan();
    await screen.findByText("Second scan.");
    expect(screen.queryByText(OUT_OF_DATE)).toBeNull();
  });

  it("stay marked out of date when the next scan fails", async () => {
    fetchMock.mockResolvedValueOnce(scanResult("First scan."));
    render(<Home />);
    type("The first draft of my text.");
    scan();
    await screen.findByText("First scan.");

    type("The second draft of my text.");
    fetchMock.mockResolvedValueOnce(
      Response.json({ error: "Quota used up." }, { status: 429 }),
    );
    scan();

    await screen.findByText("Quota used up.");
    expect(await screen.findByText(OUT_OF_DATE)).toBeTruthy();
  });
});
