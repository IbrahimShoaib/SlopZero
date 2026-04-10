"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Zap,
  Trash2,
  Copy,
  Check,
  Info,
  ChevronRight,
  ShieldAlert,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

export interface SlopAnalysis {
  score: number;
  verdict: "Human" | "Likely Human" | "Uncertain" | "Likely AI" | "AI Slop";
  reasoning: string;
  detectedPatterns: string[];
}

const EXAMPLES = [
  {
    label: "Classic AI Slop",
    text: "In the ever-evolving landscape of modern technology, it's not just about the hardware -- it's about the human connection. Not speed. Not power. Just impact. Furthermore, unlocking the potential of AI is a testament to our collective ingenuity. Delve into the tapestry of digital transformation today.",
  },
  {
    label: "Human Writing",
    text: "I was walking down the street yesterday and saw a cat stuck in a tree. I didn't have a ladder, so I just stood there feeling useless until a neighbor came by with a long stick. We didn't actually save the cat, it just jumped down on its own. Typical.",
  },
];

const SLOP_PATTERNS = [
  {
    pattern: "It's not X -- it's Y",
    description:
      "Example: 'This isn't just technical -- it's a mindset change.'",
  },
  {
    pattern: "Not X. Not Y. Just Z.",
    description:
      "Example: 'Not ambition. Not ego. Just a person who never learned to say enough.'",
  },
  {
    pattern: "AI inflates the stakes of every argument.",
    description:
      "Example: 'This will fundamentally reshape how we think about everything.' or  'You are not running a race. You are setting the pace for everyone behind you.'",
  },
  {
    pattern:
      "Self-posed rhetorical questions answered immediately in the next sentence or clause.",
    description:
      "Examples: 'The result? Devastating.' or 'The worst part? Nobody saw it coming.'",
  },
  {
    pattern: "It's worth noting that...",
    description:
      "Filler transitions that signal nothing. AI tries introduce new points without actually connecting them to the previous argument. Also includes: 'It bears mentioning', 'Importantly', 'Notably'.",
  },
  {
    pattern: "Invented compound labels",
    description:
      "AI appends abstract problem-nouns (paradox, trap, creep, divide, vacuum, inversion) to domain words - 'supervision paradox', 'acceleration trap', 'workload creep' - and uses them as if they're established, rigorously defined terms. Multiple such labels in the same piece is a strong signal of AI slop.",
  },
  {
    pattern: "Think of it as...",
    description:
      "AI constantly reaches for metaphors and analogies to simplify concepts, but it often produces analogies that are less clear than the original concept. Examples: 'Think of it like a highway system for data', 'Its like asking someone to buy a car they are only allowed to sit in while its parked.'",
  },
];

export default function Home() {
  const [text, setText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<SlopAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showPatterns, setShowPatterns] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, patterns: SLOP_PATTERNS }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(
          errData.error || "Something went wrong during analysis.",
        );
      }

      const analysis: SlopAnalysis = await response.json();
      setResult(analysis);

      // Scroll to results
      setTimeout(() => {
        window.scrollTo({ top: 800, behavior: "smooth" });
      }, 100);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong during analysis.");
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearText = () => {
    setText("");
    setResult(null);
    setError(null);
  };

  const getVerdictColor = (verdict: string) => {
    switch (verdict) {
      case "Human":
        return "text-emerald-500 bg-emerald-50 border-emerald-100";
      case "Likely Human":
        return "text-green-500 bg-green-50 border-green-100";
      case "Uncertain":
        return "text-amber-500 bg-amber-50 border-amber-100";
      case "Likely AI":
        return "text-orange-500 bg-orange-50 border-orange-100";
      case "AI Slop":
        return "text-rose-500 bg-rose-50 border-rose-100";
      default:
        return "text-gray-500 bg-gray-50 border-gray-100";
    }
  };

  const getScoreColor = (score: number) => {
    if (score < 20) return "bg-emerald-500";
    if (score < 40) return "bg-green-500";
    if (score < 60) return "bg-amber-500";
    if (score < 80) return "bg-orange-500";
    return "bg-rose-500";
  };

  return (
    <div
      className="min-h-screen bg-[#FAFAFA] text-[#1A1A1A] font-sans selection:bg-black selection:text-white"
      ref={mainRef}
    >
      {/* Header */}
      <header className="max-w-4xl mx-auto pt-12 px-6 flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2"
        >
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight cursor-default">
            SlopZero
          </h1>
        </motion.div>

        <nav className="flex items-center gap-6">
          <button
            onClick={() => setShowPatterns(true)}
            className="text-sm font-medium opacity-50 hover:opacity-100 transition-opacity"
          >
            Patterns
          </button>
        </nav>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold tracking-tight mb-4"
          >
            Detect the <span className="italic font-serif">unnatural</span>.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-gray-500 max-w-xl leading-relaxed"
          >
            Paste your text below to identify common LLM writing patterns,
            robotic structures, and overused AI vocabulary.
          </motion.p>
        </div>

        {/* Input Area */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="relative group"
        >
          <div className="absolute -inset-0.5 bg-gradient-to-r from-gray-200 to-gray-100 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste text here (min 10 characters)..."
              className="w-full h-64 p-6 text-lg resize-none focus:outline-none placeholder:text-gray-300"
            />

            <div className="flex items-center justify-between p-4 border-t border-gray-100 bg-gray-50/50">
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  disabled={!text}
                  className="p-2 hover:bg-white rounded-lg transition-colors disabled:opacity-30"
                  title="Copy text"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4 text-gray-500" />
                  )}
                </button>
                <button
                  onClick={clearText}
                  disabled={!text}
                  className="p-2 hover:bg-white rounded-lg transition-colors disabled:opacity-30"
                  title="Clear text"
                >
                  <Trash2 className="w-4 h-4 text-gray-500" />
                </button>
                <div className="h-4 w-[1px] bg-gray-200 mx-1" />
                <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                  {text.length} chars
                </span>
              </div>

              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || text.trim().length < 10}
                className={cn(
                  "flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold transition-all duration-300",
                  "bg-black text-white hover:bg-gray-800 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed",
                  isAnalyzing && "animate-pulse",
                )}
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Scan Text
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Examples */}
        <div className="mt-6 flex flex-wrap gap-3">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest py-2">
            Try an example:
          </span>
          {EXAMPLES.map((ex, i) => (
            <button
              key={i}
              onClick={() => {
                setText(ex.text);
                setResult(null);
              }}
              className="text-xs font-medium px-3 py-1.5 bg-white border border-gray-200 rounded-full hover:border-black transition-colors"
            >
              {ex.label}
            </button>
          ))}
        </div>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-8 p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-center gap-3 text-rose-600"
            >
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </motion.div>
          )}

          {result && !isAnalyzing && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="mt-12 space-y-8"
            >
              {/* Verdict Header */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <div
                    className={cn(
                      "inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest border mb-4",
                      getVerdictColor(result.verdict),
                    )}
                  >
                    {result.verdict === "Human" ||
                    result.verdict === "Likely Human" ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : result.verdict === "Uncertain" ? (
                      <HelpCircle className="w-3 h-3" />
                    ) : (
                      <ShieldAlert className="w-3 h-3" />
                    )}
                    {result.verdict}
                  </div>
                  <h3 className="text-3xl font-bold tracking-tight">
                    Analysis Complete
                  </h3>
                </div>

                <div className="flex flex-col items-end">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                    Slop Score
                  </span>
                  <div className="flex items-center gap-4">
                    <div className="w-48 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${result.score}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className={cn("h-full", getScoreColor(result.score))}
                      />
                    </div>
                    <span className="text-2xl font-mono font-bold">
                      {result.score}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Reasoning */}
                <div className="md:col-span-2 space-y-4">
                  <div className="flex items-center gap-2 text-gray-400">
                    <Info className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-widest">
                      Detailed Reasoning
                    </span>
                  </div>
                  <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm text-gray-600 leading-relaxed">
                    <div className="prose prose-sm max-w-none">
                      <ReactMarkdown>{result.reasoning}</ReactMarkdown>
                    </div>
                  </div>
                </div>

                {/* Detected Patterns */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-gray-400">
                    <Zap className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-widest">
                      Detected Patterns
                    </span>
                  </div>
                  <div className="space-y-2">
                    {result.detectedPatterns.length > 0 ? (
                      result.detectedPatterns.map((pattern, i) => (
                        <motion.div
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 * i }}
                          key={i}
                          className="flex items-center gap-2 p-3 bg-white border border-gray-100 rounded-xl text-sm font-medium text-gray-700 shadow-sm"
                        >
                          <ChevronRight className="w-3 h-3 text-gray-300" />
                          {pattern}
                        </motion.div>
                      ))
                    ) : (
                      <div className="p-4 bg-gray-50 border border-dashed border-gray-200 rounded-xl text-xs text-gray-400 text-center italic">
                        No specific patterns flagged.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Patterns Modal */}
      <AnimatePresence>
        {showPatterns && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPatterns(false)}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-bold tracking-tight">
                    Common Patterns
                  </h3>
                  <button
                    onClick={() => setShowPatterns(false)}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                  {SLOP_PATTERNS.map((p, i) => (
                    <div key={i} className="space-y-1">
                      <div className="text-sm font-mono font-bold text-black bg-gray-50 px-2 py-1 rounded inline-block">
                        &quot;{p.pattern}&quot;
                      </div>
                      <p className="text-sm text-gray-500 leading-relaxed">
                        {p.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end">
                <button
                  onClick={() => setShowPatterns(false)}
                  className="px-6 py-2 bg-black text-white rounded-xl font-semibold text-sm hover:bg-gray-800 transition-colors"
                >
                  Got it
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-6 py-24 border-t border-gray-100 mt-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-4 h-4" />
              <span className="font-bold tracking-tight">SlopZero</span>
            </div>
            <p className="text-sm text-gray-400 max-w-xs leading-relaxed">
              An experimental tool to help writers identify and remove robotic
              language from their work. Built with Gemini 3.
            </p>
          </div>
          <div className="flex justify-start md:justify-end">
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Connect
              </h4>
              <ul className="text-sm space-y-2 font-medium flex gap-4 md:block md:gap-0">
                <li>
                  <a
                    href="https://github.com/IbrahimShoaib"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-gray-500 transition-colors"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/in/ibrahim-shoaib-a5367122b"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-gray-500 transition-colors"
                  >
                    LinkedIn
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-24 pt-8 border-t border-gray-50 flex justify-between items-center text-[10px] font-bold uppercase tracking-[0.2em] text-gray-300">
          <span>&copy; 2026 SlopZero</span>
          <span>Minimalist AI Detection</span>
        </div>
      </footer>
    </div>
  );
}
