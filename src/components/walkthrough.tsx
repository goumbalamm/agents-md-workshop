"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { Analysis, Edit, Problem, Section } from "@/lib/analysis-types";

export function parseSections(md: string): Section[] {
  const lines = md.split("\n");
  const sections: Section[] = [];
  const preamble: string[] = [];
  let current: Section | null = null;
  let pastH1 = false;
  for (const line of lines) {
    if (!pastH1 && line.startsWith("# ")) {
      pastH1 = true;
      continue;
    }
    if (line.startsWith("## ")) {
      if (current) sections.push(current);
      else if (preamble.length) {
        sections.push({
          id: "preamble",
          heading: null,
          body: preamble.join("\n").replace(/^\n+|\n+$/g, ""),
        });
      }
      const rawHeading = line.replace(/^##\s*/, "");
      const id = rawHeading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      current = { id, heading: rawHeading, body: "" };
    } else {
      if (current) current.body += (current.body ? "\n" : "") + line;
      else preamble.push(line);
    }
  }
  if (current) sections.push(current);
  return sections.map((s) => ({ ...s, body: s.body.replace(/^\n+|\n+$/g, "") }));
}

function applyEditToSections(sections: Section[], edit: Edit): Section[] {
  if (!edit || edit.kind === "noop") return sections;
  const next = sections.slice();
  const target = (edit as { target?: string }).target;
  const idx = target ? next.findIndex((s) => s.id === target) : -1;
  if (edit.kind === "delete") {
    if (idx >= 0) next[idx] = { ...next[idx], state: "deleted" };
  } else if (edit.kind === "replace" || edit.kind === "trim") {
    if (idx >= 0)
      next[idx] = {
        ...next[idx],
        state: edit.kind === "trim" ? "trimmed" : "replaced",
        newBody: edit.body || "",
        newHeading: edit.newHeading,
      };
  } else if (edit.kind === "move-out") {
    if (idx >= 0) next[idx] = { ...next[idx], state: "moved", label: edit.label || "moved" };
  } else if (edit.kind === "add-after") {
    const newSection: Section = {
      id: `added-${Math.random().toString(36).slice(2, 7)}`,
      heading: edit.heading || "New section",
      body: edit.body || "",
      state: "added",
    };
    next.splice(idx + 1, 0, newSection);
  }
  return next;
}

function SectionBlock({
  section,
  isCurrent,
  sectionRef,
}: {
  section: Section;
  isCurrent: boolean;
  sectionRef: (el: HTMLDivElement | null) => void;
}) {
  const state = section.state || "pending";
  const stateBadge = (() => {
    if (isCurrent) return <Badge>Now discussing</Badge>;
    if (state === "deleted") return <Badge variant="destructive">removed</Badge>;
    if (state === "replaced") return <Badge variant="secondary">rewritten</Badge>;
    if (state === "trimmed") return <Badge variant="secondary">trimmed</Badge>;
    if (state === "moved") return <Badge variant="destructive">{section.label || "moved out"}</Badge>;
    if (state === "added") return <Badge variant="secondary">new section</Badge>;
    if (state === "skipped") return <Badge variant="outline">skipped</Badge>;
    return null;
  })();

  const showBody = state !== "deleted" && state !== "moved";
  const useNew = state === "replaced" || state === "trimmed" || state === "added";
  const body = useNew && state !== "added" ? section.newBody || "" : section.body;
  const heading =
    (state === "replaced" || state === "trimmed") && section.newHeading ? section.newHeading : section.heading;
  const headingText = heading ? `## ${heading}` : null;

  return (
    <div ref={sectionRef} className="space-y-2">
      <div className="flex items-center gap-2">
        {headingText && (
          <span
            className={cn(
              "font-mono text-sm font-medium",
              state === "deleted" || state === "moved" ? "line-through text-muted-foreground" : ""
            )}
          >
            {headingText}
          </span>
        )}
        {stateBadge}
      </div>
      {showBody && <pre className="font-mono text-sm whitespace-pre-wrap">{body}</pre>}
      {state === "deleted" && !headingText && (
        <pre className="font-mono text-sm whitespace-pre-wrap line-through text-muted-foreground">
          {section.body}
        </pre>
      )}
    </div>
  );
}

function renderSectionsAsText(sections: Section[]): string {
  const lines = ["# AGENTS.md", ""];
  sections.forEach((s) => {
    if (s.state === "deleted" || s.state === "moved") return;
    const heading = (s.state === "replaced" || s.state === "trimmed") && s.newHeading ? s.newHeading : s.heading;
    if (heading) {
      lines.push(`## ${heading}`);
      lines.push("");
    }
    const body = s.state === "replaced" || s.state === "trimmed" ? s.newBody || "" : s.body;
    lines.push(body);
    lines.push("");
  });
  return lines.join("\n");
}

function FilePane({
  sections,
  currentTargetId,
  mode,
  setMode,
  originalMarkdown,
}: {
  sections: Section[];
  currentTargetId: string | null;
  mode?: string;
  setMode?: (m: string) => void;
  originalMarkdown: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const refs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!currentTargetId) return;
    const el = refs.current[currentTargetId];
    const container = containerRef.current;
    if (el && container) {
      const elRect = el.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      const top = elRect.top - containerRect.top + container.scrollTop - 16;
      container.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  }, [currentTargetId]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline">your AGENTS.md</Badge>
            <Badge variant="secondary">live</Badge>
          </div>
          {mode !== undefined && setMode && (
            <Tabs value={mode} onValueChange={setMode}>
              <TabsList>
                <TabsTrigger value="live">Live</TabsTrigger>
                <TabsTrigger value="diff">Before / After</TabsTrigger>
              </TabsList>
            </Tabs>
          )}
        </div>
        <CardDescription>Updates as the group resolves each problem.</CardDescription>
      </CardHeader>
      <CardContent>
        {mode === "diff" ? (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="mb-2">
                <Badge variant="outline">Before</Badge>
              </div>
              <ScrollArea className="h-[calc(100dvh-300px)] min-h-[320px] max-h-[640px] border rounded-md p-4">
                <pre className="font-mono text-sm whitespace-pre-wrap">{originalMarkdown}</pre>
              </ScrollArea>
            </div>
            <div>
              <div className="mb-2">
                <Badge>After</Badge>
              </div>
              <ScrollArea className="h-[calc(100dvh-300px)] min-h-[320px] max-h-[640px] border rounded-md p-4">
                <pre className="font-mono text-sm whitespace-pre-wrap">{renderSectionsAsText(sections)}</pre>
              </ScrollArea>
            </div>
          </div>
        ) : (
          <div
            ref={containerRef}
            className="h-[calc(100dvh-300px)] min-h-[320px] max-h-[640px] overflow-auto border rounded-md p-4"
          >
            <div className="space-y-6">
              <div className="font-mono text-sm font-medium"># AGENTS.md</div>
              {sections.map((s) => (
                <SectionBlock
                  key={s.id}
                  section={s}
                  isCurrent={s.id === currentTargetId}
                  sectionRef={(el) => {
                    refs.current[s.id] = el;
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function QuestionPane({
  problem,
  idx,
  total,
  onResolve,
  onSkip,
  onPrev,
  onNext,
  resolution,
}: {
  problem: Problem;
  idx: number;
  total: number;
  onResolve: () => void;
  onSkip: () => void;
  onPrev: () => void;
  onNext: () => void;
  resolution?: { state: "resolved" | "skipped" };
}) {
  const [tried, setTried] = useState<Set<number>>(new Set());

  useEffect(() => {
    setTried(new Set());
  }, [problem.id]);

  const resolved = resolution && resolution.state === "resolved";

  const pickOption = (i: number) => {
    if (resolved) return;
    const opt = problem.options[i];
    if (opt.correct) {
      onResolve();
    } else {
      setTried((prev) => new Set([...prev, i]));
    }
  };

  const variantFor = (i: number, opt: Problem["options"][number]): "default" | "destructive" | "outline" => {
    if (resolved && opt.correct) return "default";
    if (tried.has(i)) return "destructive";
    return "outline";
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <Badge variant="secondary">{`Problem ${idx + 1} of ${total}`}</Badge>
          <Badge variant="outline">{problem.principleRef}</Badge>
        </div>
        <CardTitle className="text-xl">{problem.title}</CardTitle>
        <CardDescription className="text-base">{problem.question}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {problem.options.map((opt, i) => {
          const tryShown = tried.has(i);
          const isPicked = resolved && opt.correct;
          return (
            <div key={i} className="space-y-2">
              <Button
                variant={variantFor(i, opt)}
                size="lg"
                onClick={() => pickOption(i)}
                disabled={!!resolved && !opt.correct}
                className="w-full text-left justify-start h-auto py-3"
              >
                <span className="text-base whitespace-normal">{opt.text}</span>
              </Button>
              {(tryShown || isPicked) && <div className="text-sm text-muted-foreground px-3">{opt.explanation}</div>}
            </div>
          );
        })}

        {resolved && (
          <Alert>
            <AlertTitle>Why this works</AlertTitle>
            <AlertDescription className="text-base">{problem.whyThisWorks}</AlertDescription>
          </Alert>
        )}
      </CardContent>
      <CardFooter className="flex justify-between gap-2">
        <Button variant="outline" onClick={onPrev} disabled={idx === 0}>
          ← Back
        </Button>
        <div className="flex gap-2">
          {!resolved && (
            <Button variant="outline" onClick={onSkip}>
              Skip
            </Button>
          )}
          <Button variant="default" onClick={onNext}>
            {idx === total - 1 ? "Finish" : resolved ? "Continue →" : "Next →"}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

function ClosingSummary({
  resolvedCount,
  total,
  onRestart,
  meta,
  sections,
}: {
  resolvedCount: number;
  total: number;
  onRestart: () => void;
  meta: Analysis["meta"];
  sections: Section[];
}) {
  const afterText = renderSectionsAsText(sections);
  const afterLines = afterText.split("\n").length;
  const afterSections = sections.filter((s) => s.state !== "deleted" && s.state !== "moved").length;
  const lineDelta = afterLines - meta.lineCount;
  const sectionDelta = afterSections - meta.sectionCount;
  const inSweetSpot = afterLines >= 80 && afterLines <= 150;

  const fmtDelta = (n: number) => (n > 0 ? `+${n}` : `${n}`);

  return (
    <Card>
      <CardHeader>
        <Badge variant="secondary">Walkthrough complete</Badge>
        <CardTitle className="text-2xl">You're done</CardTitle>
        <CardDescription className="text-base">
          {resolvedCount} of {total} problems resolved.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-md border p-4 space-y-1">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Before</div>
            <div className="text-sm">
              <span className="font-mono">{meta.lineCount}</span> lines
            </div>
            <div className="text-sm">
              <span className="font-mono">{meta.sectionCount}</span> sections
            </div>
          </div>
          <div className="rounded-md border p-4 space-y-1">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">After</div>
            <div className="text-sm">
              <span className="font-mono">{afterLines}</span> lines{" "}
              <span className="text-muted-foreground">({fmtDelta(lineDelta)})</span>
            </div>
            <div className="text-sm">
              <span className="font-mono">{afterSections}</span> sections{" "}
              <span className="text-muted-foreground">({fmtDelta(sectionDelta)})</span>
            </div>
            <div className="text-sm pt-1">
              {inSweetSpot ? (
                <Badge>In sweet spot (80–150)</Badge>
              ) : afterLines < 80 ? (
                <Badge variant="destructive">Under 80 — may have over-cut</Badge>
              ) : afterLines <= 200 ? (
                <Badge variant="secondary">Acceptable (150–200)</Badge>
              ) : (
                <Badge variant="destructive">Over 200 — still bloated</Badge>
              )}
            </div>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">{meta.overallVerdict}</p>

        <Alert>
          <AlertTitle>See the diff →</AlertTitle>
          <AlertDescription>
            Switch the file pane on the left to <span className="font-medium">Before / After</span> for a side-by-side.
          </AlertDescription>
        </Alert>

        <Alert>
          <AlertTitle>Take-home</AlertTitle>
          <AlertDescription>
            Less is more. Don't restate what tools enforce. Match the pattern to the failure mode.
          </AlertDescription>
        </Alert>
      </CardContent>
      <CardFooter>
        <Button variant="outline" onClick={onRestart}>
          Restart walkthrough
        </Button>
      </CardFooter>
    </Card>
  );
}

export function Walkthrough({ markdown, analysis }: { markdown: string; analysis: Analysis }) {
  const initialSections = useMemo(() => parseSections(markdown), [markdown]);
  const [sections, setSections] = useState<Section[]>(initialSections);
  const [idx, setIdx] = useState(0);
  const [resolutions, setResolutions] = useState<Record<number, { state: "resolved" | "skipped" }>>({});
  const [mode, setMode] = useState("live");

  const problems = analysis.problems;
  const total = problems.length;
  const current = problems[idx];
  const done = Object.keys(resolutions).length >= total;

  const resolvedCount = useMemo(
    () => Object.values(resolutions).filter((r) => r.state === "resolved").length,
    [resolutions]
  );
  const progressPct = total > 0 ? (Object.keys(resolutions).length / total) * 100 : 0;

  const resolveCurrent = useCallback(() => {
    if (!current) return;
    setResolutions((r) => ({ ...r, [current.id]: { state: "resolved" } }));
    setSections((s) => applyEditToSections(s, current.edit));
  }, [current]);

  const skipCurrent = useCallback(() => {
    if (!current) return;
    setResolutions((r) => ({ ...r, [current.id]: { state: "skipped" } }));
    setIdx((i) => Math.min(total - 1, i + 1));
  }, [current, total]);

  const nextProblem = useCallback(() => {
    setIdx((i) => Math.min(total - 1, i + 1));
  }, [total]);

  const prevProblem = useCallback(() => {
    setIdx((i) => Math.max(0, i - 1));
  }, []);

  const restart = () => {
    setSections(initialSections);
    setResolutions({});
    setIdx(0);
    setMode("live");
  };

  if (total === 0) {
    return (
      <Alert>
        <AlertTitle>No problems found</AlertTitle>
        <AlertDescription>
          The analysis returned no problems for this file. Either it's exceptionally clean or something went wrong.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">§ 16</Badge>
          <Badge variant="outline">Group walkthrough</Badge>
        </div>
        <h2 className="text-3xl font-semibold">Your AGENTS.md — facilitated walkthrough</h2>
        <p className="text-base text-muted-foreground">
          Volunteers answer; the file improves live. Facilitator controls pacing.
        </p>
        <div className="flex items-center gap-3 pt-2">
          <Progress value={progressPct} className="flex-1" />
          <span className="text-sm text-muted-foreground">
            {Object.keys(resolutions).length} / {total}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-7">
          <FilePane
            sections={sections}
            currentTargetId={done ? null : current?.targetSectionId ?? null}
            mode={done ? mode : undefined}
            setMode={done ? setMode : undefined}
            originalMarkdown={markdown}
          />
        </div>
        <div className="col-span-5">
          {done ? (
            <ClosingSummary
              resolvedCount={resolvedCount}
              total={total}
              onRestart={restart}
              meta={analysis.meta}
              sections={sections}
            />
          ) : (
            <QuestionPane
              problem={current}
              idx={idx}
              total={total}
              resolution={resolutions[current.id]}
              onResolve={resolveCurrent}
              onSkip={skipCurrent}
              onPrev={prevProblem}
              onNext={nextProblem}
            />
          )}
        </div>
      </div>
    </div>
  );
}
