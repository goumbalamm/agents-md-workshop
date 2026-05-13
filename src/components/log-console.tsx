"use client";

import { useEffect, useRef, useState } from "react";
import type { LogEntry, LogLevel } from "@/lib/analysis-types";

const LEVEL_GLYPH: Record<LogLevel, string> = {
  info: "▶",
  ok: "✓",
  warn: "!",
  error: "✗",
  muted: "·",
};

const LEVEL_COLOR: Record<LogLevel, string> = {
  info: "text-cyan-300",
  ok: "text-emerald-400",
  warn: "text-amber-400",
  error: "text-rose-400",
  muted: "text-zinc-500",
};

function formatRel(ms: number): string {
  if (ms < 1000) return `+${ms.toString().padStart(3, " ")}ms`;
  const s = ms / 1000;
  return `+${s.toFixed(1).padStart(5, " ")}s`;
}

function formatMeta(meta: Record<string, string | number | null> | undefined): string {
  if (!meta) return "";
  const parts: string[] = [];
  for (const [k, v] of Object.entries(meta)) {
    if (v === null || v === undefined || v === "") continue;
    if (k === "durationMs" && typeof v === "number") {
      parts.push(`took=${(v / 1000).toFixed(1)}s`);
    } else if (k === "costUsd" && typeof v === "number") {
      parts.push(`cost=$${v.toFixed(4)}`);
    } else if (k === "inputTokens" && typeof v === "number") {
      parts.push(`in=${v.toLocaleString()}tok`);
    } else if (k === "outputTokens" && typeof v === "number") {
      parts.push(`out=${v.toLocaleString()}tok`);
    } else if (k === "bytes" && typeof v === "number") {
      parts.push(`bytes=${v.toLocaleString()}`);
    } else {
      parts.push(`${k}=${v}`);
    }
  }
  return parts.join(" · ");
}

export function LogConsole({
  logs,
  startedAt,
  active,
  activeMessage,
}: {
  logs: LogEntry[];
  startedAt: number;
  active: boolean;
  activeMessage: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [logs.length]);

  // Spinner + elapsed-time ticker.
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setTick((t) => (t + 1) % 1000), 80);
    return () => clearInterval(id);
  }, [active]);

  const SPIN = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";
  const spinner = SPIN[tick % SPIN.length];
  const elapsed = Date.now() - startedAt;

  return (
    <div className="rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950 text-zinc-100 font-mono">
      <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-800 bg-zinc-900/60">
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-block w-2 h-2 rounded-full bg-rose-500" />
          <span className="inline-block w-2 h-2 rounded-full bg-amber-400" />
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
          <span className="ml-2 text-zinc-400">claude · analyze</span>
        </div>
        <div className="text-xs text-zinc-400 tabular-nums">
          {(elapsed / 1000).toFixed(1)}s
        </div>
      </div>
      <div
        ref={ref}
        className="px-3 py-2 overflow-auto text-xs leading-relaxed h-[300px] scroll-smooth"
      >
        {logs.map((log, i) => {
          const rel = log.ts - startedAt;
          const meta = formatMeta(log.meta);
          return (
            <div key={i} className="flex gap-2 whitespace-pre">
              <span className="text-zinc-500 tabular-nums">{formatRel(rel)}</span>
              <span className={LEVEL_COLOR[log.level]}>{LEVEL_GLYPH[log.level]}</span>
              <span className="text-cyan-300 w-20 shrink-0">[{log.stage}]</span>
              <span className="text-zinc-100">{log.message}</span>
              {meta && <span className="text-zinc-500">  {meta}</span>}
            </div>
          );
        })}
        {active && (
          <div className="flex gap-2 whitespace-pre">
            <span className="text-zinc-500 tabular-nums">{formatRel(elapsed)}</span>
            <span className="text-cyan-300">{spinner}</span>
            <span className="text-cyan-300 w-20 shrink-0">[…]</span>
            <span className="text-zinc-300">{activeMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}
