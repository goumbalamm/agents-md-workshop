"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Slide1, Slide2, Slide3, Slide4, Slide5, Slide6, Slide7, Slide8, Slide9, Slide10,
  Slide11, Slide12, Slide13, Slide14, Slide15, Slide16, Slide17, SlideClosing,
} from "@/slides";
import { UploadSlide } from "@/components/upload-slide";
import { Walkthrough } from "@/components/walkthrough";
import type { Analysis, AnalysisStatus, LogEntry } from "@/lib/analysis-types";

type SlideDef = {
  idx: number;
  section: string;
  title: string;
  render: () => React.JSX.Element;
};

const ZOOM_STEPS = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];

export default function Page() {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [status, setStatus] = useState<AnalysisStatus>({ state: "idle" });

  const abortRef = useRef<AbortController | null>(null);
  const logsRef = useRef<LogEntry[]>([]);
  const stageRef = useRef<"starting" | "thinking" | "generating" | "validating" | "done">("starting");
  const problemsSeenRef = useRef(0);
  const charsOutRef = useRef(0);
  const startedAtRef = useRef(0);

  const pushStatus = useCallback(() => {
    setStatus({
      state: "loading",
      startedAt: startedAtRef.current,
      stage: stageRef.current,
      problemsSeen: problemsSeenRef.current,
      charsOut: charsOutRef.current,
      logs: logsRef.current,
    });
  }, []);

  const analyze = useCallback(
    async (markdown: string) => {
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      logsRef.current = [];
      stageRef.current = "starting";
      problemsSeenRef.current = 0;
      charsOutRef.current = 0;
      startedAtRef.current = Date.now();
      pushStatus();

      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ markdown }),
          signal: ctrl.signal,
        });
        if (!res.ok || !res.body) {
          const text = await res.text().catch(() => "");
          throw new Error(text || `Request failed (${res.status})`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let finalAnalysis: Analysis | null = null;
        let streamError: string | null = null;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let sep: number;
          while ((sep = buffer.indexOf("\n\n")) >= 0) {
            const raw = buffer.slice(0, sep);
            buffer = buffer.slice(sep + 2);

            let eventName = "message";
            let dataLine = "";
            for (const line of raw.split("\n")) {
              if (line.startsWith("event:")) eventName = line.slice(6).trim();
              else if (line.startsWith("data:")) dataLine += line.slice(5).trim();
            }
            if (!dataLine) continue;

            if (eventName === "progress") {
              const p = JSON.parse(dataLine) as {
                stage: "starting" | "thinking" | "generating" | "validating" | "done";
                problemsSeen: number;
                charsOut: number;
              };
              stageRef.current = p.stage;
              problemsSeenRef.current = p.problemsSeen;
              charsOutRef.current = p.charsOut;
              pushStatus();
            } else if (eventName === "log") {
              const entry = JSON.parse(dataLine) as LogEntry;
              logsRef.current = [...logsRef.current, entry];
              pushStatus();
            } else if (eventName === "result") {
              finalAnalysis = JSON.parse(dataLine) as Analysis;
            } else if (eventName === "error") {
              const payload = JSON.parse(dataLine) as { error: string };
              streamError = payload.error;
            }
          }
        }

        if (streamError) throw new Error(streamError);
        if (!finalAnalysis) throw new Error("Stream ended without a result");
        setStatus({ state: "ready", markdown, analysis: finalAnalysis });
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          setStatus({ state: "idle" });
          return;
        }
        setStatus({
          state: "error",
          error: err instanceof Error ? err.message : String(err),
          logs: logsRef.current,
        });
      } finally {
        abortRef.current = null;
      }
    },
    [pushStatus]
  );

  const cancelAnalysis = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const resetAnalysis = useCallback(() => setStatus({ state: "idle" }), []);

  const SLIDES: SlideDef[] = [
    { idx: 1, section: "Title", title: "AGENTS.md — Best Practices", render: () => <Slide1 /> },
    { idx: 2, section: "TL;DR", title: "Why this matters", render: () => <Slide2 /> },
    { idx: 3, section: "§ 1", title: "What AGENTS.md is", render: () => <Slide3 /> },
    { idx: 4, section: "§ 2", title: "The instruction budget", render: () => <Slide4 /> },
    { idx: 5, section: "§ 3.1", title: "Progressive disclosure", render: () => <Slide5 /> },
    { idx: 6, section: "§ 3.2", title: "Procedural workflows", render: () => <Slide6 /> },
    { idx: 7, section: "§ 3.3", title: "Decision tables", render: () => <Slide7 /> },
    { idx: 8, section: "§ 3.4", title: "Short examples from real code", render: () => <Slide8 /> },
    { idx: 9, section: "§ 3.5", title: 'Pair every "don\'t" with a "do"', render: () => <Slide9 /> },
    { idx: 10, section: "§ 3.6", title: "Domain-specific rules", render: () => <Slide10 /> },
    { idx: 11, section: "§ 4", title: "What to leave out", render: () => <Slide11 /> },
    { idx: 12, section: "§ 6", title: "The overexploration trap", render: () => <Slide12 /> },
    { idx: 13, section: "§ 7", title: "Hierarchy & scoping", render: () => <Slide13 /> },
    { idx: 14, section: "§ 8", title: "How agents find your docs", render: () => <Slide14 /> },
    { idx: 15, section: "§ 9", title: "The doc environment problem", render: () => <Slide15 /> },
    { idx: 16, section: "§ 13", title: "Anti-patterns", render: () => <Slide16 /> },
    { idx: 17, section: "§ 14", title: "Diagnostic", render: () => <Slide17 /> },
    {
      idx: 18,
      section: "§ 16",
      title: "Upload your AGENTS.md",
      render: () => (
        <UploadSlide status={status} onAnalyze={analyze} onReset={resetAnalysis} onCancel={cancelAnalysis} />
      ),
    },
    {
      idx: 19,
      section: "§ 16",
      title: "Personalized walkthrough",
      render: () =>
        status.state === "ready" ? (
          <Walkthrough markdown={status.markdown} analysis={status.analysis} />
        ) : (
          <Alert>
            <AlertTitle>No analysis yet</AlertTitle>
            <AlertDescription>
              Go back to the previous slide, upload your AGENTS.md, and run the analysis. The walkthrough appears here when it's ready.
            </AlertDescription>
          </Alert>
        ),
    },
    { idx: 20, section: "Closing", title: "Closing / further reading", render: () => <SlideClosing /> },
  ];

  const total = SLIDES.length;
  const slide = SLIDES[i];

  const go = useCallback(
    (next: number) => setI(() => Math.max(0, Math.min(total - 1, next))),
    [total]
  );

  const zoomTo = useCallback((next: number) => {
    setZoom(Math.max(ZOOM_STEPS[0], Math.min(ZOOM_STEPS[ZOOM_STEPS.length - 1], next)));
  }, []);

  const zoomStep = useCallback((dir: 1 | -1) => {
    setZoom((z) => {
      const idx = ZOOM_STEPS.findIndex((s) => Math.abs(s - z) < 0.001);
      const cur = idx >= 0 ? idx : ZOOM_STEPS.findIndex((s) => s >= z);
      const next = Math.max(0, Math.min(ZOOM_STEPS.length - 1, (cur < 0 ? 5 : cur) + dir));
      return ZOOM_STEPS[next];
    });
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen().catch(() => {});
    } else {
      await document.exitFullscreen().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  // When analysis completes, auto-advance from slide 18 to slide 19.
  useEffect(() => {
    if (status.state === "ready" && i === 17) {
      setI(18);
    }
  }, [status, i]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inField =
        target && (target.tagName === "TEXTAREA" || target.tagName === "INPUT" || target.tagName === "SELECT");
      if (inField) return;

      if ((e.ctrlKey || e.metaKey) && (e.key === "=" || e.key === "+")) {
        e.preventDefault();
        zoomStep(1);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "-") {
        e.preventDefault();
        zoomStep(-1);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "0") {
        e.preventDefault();
        zoomTo(1);
        return;
      }
      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFullscreen();
        return;
      }
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        go(i + 1);
      }
      if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        go(i - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, go, zoomStep, zoomTo, toggleFullscreen]);

  return (
    <div className="h-dvh flex flex-col bg-background text-foreground overflow-hidden">
      <div className="border-b shrink-0">
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center gap-3">
          <Badge variant="outline">{`Slide ${slide.idx} / ${total}`}</Badge>
          <Badge variant="secondary">{slide.section}</Badge>
          <div className="flex-1 min-w-0 ml-2">
            <Select value={String(i)} onValueChange={(v) => setI(Number(v))}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Jump to slide…" />
              </SelectTrigger>
              <SelectContent>
                {SLIDES.map((s, idx) => (
                  <SelectItem key={idx} value={String(idx)}>
                    {String(s.idx).padStart(2, "0")} · {s.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" onClick={() => zoomStep(-1)} aria-label="Zoom out">
              −
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => zoomTo(1)}
              className="tabular-nums min-w-[3.5rem]"
              aria-label="Reset zoom"
            >
              {Math.round(zoom * 100)}%
            </Button>
            <Button variant="outline" size="sm" onClick={() => zoomStep(1)} aria-label="Zoom in">
              +
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              className="ml-1"
            >
              {isFullscreen ? "Exit" : "Full"}
            </Button>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => go(i - 1)} disabled={i === 0}>
              Prev
            </Button>
            <Button variant="outline" size="sm" onClick={() => go(i + 1)} disabled={i === total - 1}>
              Next
            </Button>
          </div>
        </div>
      </div>

      <main className="flex-1 min-h-0 overflow-hidden">
        <div className="h-full overflow-auto" style={{ zoom }}>
          <div
            className="max-w-5xl mx-auto px-6 py-6"
            data-screen-label={`${String(slide.idx).padStart(2, "0")} ${slide.title}`}
          >
            {slide.render()}
          </div>
        </div>
      </main>

      <footer className="border-t shrink-0">
        <div className="max-w-5xl mx-auto px-6 py-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>← → navigate · ⌘± zoom · F fullscreen</span>
          <span>AGENTS.md workshop · May 2026</span>
        </div>
      </footer>
    </div>
  );
}
