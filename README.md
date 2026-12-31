# REmath

An interactive, visual math mastery web application designed to rebuild first-principles intuition across **all 27 NCERT Class 6–10 topics** — starting from `1 + 1` and signed numbers, all the way through BODMAS, fractions, algebra, quadratics, visual geometry, trigonometry, statistics, and probability.

**Live Demo:** https://remath-one.vercel.app/

---

## Key Features

- **27 Open Topics (Zero Locks):** Jump straight into any topic across Foundations, Number Theory, Algebra, Geometry, Trigonometry, Statistics, and Probability.
- **13 Live 60fps GSAP Interactive Widgets:** Tactile drag-and-drop sandboxes powered by GSAP (`Draggable`, `Flip`, `MorphSVG`, `DrawSVG`, `InertiaPlugin`) — including a BODMAS Priority Bracket Builder, Multiplication Area Grid, Number-Line Hopper, Fraction Bar Slicer, Balance-Scale Algebra, Visual Geometry Shearing Canvas, Animated Trigonometry Wall/Ladder Scene, and more.
- **Interactive Story Walkthroughs & Formula Sheets:** Step-by-step predict → interact → takeaway beats paired with a clean KaTeX formula sheet and "Go Deeper" conceptual notes.
- **Common Traps & Earned Shortcuts:** Misconception callouts with interactive visual counterexamples, plus mental math shortcuts that unlock after completing the derivation.
- **Recursive "Drop Down to 1 + 1" Diagnostic Engine:** Pinpoints the exact prerequisite gap using error-signature routing and recursive descent down to the First Green Floor, then climbs back up the repair stack.
- **Live Stopwatch & Compiled Attempts Analytics:** Tracks per-question and per-concept average solve times across Quick Checks and Practice drills in a dedicated **Attempts** view.
- **Procedural `mathjs` Question Engine + Open Bank Adapter:** Generates infinite randomized Core, Standard, and Challenge questions with 3-step graduated nudges and isomorphic fresh twins, plus JSON import support for MIT / CC-BY-4.0 word problems.
- **Local Persistence & Spaced Review:** Saves mastery progress, attempt history, font preference (Inter / Atkinson Hyperlegible), and spaced review schedules in `localStorage`.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4
- **Motion & Interactivity:** GSAP 3.13+
- **Math Rendering & Evaluation:** KaTeX, `mathjs`
- **Icons & Testing:** Lucide React, Vitest

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the local development server
npm run dev

# Run unit tests
npm test

# Type-check and build for production
npm run build
```

---

## Project Structure

```text
src/
├── components/
│   ├── blocks/          # Quick Check, Sandbox, ExplainFlow, Traps, Drills, Boss Checks
│   ├── ui/              # MathFormula (KaTeX), Highlight primitive, StatusBadge
│   ├── AttemptsView.tsx # Compiled attempt history & per-concept timing analytics
│   ├── DiagnosticFlow.tsx
│   ├── Header.tsx
│   ├── SkillTreeView.tsx
│   └── TopicPlayer.tsx
├── data/
│   ├── content/         # 27-topic walkthroughs, formulas, traps, shortcuts, boss checks
│   ├── openBankAdapter.ts
│   ├── skillGraph.ts    # Prerequisite DAG for all 27 NCERT topics
│   └── topicContent.ts
├── engine/
│   ├── diagnosticEngine.ts
│   ├── mathEngine.ts
│   ├── ncertGenerators.ts
│   └── progressStore.ts
├── styles/
│   └── tokens.css       # Semantic design tokens & Atkinson Hyperlegible numeric styles
├── types/
│   └── curriculum.ts
└── widgets/             # 13 decoupled GSAP widget plugins
```

---

## License

MIT
