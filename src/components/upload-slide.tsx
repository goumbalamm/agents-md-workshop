"use client";

import { useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { LogConsole } from "@/components/log-console";
import type { AnalysisStatus } from "@/lib/analysis-types";

export function UploadSlide({
  status,
  onAnalyze,
  onReset,
  onCancel,
}: {
  status: AnalysisStatus;
  onAnalyze: (markdown: string) => void;
  onReset: () => void;
  onCancel: () => void;
}) {
  const [markdown, setMarkdown] = useState("");
  const [filename, setFilename] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const lines = markdown ? markdown.split("\n").length : 0;
  const sections = markdown ? (markdown.match(/^##\s/gm) || []).length : 0;
  const canAnalyze = markdown.trim().length > 0 && status.state !== "loading";

  const readFile = async (file: File) => {
    const text = await file.text();
    setMarkdown(text);
    setFilename(file.name);
  };

  const headerBlock = (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Badge variant="secondary">§ 16</Badge>
        <Badge variant="outline">Bring your own file</Badge>
      </div>
      <h2 className="text-3xl font-semibold">Upload your AGENTS.md</h2>
      <p className="text-lg text-muted-foreground">
        Claude reviews it against the patterns we just covered and builds a personalized walkthrough.
      </p>
    </div>
  );

  if (status.state === "loading") {
    const pct =
      status.stage === "done"
        ? 100
        : status.stage === "validating"
          ? 95
          : status.stage === "generating"
            ? Math.min(90, 10 + (status.problemsSeen / 12) * 80)
            : status.stage === "thinking"
              ? 8
              : 3;

    const activeMessage =
      status.stage === "starting"
        ? "Spawning Claude…"
        : status.stage === "thinking"
          ? "Claude is reading your file…"
          : status.stage === "generating"
            ? `Generating problems · ${status.problemsSeen} so far…`
            : status.stage === "validating"
              ? "Parsing and validating model output…"
              : "Finishing up…";

    return (
      <div className="space-y-6">
        {headerBlock}

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">Analyzing your AGENTS.md</CardTitle>
                <CardDescription>{activeMessage}</CardDescription>
              </div>
              <Badge variant="secondary" className="font-mono">
                stage: {status.stage}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={pct} />
            <LogConsole
              logs={status.logs}
              startedAt={status.startedAt}
              active={status.stage !== "done"}
              activeMessage={activeMessage}
            />
          </CardContent>
          <CardFooter className="justify-end">
            <Button variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {headerBlock}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">File</CardTitle>
          <CardDescription>Drop a Markdown file or paste its contents below.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={async (e) => {
              e.preventDefault();
              setDragOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) await readFile(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-md border-2 border-dashed p-6 text-center text-sm transition-colors ${
              dragOver ? "border-primary bg-accent" : "border-input"
            }`}
          >
            {filename ? (
              <span>
                Loaded <span className="font-mono">{filename}</span>. Drop another file to replace.
              </span>
            ) : (
              <span className="text-muted-foreground">
                Drop your AGENTS.md here, or click to browse.
              </span>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".md,.markdown,text/markdown,text/plain"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) await readFile(file);
              }}
            />
          </div>

          <Textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder="…or paste the contents here."
            className="min-h-[180px] font-mono text-sm"
          />

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {lines} lines · {sections} sections
            </span>
            {filename && <span className="font-mono">{filename}</span>}
          </div>
        </CardContent>
        <CardFooter className="flex justify-between gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setMarkdown("");
              setFilename(null);
              onReset();
            }}
          >
            Clear
          </Button>
          <Button onClick={() => onAnalyze(markdown)} disabled={!canAnalyze}>
            Analyze with Claude
          </Button>
        </CardFooter>
      </Card>

      {status.state === "error" && (
        <Alert variant="destructive">
          <AlertTitle>Analysis failed</AlertTitle>
          <AlertDescription>{status.error}</AlertDescription>
        </Alert>
      )}

      {status.state === "ready" && (
        <Alert>
          <AlertTitle>Analysis ready</AlertTitle>
          <AlertDescription>
            Found {status.analysis.problems.length} problems. Advance to the next slide to walk through them.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
