export type SectionState =
  | "deleted"
  | "replaced"
  | "trimmed"
  | "moved"
  | "added"
  | "skipped";

export type Section = {
  id: string;
  heading: string | null;
  body: string;
  state?: SectionState;
  newBody?: string;
  newHeading?: string;
  label?: string;
};

export type Edit =
  | { kind: "noop" }
  | { kind: "delete"; target: string }
  | { kind: "replace" | "trim"; target: string; body: string; newHeading?: string }
  | { kind: "move-out"; target: string; label?: string }
  | { kind: "add-after"; target: string; heading: string; body: string };

export type Option = {
  text: string;
  correct?: boolean;
  explanation: string;
};

export type Problem = {
  id: number;
  title: string;
  targetSectionId: string | null;
  question: string;
  options: Option[];
  whyThisWorks: string;
  principleRef: string;
  edit: Edit;
};

export type AnalysisMeta = {
  lineCount: number;
  sectionCount: number;
  overallVerdict: string;
  scoreEstimate: number;
};

export type Analysis = {
  meta: AnalysisMeta;
  problems: Problem[];
};

export type LoadingStage = "starting" | "thinking" | "generating" | "validating" | "done";

export type LogLevel = "info" | "ok" | "warn" | "error" | "muted";

export type LogEntry = {
  ts: number;
  level: LogLevel;
  stage: string;
  message: string;
  meta?: Record<string, string | number | null>;
};

export type AnalysisStatus =
  | { state: "idle" }
  | {
      state: "loading";
      startedAt: number;
      stage: LoadingStage;
      problemsSeen: number;
      charsOut: number;
      logs: LogEntry[];
      message?: string;
    }
  | { state: "ready"; markdown: string; analysis: Analysis }
  | { state: "error"; error: string; logs?: LogEntry[] };
