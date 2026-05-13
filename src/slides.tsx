import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function Slide1() {
  return (
    <div className="flex flex-col items-center justify-center text-center space-y-6 py-12">
      <Badge variant="outline">Workshop</Badge>
      <h1 className="text-5xl font-semibold tracking-tight">AGENTS.md — Best Practices</h1>
      <p className="text-xl text-muted-foreground max-w-2xl">
        Writing high-signal instruction files for coding agents
      </p>
      <Separator className="max-w-sm" />
      <p className="text-sm text-muted-foreground">
        Empirical findings from Augment Code's AuggieBench study · Apr 2026
      </p>
    </div>
  );
}

export function Slide2() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="secondary">§ TL;DR</Badge>
        <h2 className="text-3xl font-semibold">Why this matters</h2>
        <p className="text-lg text-muted-foreground">
          File quality swings agent output more than most people expect.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardDescription>Best-written AGENTS.md</CardDescription>
            <CardTitle className="text-4xl">≈ Model upgrade</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Quality jump comparable to moving to a stronger model.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Worst-written AGENTS.md</CardDescription>
            <CardTitle className="text-4xl">Worse than none</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Output measurably below having no file at all.
            </p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardContent>
          <p className="text-sm">
            <span className="font-medium">Same file, different task:</span>{" "}
            <Badge variant="secondary">+25% bug fix</Badge>{" "}
            <Badge variant="destructive">−30% complex feature</Badge>{" "}
            <span className="text-muted-foreground">— file quality and task-fit both matter.</span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export function Slide3() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="secondary">§ 1</Badge>
        <h2 className="text-3xl font-semibold">What AGENTS.md is</h2>
        <p className="text-lg text-muted-foreground">A README for agents — not for humans.</p>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead></TableHead>
                <TableHead>AGENTS.md</TableHead>
                <TableHead>README.md</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium">Audience</TableCell>
                <TableCell>AI coding agents</TableCell>
                <TableCell>Humans</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Purpose</TableCell>
                <TableCell>Tribal knowledge a senior teammate carries in their head</TableCell>
                <TableCell>Quick start, project description, contribution guide</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Style</TableCell>
                <TableCell>Imperative, terse, rule-based</TableCell>
                <TableCell>Narrative, welcoming</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Failure mode</TableCell>
                <TableCell>Bloat → degraded agent performance</TableCell>
                <TableCell>Out of date → annoyed contributors</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export function Slide4() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="secondary">§ 2</Badge>
        <h2 className="text-3xl font-semibold">The instruction budget</h2>
        <p className="text-lg text-muted-foreground">
          ~100–150 usable slots for AGENTS.md, rules, plugins, skills, and user message — combined.
        </p>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lines</TableHead>
                <TableHead>Verdict</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-mono">&lt; 50</TableCell>
                <TableCell>Likely missing something useful</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-mono">100–150</TableCell>
                <TableCell>
                  Sweet spot — Augment's top-performing files lived here{" "}
                  <Badge variant="secondary">target</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-mono">150–200</TableCell>
                <TableCell>Acceptable for complex repos; gains start reversing</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-mono">200+</TableCell>
                <TableCell>
                  You are actively hurting yourself <Badge variant="destructive">avoid</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

type PatternSlideProps = {
  section: string;
  title: React.ReactNode;
  takeaway: string;
  badge?: string;
  children?: React.ReactNode;
};

function PatternSlide({ section, title, takeaway, badge, children }: PatternSlideProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{section}</Badge>
          <Badge variant="outline">Pattern that works</Badge>
        </div>
        <h2 className="text-3xl font-semibold">{title}</h2>
        <p className="text-lg text-muted-foreground">{takeaway}</p>
      </div>
      {children}
      {badge && (
        <div className="flex justify-end">
          <Badge>{badge}</Badge>
        </div>
      )}
    </div>
  );
}

export function Slide5() {
  return (
    <PatternSlide
      section="§ 3.1"
      title="Progressive disclosure"
      takeaway="Cover common cases at a high level; push details into reference files the agent loads on demand."
      badge="+10–15% across all metrics in mid-size modules"
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-base">The shape</CardTitle>
          <CardDescription>One concise root file + a handful of focused, scoped references.</CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="font-mono text-sm whitespace-pre-wrap">{`AGENTS.md           ← 100–150 lines, table of contents
  → docs/auth.md          (loaded only when touching auth)
  → docs/deploy.md        (loaded only at release time)
  → docs/integrations.md  (loaded when adding an integration)`}</pre>
        </CardContent>
      </Card>
    </PatternSlide>
  );
}

export function Slide6() {
  return (
    <PatternSlide
      section="§ 3.2"
      title="Procedural workflows"
      takeaway="Numbered steps for recurring multi-step tasks — one of the strongest patterns measured."
      badge="Missing-wiring PRs: 40% → 10% · correctness +25% · completeness +20%"
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Example — Adding a new integration</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="font-mono text-sm whitespace-pre-wrap">{`1. Create the integration class in \`src/integrations/<name>.ts\`
2. Register it in \`src/integrations/registry.ts\`
3. Add config schema to \`config/integrations.schema.json\`
4. Add env vars to \`.env.example\`
5. Write integration tests in \`tests/integrations/<name>.test.ts\`
6. Update \`docs/integrations.md\` with the new entry`}</pre>
        </CardContent>
      </Card>
    </PatternSlide>
  );
}

export function Slide7() {
  return (
    <PatternSlide
      section="§ 3.3"
      title="Decision tables for ambiguous choices"
      takeaway="Force the choice up front when there are two or three reasonable options."
      badge="+25% on best-practices adherence"
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Example — state management</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Question</TableHead>
                <TableHead className="text-center">→ React Query</TableHead>
                <TableHead className="text-center">→ Zustand</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>Server is the only data source?</TableCell>
                <TableCell className="text-center">✅</TableCell>
                <TableCell className="text-center"></TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Multiple code paths mutate this state?</TableCell>
                <TableCell className="text-center"></TableCell>
                <TableCell className="text-center">✅</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Need optimistic updates mixed with local state?</TableCell>
                <TableCell className="text-center"></TableCell>
                <TableCell className="text-center">✅</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PatternSlide>
  );
}

export function Slide8() {
  return (
    <PatternSlide
      section="§ 3.4"
      title="Short examples from the real codebase"
      takeaway="3–10 line snippets pulled from actual production code. A few high-relevance examples — no more."
      badge="+20% code reuse"
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Good candidates</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li>· Typed selectors</li>
            <li>· Error-handling templates</li>
            <li>· The canonical way to instantiate a shared client</li>
            <li>· Your standard test scaffold</li>
          </ul>
        </CardContent>
      </Card>
    </PatternSlide>
  );
}

export function Slide9() {
  return (
    <PatternSlide
      section="§ 3.5"
      title={'Pair every "don\'t" with a "do"'}
      takeaway="A bare don't makes the agent cautious and exploratory; the pair lets it move on."
      badge="15+ sequential don'ts → overexploration trap"
    >
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <Badge variant="destructive">Bad</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="font-mono text-sm whitespace-pre-wrap">{`- Don't instantiate HTTP clients directly.`}</pre>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <Badge>Good</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="font-mono text-sm whitespace-pre-wrap">{`- Don't instantiate HTTP clients directly.
  Use \`apiClient\` from \`lib/http\` — it
  includes the retry middleware and auth headers.`}</pre>
          </CardContent>
        </Card>
      </div>
    </PatternSlide>
  );
}

export function Slide10() {
  return (
    <PatternSlide
      section="§ 3.6"
      title="Domain-specific rules"
      takeaway='Narrow, enforceable, agent-actionable. e.g. "Use Decimal instead of float for financial calculations."'
      badge="Stops working when stacked — 30+ such rules trigger overexploration"
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Works when</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li>· The rule is specific</li>
            <li>· The agent itself can act on it</li>
            <li>· It applies often enough to be worth a slot</li>
          </ul>
        </CardContent>
      </Card>
    </PatternSlide>
  );
}

export function Slide11() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="secondary">§ 4</Badge>
        <h2 className="text-3xl font-semibold">What to leave out</h2>
        <p className="text-lg text-muted-foreground">
          These eat budget without paying it back — several actively degrade output.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="space-y-3 text-sm">
            <p>· <span className="font-medium">Personality fluff</span> — "be a senior engineer," "think step by step"</p>
            <p>· <span className="font-medium">Anything tools enforce</span> — Prettier, ESLint, tsc</p>
            <p>· <span className="font-medium">Trivially inferable</span> — language, framework, package manager</p>
            <p>· <span className="font-medium">Generic best practices</span> — "write tests," "keep functions small"</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 text-sm">
            <p>· <span className="font-medium">Long architecture overviews</span> — pull the agent into 80K tokens of irrelevant context</p>
            <p>· <span className="font-medium">Walls of warnings</span> — 2× PR time, −20% completeness</p>
            <p>· <span className="font-medium">Aspirational rules</span> — the agent reads the code and gets confused</p>
            <p>· <span className="font-medium">Secrets, tokens, credentials</span> — ever</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function Slide12() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="secondary">§ 6</Badge>
        <h2 className="text-3xl font-semibold">The overexploration trap</h2>
        <p className="text-lg text-muted-foreground">
          The most common way AGENTS.md actively makes agents worse — context rot.
        </p>
      </div>
      <Alert variant="destructive">
        <AlertTitle>Two triggers</AlertTitle>
        <AlertDescription>
          <ul className="mt-2 space-y-1">
            <li>1. Too much architecture overview → agent reads 10+ files before doing the task.</li>
            <li>2. Excessive warnings without paired actions → agent verifies against every warning on every task.</li>
          </ul>
        </AlertDescription>
      </Alert>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Fixes</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li>· Keep architecture sections concise and boundary-focused</li>
            <li>· Move bulk warnings into reference files</li>
            <li>· Pair every "don't" with a "do"</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

export function Slide13() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="secondary">§ 7</Badge>
        <h2 className="text-3xl font-semibold">Hierarchy &amp; scoping</h2>
        <p className="text-lg text-muted-foreground">
          Files stack — closest scope wins. Module-scoped files outperform huge root files.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">File tree</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="font-mono text-sm whitespace-pre-wrap">{`<repo>/AGENTS.md                → project-wide, committed to git
<repo>/<subdir>/AGENTS.md       → scoped to a subdir, lazy-loaded`}</pre>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <p className="text-sm">
            <span className="font-medium">Critical mechanic:</span> harnesses walk{" "}
            <span className="font-medium">upward</span> from the cwd at session start. Files in
            subdirectories <span className="font-medium">below</span> the cwd are pulled in lazily,
            only when the agent reads those subdirs.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export function Slide14() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="secondary">§ 8</Badge>
        <h2 className="text-3xl font-semibold">How agents find your docs</h2>
        <p className="text-lg text-muted-foreground">
          AGENTS.md is the only documentation location with reliable discovery.
        </p>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Location</TableHead>
                <TableHead>Discovery rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>AGENTS.md in the working hierarchy</TableCell>
                <TableCell className="font-mono">~100%</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>References out of AGENTS.md, when relevant</TableCell>
                <TableCell className="font-mono">90%+</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Directory-level README.md while working in that dir</TableCell>
                <TableCell className="font-mono">80%+</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Nested READMEs in subdirs the agent isn't touching</TableCell>
                <TableCell className="font-mono">~40%</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Orphan docs in <span className="font-mono">_docs/</span> with no references</TableCell>
                <TableCell className="font-mono">&lt;10%</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export function Slide15() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="secondary">§ 9</Badge>
        <h2 className="text-3xl font-semibold">The doc environment problem</h2>
        <p className="text-lg text-muted-foreground">
          A focused AGENTS.md can't save the agent from a sprawling surrounding doc-base.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardDescription>Worst-performing module in Augment's study</CardDescription>
          <CardTitle className="text-5xl">~500K chars</CardTitle>
          <CardDescription>of surrounding documentation (37 related docs)</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Removing AGENTS.md barely changed agent behavior — the agent kept finding and reading the sprawl.
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <p className="text-sm">
            <span className="font-medium">Practical rule:</span> no more than 10–15 references in a single
            AGENTS.md, and audit what else lives nearby.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export function Slide16() {
  const items: [string, string][] = [
    ["The kitchen sink", "400+ lines, every preference the team ever had, contradictions in three places."],
    ["The personality file", '"You are a 10x engineer. Be helpful. Be concise."'],
    ["The linter in markdown", '"Use 2 spaces. Single quotes. No trailing commas." Your formatter already does this.'],
    ["The aspirational file", "Rules that don't match the actual codebase."],
    ["The architecture-overview trap", "Long prose that pulls the agent into exploration mode."],
    ["The wall of warnings", '30+ "don\'ts" with no "dos."'],
    ["One mega-file for a monorepo", "Should be scoped to subdirectories."],
    ["Auto-generated and never read", "Likely worse than no file at all."],
    ["Documenting old patterns for new work", "AGENTS.md will actively steer the agent toward the old pattern."],
  ];
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="secondary">§ 13</Badge>
        <h2 className="text-3xl font-semibold">Anti-patterns</h2>
        <p className="text-lg text-muted-foreground">Recognize these in your own file and excise them.</p>
      </div>
      <Card>
        <CardContent>
          <Accordion type="single" collapsible>
            {items.map(([title, body], i) => (
              <AccordionItem key={i} value={`ap-${i}`}>
                <AccordionTrigger>{title}</AccordionTrigger>
                <AccordionContent>{body}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}

export function Slide17() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="secondary">§ 14</Badge>
        <h2 className="text-3xl font-semibold">Diagnostic — pick patterns by failure mode</h2>
        <p className="text-lg text-muted-foreground">
          Match the symptom to the pattern. Don't reach for the same hammer every time.
        </p>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>If you want to improve...</TableHead>
                <TableHead>Use this pattern</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>Reuse of existing code</TableCell>
                <TableCell>A few clear snippets from production code (§3.4)</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Adherence to established conventions</TableCell>
                <TableCell>Decision tables for component/library choices (§3.3)</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Proper wiring of multi-step features</TableCell>
                <TableCell>Procedural numbered workflow (§3.2)</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Handling of specific gotchas</TableCell>
                <TableCell>A "don't" paired with a "do" (§3.5)</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Context rot / overexploration</TableCell>
                <TableCell>Progressive disclosure into reference files (§3.1)</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Context rot / overexploration</TableCell>
                <TableCell>Clear scope for each reference file; no deeper</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Context rot / overexploration</TableCell>
                <TableCell>Strip anything not directly relevant to the surrounding code</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export function SlideClosing() {
  const links = [
    {
      title: 'Augment Code — "A good AGENTS.md is a model upgrade. A bad one is worse than no docs at all."',
      desc: "Empirical study on AuggieBench; source of the quantitative findings.",
      url: "https://www.augmentcode.com/blog/how-to-write-good-agents-dot-md-files",
    },
    {
      title: "AGENTS.md spec & rationale",
      desc: "The cross-tool standard.",
      url: "https://agents.md/",
    },
    {
      title: "OpenAI Codex — AGENTS.md guide",
      desc: "Codex-specific conventions.",
      url: "https://developers.openai.com/codex/guides/agents-md",
    },
    {
      title: "Factory — AGENTS.md docs",
      desc: "Factory CLI configuration.",
      url: "https://docs.factory.ai/cli/configuration/agents-md",
    },
    {
      title: 'HumanLayer — "Writing a good CLAUDE.md"',
      desc: "Context-engineering perspective on instruction budgets.",
      url: null as string | null,
    },
  ];
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="secondary">§ Closing</Badge>
        <h2 className="text-3xl font-semibold">Further reading</h2>
        <p className="text-lg text-muted-foreground">
          Less is more. Don't restate what tools enforce. Match the pattern to the failure mode.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {links.map((l, i) => (
          <Card key={i}>
            <CardHeader>
              <CardTitle className="text-base">{l.title}</CardTitle>
              <CardDescription>{l.desc}</CardDescription>
            </CardHeader>
            {l.url && (
              <CardFooter>
                <a href={l.url} target="_blank" rel="noreferrer" className="text-sm underline">
                  {l.url}
                </a>
              </CardFooter>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
