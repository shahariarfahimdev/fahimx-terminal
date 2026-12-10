import { useRef, useState } from "react";
import { createSession, runSandboxCommand, type SandboxSession } from "@fahimx/command-academy";
import { dir, file } from "@fahimx/virtual-filesystem";
import type { LabState } from "@fahimx/shared-types";
import { Terminal } from "../components/Terminal";
import { useAppStore } from "../store";
import { Lightbulb, RotateCcw, CheckCircle2, XCircle, Eye } from "lucide-react";

interface Lab {
  id: string;
  title: string;
  description: string;
  difficulty: "beginner" | "intermediate";
  prompt: string;
  initial: LabState;
  goal: string;
  validate: (s: SandboxSession) => { passed: boolean; message: string };
  hints: string[];
}

const labs: Lab[] = [
  {
    id: "fs-basics",
    title: "Filesystem Basics",
    description: "Create folders, write a file, and navigate to it.",
    difficulty: "beginner",
    prompt: "Create a directory named 'project', create a file 'project/app.txt' containing 'hello', and move into 'project'.",
    goal: "cwd = /home/user/project, project/app.txt exists with content 'hello'",
    initial: { cwd: "/home/user", fs: dir({ home: dir({ user: dir() }) }) },
    validate: (s) => {
      const cwdOk = s.state.cwd === "/home/user/project";
      const file = s.state.fs.children?.home?.children?.user?.children?.project?.children?.["app.txt"];
      const fileOk = file?.type === "file" && (file.content ?? "").includes("hello");
      return cwdOk && fileOk
        ? { passed: true, message: "Lab complete!" }
        : { passed: false, message: `cwd=${s.state.cwd}; file ${fileOk ? "OK" : "missing/wrong"}` };
    },
    hints: ["mkdir project", "echo hello > project/app.txt", "cd project — or chain with &&"],
  },
  {
    id: "git-workflow",
    title: "Git Commit Workflow",
    description: "Practice the add → commit → log loop in a simulated repo.",
    difficulty: "beginner",
    prompt: "Initialize a git repo, stage everything, and commit with the message 'first commit'. Then show the log.",
    goal: "git history contains 'first commit'",
    initial: { cwd: "/home/user/repo", fs: dir({ home: dir({ user: dir({ repo: dir() }) }) }) },
    validate: (s) =>
      s.gitCommitted.some((m) => m.includes("first commit"))
        ? { passed: true, message: "Lab complete!" }
        : { passed: false, message: "No commit with 'first commit' yet." },
    hints: ["git init", "git add .", "git commit -m \"first commit\"", "git log"],
  },
  {
    id: "organize",
    title: "Organize Downloads",
    description: "Sort files into folders by extension.",
    difficulty: "intermediate",
    prompt: "You have loose files in /home/user/downloads. Create 'images' and 'docs' folders and move logo.png into images/ and readme.md into docs/.",
    goal: "files moved into the right folders",
    initial: {
      cwd: "/home/user/downloads",
      fs: dir({
        home: dir({
          user: dir({
            downloads: dir({
              "logo.png": file("PNG"),
              "readme.md": file("# hi"),
              "song.mp3": file("MP3"),
            }),
          }),
        }),
      }),
    },
    validate: (s) => {
      const dl = s.state.fs.children?.home?.children?.user?.children?.downloads;
      const img = dl?.children?.images?.children?.["logo.png"];
      const doc = dl?.children?.docs?.children?.["readme.md"];
      const pngGone = !dl?.children?.["logo.png"];
      const mdGone = !dl?.children?.["readme.md"];
      const ok = img && doc && pngGone && mdGone;
      return ok
        ? { passed: true, message: "Lab complete!" }
        : { passed: false, message: "Files not moved correctly yet." };
    },
    hints: ["mkdir images docs", "mv logo.png images/", "mv readme.md docs/"],
  },
];

export function LabsPage() {
  const [active, setActive] = useState<Lab | null>(null);
  const addXp = useAppStore((s) => s.addXp);

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Developer Labs</h1>
        <p className="text-sm text-text-dim">
          Guided challenges in a simulated environment. We validate the resulting state — equivalent solutions are accepted.
        </p>
      </header>

      {!active && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {labs.map((l) => (
            <button
              key={l.id}
              onClick={() => setActive(l)}
              className="rounded-lg border border-border bg-surface p-5 text-left transition-colors hover:border-accent/50"
            >
              <div className="mb-1 flex items-center gap-2">
                <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium uppercase ${l.difficulty === "beginner" ? "bg-success/15 text-success" : "bg-warning/15 text-warning"}`}>
                  {l.difficulty}
                </span>
              </div>
              <h2 className="mb-1 font-semibold">{l.title}</h2>
              <p className="text-sm text-text-dim">{l.description}</p>
            </button>
          ))}
        </div>
      )}

      {active && <LabRunner lab={active} onExit={() => setActive(null)} onSolved={() => addXp(30)} />}
    </div>
  );
}

function LabRunner({ lab, onExit, onSolved }: { lab: Lab; onExit: () => void; onSolved: () => void }) {
  const sessionRef = useRef<SandboxSession>(createSession(lab.initial));
  const [termKey, setTermKey] = useState(0);
  const [result, setResult] = useState<{ passed: boolean; message: string } | null>(null);
  const [hintIdx, setHintIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);

  function check() {
    const r = lab.validate(sessionRef.current);
    setResult(r);
    if (r.passed) onSolved();
  }

  function reset() {
    sessionRef.current = createSession(lab.initial);
    setTermKey((k) => k + 1);
    setResult(null);
    setHintIdx(0);
    setRevealed(false);
  }

  return (
    <div>
      <button onClick={onExit} className="mb-3 text-sm text-text-dim hover:text-text">← All labs</button>
      <div className="mb-4 rounded-lg border border-border bg-surface p-4">
        <h2 className="mb-1 font-semibold">{lab.title}</h2>
        <p className="mb-2 text-sm text-text-dim">{lab.prompt}</p>
        <p className="text-xs text-text-dim">Goal: {lab.goal}</p>
      </div>

      <div className="mb-3 h-72 overflow-hidden rounded-lg border border-border">
        <Terminal key={termKey} session={sessionRef.current} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button onClick={check} className="flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-bg">
          <CheckCircle2 size={14} /> Check solution
        </button>
        <button onClick={reset} className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm text-text-dim">
          <RotateCcw size={13} /> Reset
        </button>
        <button
          onClick={() => setHintIdx((i) => Math.min(i + 1, lab.hints.length - 1))}
          disabled={hintIdx >= lab.hints.length - 1}
          className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm text-text-dim disabled:opacity-40"
        >
          <Lightbulb size={13} /> Hint {hintIdx + 1}/{lab.hints.length}
        </button>
        <button onClick={() => setRevealed(true)} className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm text-text-dim">
          <Eye size={13} /> Reveal answer
        </button>
      </div>

      {hintIdx > 0 && !revealed && (
        <p className="mt-2 rounded-md bg-bg p-2 text-sm text-warning">Hint: {lab.hints[hintIdx]}</p>
      )}
      {revealed && (
        <p className="mono mt-2 rounded-md bg-bg p-2 text-sm text-accent">{lab.hints[lab.hints.length - 1]}</p>
      )}
      {result && (
        <p className={`mt-2 flex items-center gap-1.5 text-sm ${result.passed ? "text-success" : "text-danger"}`}>
          {result.passed ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
          {result.message}
        </p>
      )}
      <p className="mt-4 text-[11px] text-text-dim">
        This is a simulated filesystem — nothing touches your real disk. State-based validation accepts any correct sequence.
      </p>
    </div>
  );
}
