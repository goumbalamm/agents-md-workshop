# AGENTS.md Workshop

Interactive slide deck for a workshop on writing high-signal `AGENTS.md` files for coding agents.

20 slides cover the patterns and anti-patterns; slides 18 and 19 are the interactive part:

- **Slide 18** — Upload your own `AGENTS.md`. The server spawns Claude Code in the background to analyze it against the workshop's principles and stream a structured JSON analysis back.
- **Slide 19** — A personalized walkthrough built from that analysis: per-problem MCQs, a live-mutating file pane that applies each fix as it lands, and a before/after diff at the end.

## Requirements

- Node 20+
- The `claude` CLI installed and authenticated (`/Users/goumbala/.local/bin/claude` or anywhere on `$PATH`). Set `CLAUDE_BIN` if it lives elsewhere.

## Run

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

Keyboard: `← →` to navigate, `⌘±` to zoom, `F` for fullscreen.

## Architecture

- `src/app/page.tsx` — slide router, keyboard / zoom / fullscreen handling, SSE consumer.
- `src/slides.tsx` — slides 1–17 and the closing slide (pure presentation, content lifted from the workshop doc).
- `src/components/upload-slide.tsx` — slide 18; drop-zone + textarea + live deploy-style log console while analysis runs.
- `src/components/walkthrough.tsx` — slide 19; file-pane / question-pane / closing summary, all data-driven from the analysis JSON.
- `src/components/log-console.tsx` — dark monospace log feed for the analyze step. Per-problem lines are intentionally redacted ("Problem N drafted") so the console doesn't spoil the MCQs.
- `src/app/api/analyze/route.ts` — POST endpoint that spawns `claude -p --output-format stream-json --include-partial-messages --verbose`, parses text deltas as they arrive, and emits SSE events:
  - `log` — milestone events (input received, session started, problem drafted, validate, done).
  - `progress` — `{stage, problemsSeen, charsOut}` for the progress bar.
  - `result` — the final `Analysis` payload.
  - `error` / `end` — terminal frames.
- `src/lib/analysis-types.ts` — shared TypeScript types for `Analysis`, `Problem`, `Edit`, `LogEntry`, `AnalysisStatus`.

## Analysis JSON shape

The model is constrained by the prompt in `route.ts` to return:

```jsonc
{
  "meta": { "lineCount", "sectionCount", "overallVerdict", "scoreEstimate" },
  "problems": [
    {
      "id", "title", "targetSectionId",
      "question",
      "options": [{ "text", "correct?": true, "explanation" }],
      "whyThisWorks",
      "principleRef": "Slide N · ...",
      "edit": { "kind": "delete|replace|trim|add-after|noop", "target", "body?", "heading?", "newHeading?" }
    }
  ]
}
```

The walkthrough applies `edit` live to the file pane as each problem is resolved.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · shadcn/ui.
