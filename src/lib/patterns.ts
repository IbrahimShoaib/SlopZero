export const SLOP_PATTERNS = [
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
