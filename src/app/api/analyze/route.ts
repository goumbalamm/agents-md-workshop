import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { NextResponse } from "next/server";
import type { Analysis } from "@/lib/analysis-types";

export const runtime = "nodejs";
export const maxDuration = 300;

const PROMPT_TEMPLATE = `You are reviewing an AGENTS.md file for a coding workshop. Generate a JSON analysis that will drive an interactive walkthrough.

# Workshop principles the walkthrough teaches

The walkthrough is anchored to these slides — use them as the "principleRef" in each problem:

- Slide 3 — What AGENTS.md is: A README for agents, not humans. Imperative, terse, rule-based. AGENTS.md is for things the agent itself decides; CI/branch-protection/hook rules belong in their respective configs.
- Slide 4 — The instruction budget: 100–150 line sweet spot. Under 50 likely missing something. 150–200 acceptable. 200+ actively hurting. Every line competes for the same budget.
- Slide 5 — Progressive disclosure: One concise root file + scoped reference docs loaded on demand.
- Slide 6 — Procedural workflows: Numbered steps for recurring multi-step tasks (one of the strongest patterns).
- Slide 7 — Decision tables: Force the choice up front for two/three reasonable options.
- Slide 8 — Short examples from real code: 3–10 line snippets from production, only a few.
- Slide 9 — Pair every "don't" with a "do": Bare don'ts trigger overexploration; pair with a "do" so the agent can move on.
- Slide 10 — Domain-specific rules: Narrow, enforceable, agent-actionable. 30+ stacked rules trigger overexploration.
- Slide 11 — What to leave out: personality fluff, anything tools enforce, trivially inferable info (language/framework/package manager), generic best practices, long architecture overviews, walls of warnings, aspirational rules, secrets.
- Slide 12 — The overexploration trap: long architecture overviews + excessive unpaired warnings cause it.
- Slide 16 — Anti-patterns: kitchen sink, personality file, linter-in-markdown, aspirational file, architecture-overview trap, wall of warnings, mega-file-for-monorepo, auto-generated and never read, documenting old patterns for new work.

# Your job

Identify 8–15 distinct problems in the user's file. For each, produce:

- An MCQ with 3 or 4 options. Exactly one option marked correct: true. Every option needs an "explanation" that says why it's right or wrong.
- A short "whyThisWorks" reveal.
- A "principleRef" naming the slide it teaches (e.g. "Slide 9 · Pair every \\"don't\\" with a \\"do\\"").
- An "edit" describing how to fix the section, used to mutate the file pane live:
  - delete: removes the section.
  - replace: replaces section body (and optionally heading via newHeading).
  - trim: like replace, but flagged as a trim (visually different).
  - add-after: inserts a new section after target.
  - noop: no file change (use sparingly, e.g. for teaching-only questions).

# Section IDs

The file pane parses the file into sections using "## " headings. Section IDs are derived by lowercasing the heading and replacing non-alphanumeric runs with single dashes. Pre-heading prose has id "preamble". Use the resulting id as "targetSectionId" and as "target" inside edits. If the file has no real anti-patterns at all in a section, do not invent one.

# Output

Return ONLY a single JSON object with this exact shape — no prose, no markdown fences:

{
  "meta": {
    "lineCount": <number>,
    "sectionCount": <number>,
    "overallVerdict": "<one short sentence>",
    "scoreEstimate": <0-100>
  },
  "problems": [
    {
      "id": <1-based int>,
      "title": "<short problem title>",
      "targetSectionId": "<section id or null>",
      "question": "<the MCQ stem>",
      "options": [
        { "text": "<option>", "correct": true | false, "explanation": "<why right/wrong>" }
      ],
      "whyThisWorks": "<one sentence>",
      "principleRef": "Slide N · <title>",
      "edit": { "kind": "delete"|"replace"|"trim"|"add-after"|"noop", "target": "<section-id>", "body": "<markdown>", "heading": "<for add-after>", "newHeading": "<for replace/trim>" }
    }
  ]
}

Exactly one option per problem must have correct: true. Keep questions and explanations under ~200 chars each. Order problems roughly top-to-bottom by where they appear in the file.

# User's AGENTS.md

<<<AGENTS_MD_START>>>
__MARKDOWN__
<<<AGENTS_MD_END>>>
`;

function extractJson(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < 0 || end < start) {
    throw new Error("No JSON object found in model output");
  }
  return text.slice(start, end + 1);
}

type CompletedProblem = {
  idx: number;
  title: string;
  targetSectionId: string | null;
  editKind: string;
  principleRef: string;
};

// Scan the running buffer for problems whose `edit.kind` field has landed,
// meaning the problem object is essentially complete. Returns all such matches
// in order; caller is responsible for deduplication via lastEmittedIdx.
function findCompletedProblems(buf: string): CompletedProblem[] {
  const out: CompletedProblem[] = [];
  const idRe = /"id"\s*:\s*(\d+)/g;
  const starts: { idx: number; start: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = idRe.exec(buf)) !== null) {
    starts.push({ idx: parseInt(m[1], 10), start: m.index });
  }
  for (let i = 0; i < starts.length; i++) {
    const { idx, start } = starts[i];
    const end = i + 1 < starts.length ? starts[i + 1].start : buf.length;
    const slice = buf.slice(start, end);
    const editMatch = slice.match(/"edit"\s*:\s*\{\s*"kind"\s*:\s*"([^"]+)"/);
    if (!editMatch) continue;
    const titleMatch = slice.match(/"title"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    const sectionMatch = slice.match(/"targetSectionId"\s*:\s*(?:"([^"]*)"|null)/);
    const principleMatch = slice.match(/"principleRef"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    out.push({
      idx,
      title: titleMatch?.[1] ?? "",
      targetSectionId: sectionMatch?.[1] ?? null,
      editKind: editMatch[1],
      principleRef: principleMatch?.[1] ?? "",
    });
  }
  return out;
}

type SystemInitEvent = {
  type: "system";
  subtype: string;
  model?: string;
  session_id?: string;
  cwd?: string;
  tools?: string[];
};
type StreamDeltaEvent = {
  type: "stream_event";
  event?: { type?: string; delta?: { type?: string; text?: string } };
};
type ResultEvent = {
  type: "result";
  subtype?: string;
  is_error?: boolean;
  result?: string;
  error?: string;
  duration_ms?: number;
  total_cost_usd?: number;
  num_turns?: number;
  usage?: { input_tokens?: number; output_tokens?: number; cache_read_input_tokens?: number };
};
type AssistantEvent = { type: "assistant" };
type UserEvent = { type: "user" };
type AnyEvent = SystemInitEvent | StreamDeltaEvent | ResultEvent | AssistantEvent | UserEvent;

function parseLine(line: string): AnyEvent | null {
  try {
    return JSON.parse(line) as AnyEvent;
  } catch {
    return null;
  }
}

function sseFrame(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

export async function POST(req: Request) {
  let markdown: string;
  try {
    const body = await req.json();
    markdown = String(body?.markdown ?? "");
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!markdown.trim()) {
    return NextResponse.json({ error: "markdown is required" }, { status: 400 });
  }

  const prompt = PROMPT_TEMPLATE.replace("__MARKDOWN__", markdown);
  const cmd = process.env.CLAUDE_BIN || "claude";
  const startedAt = Date.now();

  const userLineCount = markdown.split("\n").length;
  const userSectionCount = (markdown.match(/^##\s/gm) || []).length;

  const encoder = new TextEncoder();
  let proc: ChildProcessWithoutNullStreams | null = null;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const sendLog = (
        level: "info" | "ok" | "warn" | "error" | "muted",
        stage: string,
        message: string,
        meta?: Record<string, string | number | null>
      ) => {
        controller.enqueue(
          encoder.encode(
            sseFrame("log", {
              ts: Date.now(),
              level,
              stage,
              message,
              ...(meta ? { meta } : {}),
            })
          )
        );
      };
      const sendProgress = (
        stage: "starting" | "thinking" | "generating" | "validating" | "done",
        problemsSeen: number,
        charsOut: number
      ) => {
        controller.enqueue(encoder.encode(sseFrame("progress", { stage, problemsSeen, charsOut })));
      };

      sendLog("info", "input", "Received AGENTS.md", {
        lines: userLineCount,
        sections: userSectionCount,
        bytes: markdown.length,
      });
      sendProgress("starting", 0, 0);

      proc = spawn(
        cmd,
        ["-p", "--output-format", "stream-json", "--include-partial-messages", "--verbose"],
        { stdio: ["pipe", "pipe", "pipe"], env: process.env }
      );

      let assembledText = "";
      let lastReportedProblemCount = -1;
      let lastEmittedProblemIdx = 0;
      let sawFirstDelta = false;
      let stdoutBuf = "";
      let stderrBuf = "";
      let finalText: string | null = null;
      let finalError: string | null = null;
      let finalEnvelope: ResultEvent | null = null;

      proc.stdout.on("data", (chunk: Buffer) => {
        stdoutBuf += chunk.toString();
        let nl: number;
        while ((nl = stdoutBuf.indexOf("\n")) >= 0) {
          const line = stdoutBuf.slice(0, nl).trim();
          stdoutBuf = stdoutBuf.slice(nl + 1);
          if (!line) continue;

          const evt = parseLine(line);
          if (!evt) continue;

          if (evt.type === "system" && evt.subtype === "init") {
            sendLog("info", "spawn", "Claude session started", {
              model: evt.model ?? null,
              session: evt.session_id ? evt.session_id.slice(0, 8) : null,
              tools: Array.isArray(evt.tools) ? evt.tools.length : null,
            });
            continue;
          }

          if (evt.type === "stream_event") {
            const d = evt.event?.delta;
            if (d?.type !== "text_delta" || typeof d.text !== "string") continue;
            if (!sawFirstDelta) {
              sawFirstDelta = true;
              sendLog("info", "stream", "Receiving first tokens from model");
            }
            assembledText += d.text;

            const completed = findCompletedProblems(assembledText);
            for (const p of completed) {
              if (p.idx <= lastEmittedProblemIdx) continue;
              lastEmittedProblemIdx = p.idx;
              // Intentionally redacted: log only that a problem was drafted, not
              // its title, section, edit kind, or principle — those would spoil
              // the MCQs the user is about to answer.
              sendLog("ok", "draft", `Problem ${p.idx} drafted`, {
                idx: p.idx,
              });
            }

            if (completed.length !== lastReportedProblemCount) {
              lastReportedProblemCount = completed.length;
              sendProgress(
                completed.length > 0 ? "generating" : "thinking",
                completed.length,
                assembledText.length
              );
            }
            continue;
          }

          if (evt.type === "result") {
            finalEnvelope = evt;
            if (evt.is_error) finalError = evt.error || "Claude reported an error";
            else finalText = evt.result ?? "";
          }
        }
      });

      proc.stderr.on("data", (chunk: Buffer) => {
        stderrBuf += chunk.toString();
      });

      proc.on("error", (err) => {
        sendLog("error", "spawn", err.message);
        controller.enqueue(encoder.encode(sseFrame("error", { error: err.message })));
        controller.close();
      });

      proc.on("close", (code) => {
        if (finalError) {
          sendLog("error", "result", finalError);
          controller.enqueue(encoder.encode(sseFrame("error", { error: finalError })));
          controller.close();
          return;
        }
        if (code !== 0 && finalText === null) {
          const msg = `claude exited with code ${code}: ${stderrBuf.trim().slice(0, 500) || "no stderr"}`;
          sendLog("error", "exit", msg);
          controller.enqueue(encoder.encode(sseFrame("error", { error: msg })));
          controller.close();
          return;
        }

        sendProgress("validating", lastEmittedProblemIdx, assembledText.length);
        sendLog("info", "validate", "Parsing model output");

        const text = finalText ?? assembledText;
        try {
          const json = extractJson(text);
          const analysis = JSON.parse(json) as Analysis;
          if (!Array.isArray(analysis.problems)) {
            throw new Error("Analysis is missing 'problems' array");
          }

          const elapsed = Date.now() - startedAt;
          sendLog("ok", "done", "Analysis complete", {
            problems: analysis.problems.length,
            durationMs: finalEnvelope?.duration_ms ?? elapsed,
            costUsd: finalEnvelope?.total_cost_usd ?? null,
            inputTokens: finalEnvelope?.usage?.input_tokens ?? null,
            outputTokens: finalEnvelope?.usage?.output_tokens ?? null,
            turns: finalEnvelope?.num_turns ?? null,
          });
          sendProgress("done", analysis.problems.length, assembledText.length);
          controller.enqueue(encoder.encode(sseFrame("result", analysis)));
          controller.enqueue(encoder.encode(sseFrame("end", {})));
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          sendLog("error", "parse", message);
          controller.enqueue(encoder.encode(sseFrame("error", { error: `Failed to parse model output: ${message}` })));
        }
        controller.close();
      });

      proc.stdin.write(prompt);
      proc.stdin.end();
    },
    cancel() {
      if (proc && !proc.killed) proc.kill("SIGTERM");
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
