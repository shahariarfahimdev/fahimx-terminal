import { useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { allCommands, relatedCommands } from "@fahimx/command-atlas";
import type { CommandEntry, ShellKind } from "@fahimx/shared-types";
import { useAppStore } from "../store";
import {
  GraduationCap, Play, Copy, Check, X, ChevronLeft, ChevronRight, Shuffle,
  BookOpenCheck, AlertTriangle, Star, ArrowRight,
} from "lucide-react";

const RISK_STYLE: Record<string, string> = {
  safe: "bg-success/15 text-success",
  caution: "bg-warning/15 text-warning",
  destructive: "bg-danger/15 text-danger",
  critical: "bg-danger/25 text-danger",
};

const FILTERS = [
  { id: "all", label: "All" },
  { id: "powershell", label: "PowerShell" },
  { id: "cmd", label: "CMD" },
  { id: "bash", label: "Bash / Linux" },
  { id: "git", label: "Git" },
  { id: "python", label: "Python" },
  { id: "docker", label: "Docker" },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

function matchesFilter(c: CommandEntry, f: FilterId): boolean {
  switch (f) {
    case "all": return true;
    case "powershell": return c.shells.includes("powershell") || c.shells.includes("pwsh");
    case "cmd": return c.shells.includes("cmd");
    case "bash": return c.shells.some((s) => ["bash", "zsh", "fish", "wsl"].includes(s));
    case "git": return c.category === "git" || c.name.startsWith("git");
    case "python": return /python|pip|pytest/i.test(c.name);
    case "docker": return /^docker\b/i.test(c.name);
  }
}

function letterOf(name: string): string {
  const ch = name.trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(ch) ? ch : "#";
}

export function KnowledgePage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterId>("all");
  const [teachingId, setTeachingId] = useState<string | null>(null);
  const learned = useAppStore((s) => s.learnedCommands);
  const favorites = useAppStore((s) => s.favorites);

  const commands = useMemo(() => {
    const all = allCommands().filter((c) => matchesFilter(c, filter));
    const q = query.trim().toLowerCase();
    const filtered = q
      ? all.filter((c) =>
          c.name.toLowerCase().includes(q) ||
          c.purpose.toLowerCase().includes(q) ||
          (c.aliases ?? []).some((a) => a.toLowerCase().includes(q)))
      : all;
    return [...filtered].sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  }, [query, filter]);

  const groups = useMemo(() => {
    const map = new Map<string, CommandEntry[]>();
    for (const c of commands) {
      const l = letterOf(c.name);
      if (!map.has(l)) map.set(l, []);
      map.get(l)!.push(c);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [commands]);

  const teaching = teachingId ? allCommands().find((c) => c.id === teachingId) ?? null : null;
  const teachIndex = teaching ? commands.findIndex((c) => c.id === teaching.id) : -1;

  const learnedCount = learned.length;
  const totalCount = allCommands().length;
  const pct = Math.round((learnedCount / totalCount) * 100);

  function teachRandom() {
    const pool = commands.filter((c) => !learned.includes(c.id));
    const pick = (pool.length ? pool : commands)[Math.floor(Math.random() * (pool.length ? pool.length : commands.length))];
    if (pick) setTeachingId(pick.id);
  }

  return (
    <div className="flex h-full">
      {/* A–Z index */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-b border-border bg-surface px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold tracking-tight">Knowledge</h1>
              <p className="text-sm text-text-dim">
                Every command, A to Z — press <span className="mono text-accent">Teach</span> on any entry for a step-by-step lesson.
              </p>
            </div>
            <button
              onClick={teachRandom}
              className="flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-medium text-bg hover:opacity-90"
            >
              <Shuffle size={15} /> Teach me a random command
            </button>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-alt">
              <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-xs text-text-dim">{learnedCount}/{totalCount} learned · {pct}%</span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter commands…"
              className="h-8 w-56 rounded-md border border-border bg-bg px-3 text-sm outline-none focus:border-accent"
              aria-label="Filter knowledge commands"
            />
            <div className="flex flex-wrap gap-1">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className={`rounded-full border px-2.5 py-1 text-xs ${
                    filter === f.id ? "border-accent bg-accent/15 text-accent" : "border-border text-text-dim hover:text-text"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {groups.map(([letter, items]) => (
            <section key={letter} className="mb-5">
              <h2 className="mono mb-2 text-lg font-bold text-accent">{letter}</h2>
              <ul className="divide-y divide-border/60 rounded-lg border border-border bg-surface">
                {items.map((c) => (
                  <li key={c.id} className="flex items-center gap-3 px-3 py-2 hover:bg-surface-alt/60">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="mono text-sm font-medium text-text">{c.name}</span>
                        {favorites.includes(c.id) && <Star size={11} className="fill-warning text-warning" />}
                        {learned.includes(c.id) && <BookOpenCheck size={13} className="text-success" />}
                        <span className={`rounded px-1.5 py-0.5 text-[9px] font-medium uppercase ${RISK_STYLE[c.risk]}`}>{c.risk}</span>
                        <span className="hidden rounded bg-surface-alt px-1.5 py-0.5 text-[9px] uppercase text-text-dim sm:inline">{c.difficulty}</span>
                        <span className="hidden rounded bg-surface-alt px-1.5 py-0.5 text-[9px] text-text-dim md:inline">{c.shells.slice(0, 3).join(", ")}{c.shells.length > 3 ? "…" : ""}</span>
                      </div>
                      <p className="truncate text-xs text-text-dim">{c.purpose}</p>
                    </div>
                    <button
                      onClick={() => setTeachingId(c.id)}
                      className="flex shrink-0 items-center gap-1.5 rounded-md border border-accent/40 bg-accent/10 px-2.5 py-1.5 text-xs font-medium text-accent hover:bg-accent/20"
                    >
                      <GraduationCap size={13} /> Teach
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {commands.length === 0 && (
            <p className="py-10 text-center text-sm text-text-dim">No commands match your filter.</p>
          )}
        </div>
      </div>

      {/* Lesson drawer */}
      {teaching && (
        <LessonDrawer
          entry={teaching}
          index={teachIndex}
          total={commands.length}
          learned={learned.includes(teaching.id)}
          onClose={() => setTeachingId(null)}
          onPrev={teachIndex > 0 ? () => setTeachingId(commands[teachIndex - 1].id) : undefined}
          onNext={teachIndex >= 0 && teachIndex < commands.length - 1 ? () => setTeachingId(commands[teachIndex + 1].id) : undefined}
          onTeach={(id) => setTeachingId(id)}
          onLearned={() => useAppStore.getState().markCommandLearned(teaching.id)}
        />
      )}
    </div>
  );
}

function LessonDrawer({
  entry, index, total, learned, onClose, onPrev, onNext, onTeach, onLearned,
}: {
  entry: CommandEntry;
  index: number;
  total: number;
  learned: boolean;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onTeach: (id: string) => void;
  onLearned: () => void;
}) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState<string | null>(null);
  const rel = relatedCommands(entry);
  const favorites = useAppStore((s) => s.favorites);
  const toggleFav = useAppStore((s) => s.toggleFavorite);

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1200);
  };

  const tryInSandbox = (cmd: string) => navigate(`/terminal?run=${encodeURIComponent(cmd)}`);

  return (
    <div className="flex w-[560px] shrink-0 flex-col border-l border-border bg-surface max-lg:absolute max-lg:inset-y-0 max-lg:right-0 max-lg:z-40 max-lg:shadow-2xl">
      {/* Header */}
      <div className="border-b border-border p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="mono truncate text-xl font-bold text-accent">{entry.name}</h2>
              {learned && <BookOpenCheck size={16} className="shrink-0 text-success" />}
            </div>
            <p className="mt-1 text-sm text-text-dim">{entry.purpose}</p>
          </div>
          <button onClick={onClose} className="rounded p-1 text-text-dim hover:text-text" aria-label="Close lesson">
            <X size={18} />
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5 text-[10px]">
          <span className={`rounded px-1.5 py-0.5 font-medium uppercase ${RISK_STYLE[entry.risk]}`}>{entry.risk}</span>
          <span className="rounded bg-surface-alt px-1.5 py-0.5 uppercase text-text-dim">{entry.difficulty}</span>
          <span className="rounded bg-surface-alt px-1.5 py-0.5 text-text-dim">{entry.category}</span>
          {entry.shells.map((s: ShellKind) => <span key={s} className="rounded bg-surface-alt px-1.5 py-0.5 text-text-dim">{s}</span>)}
        </div>
        {index >= 0 && <p className="mt-2 text-[11px] text-text-dim">Command {index + 1} of {total} in this view</p>}
      </div>

      {/* Lesson body */}
      <div className="flex-1 overflow-y-auto p-4">
        <LessonStep n={1} title="What it does">
          <p className="text-sm text-text-dim">{entry.purpose}</p>
          {entry.prerequisites && entry.prerequisites.length > 0 && (
            <p className="mt-2 text-xs text-text-dim">
              <span className="font-medium text-warning">Before you start:</span> {entry.prerequisites.join(" · ")}
            </p>
          )}
        </LessonStep>

        <LessonStep n={2} title="Syntax">
          <div className="rounded-md border border-border bg-bg p-3">
            <code className="mono block text-sm text-accent">{entry.syntax}</code>
          </div>
          <p className="mt-1.5 text-xs text-text-dim">
            Type it exactly as shown in {entry.shells.slice(0, 3).join(", ")}{entry.shells.length > 3 ? "…" : ""}.
            Replace anything in <span className="mono text-warning">ALL-CAPS</span> or &lt;angle brackets&gt; with your own values.
          </p>
        </LessonStep>

        <LessonStep n={3} title={`Examples (${entry.examples.length})`}>
          <div className="space-y-3">
            {entry.examples.map((ex, i) => (
              <div key={i} className="rounded-md border border-border bg-bg p-3">
                <code className="mono block text-sm text-accent">{ex.command}</code>
                <p className="mt-1 text-sm text-text-dim">{ex.description}</p>
                {ex.output && <pre className="mono mt-2 overflow-x-auto rounded bg-surface-alt p-2 text-xs text-text-dim">{ex.output}</pre>}
                <div className="mt-2 flex gap-2">
                  <button onClick={() => copy(ex.command, `ex${i}`)} className="flex items-center gap-1 rounded border border-border px-2 py-1 text-xs text-text-dim hover:text-text">
                    {copied === `ex${i}` ? <Check size={11} className="text-success" /> : <Copy size={11} />} Copy
                  </button>
                  <button onClick={() => tryInSandbox(ex.command)} className="flex items-center gap-1 rounded border border-accent/40 bg-accent/10 px-2 py-1 text-xs text-accent hover:bg-accent/20">
                    <Play size={11} /> Try in sandbox
                  </button>
                </div>
              </div>
            ))}
          </div>
        </LessonStep>

        {entry.flags && entry.flags.length > 0 && (
          <LessonStep n={4} title="Flags & options">
            <table className="w-full text-sm">
              <tbody>
                {entry.flags.map((f) => (
                  <tr key={f.flag} className="border-b border-border/50">
                    <td className="mono py-1.5 pr-4 align-top text-accent">{f.flag}</td>
                    <td className="py-1.5 text-text-dim">{f.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </LessonStep>
        )}

        {entry.equivalents && entry.equivalents.length > 0 && (
          <LessonStep n={5} title="Same task in other shells">
            <div className="space-y-1.5">
              {entry.equivalents.map((e, i) => (
                <div key={i} className="rounded-md border border-border bg-bg p-2.5 text-sm">
                  <span className="mono text-accent">{e.command}</span>
                  <span className="ml-2 text-xs text-text-dim">({e.shell}{e.note ? ` — ${e.note}` : ""})</span>
                </div>
              ))}
            </div>
          </LessonStep>
        )}

        {entry.commonErrors && entry.commonErrors.length > 0 && (
          <LessonStep n={6} title="Common mistakes">
            <div className="space-y-2">
              {entry.commonErrors.map((e, i) => (
                <div key={i} className="flex gap-2 rounded-md border border-warning/30 bg-warning/5 p-2.5 text-sm">
                  <AlertTriangle size={14} className="mt-0.5 shrink-0 text-warning" />
                  <div><span className="mono text-warning">{e.error}</span><br /><span className="text-text-dim">Fix: {e.fix}</span></div>
                </div>
              ))}
            </div>
          </LessonStep>
        )}

        {rel.length > 0 && (
          <LessonStep n={7} title="Keep learning">
            <div className="flex flex-wrap gap-2">
              {rel.map((r) => (
                <button key={r.id} onClick={() => onTeach(r.id)} className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-sm text-text-dim hover:border-accent/50 hover:text-text">
                  <span className="mono text-accent">{r.name}</span><ArrowRight size={12} />
                </button>
              ))}
            </div>
          </LessonStep>
        )}

        <p className="mt-4 text-[10px] text-text-dim">
          Source: {entry.source ? <a className="text-accent underline" href={entry.source} target="_blank" rel="noreferrer">official docs</a> : "community-verified"} · Reviewed {entry.lastReviewed}
        </p>
      </div>

      {/* Footer actions */}
      <div className="space-y-2 border-t border-border p-4">
        <div className="flex gap-2">
          <button onClick={onPrev} disabled={!onPrev} className="flex flex-1 items-center justify-center gap-1 rounded-md border border-border px-3 py-2 text-sm disabled:opacity-40">
            <ChevronLeft size={15} /> Prev
          </button>
          <button onClick={onNext} disabled={!onNext} className="flex flex-1 items-center justify-center gap-1 rounded-md border border-border px-3 py-2 text-sm disabled:opacity-40">
            Next <ChevronRight size={15} />
          </button>
          <button
            onClick={() => { copy(entry.examples[0]?.command ?? entry.syntax, "main"); }}
            className="flex items-center gap-1 rounded-md border border-border px-3 py-2 text-sm"
          >
            {copied === "main" ? <Check size={14} className="text-success" /> : <Copy size={14} />} Copy
          </button>
          <button
            onClick={() => toggleFav(entry.id)}
            className={`rounded-md border border-border px-3 py-2 ${favorites.includes(entry.id) ? "text-warning" : "text-text-dim"}`}
            aria-label="Favorite"
          >
            <Star size={15} className={favorites.includes(entry.id) ? "fill-warning" : ""} />
          </button>
        </div>
        {entry.examples[0] && (
          <button
            onClick={() => tryInSandbox(entry.examples[0].command)}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-medium text-bg hover:opacity-90"
          >
            <Play size={14} /> Practice first example in sandbox
          </button>
        )}
        <button
          onClick={onLearned}
          disabled={learned}
          className={`flex w-full items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium ${
            learned ? "border-success/40 bg-success/10 text-success" : "border-accent/40 bg-accent/10 text-accent hover:bg-accent/20"
          }`}
        >
          <GraduationCap size={15} /> {learned ? "Learned — +10 XP earned" : "Mark as learned (+10 XP)"}
        </button>
        <button
          onClick={() => navigate(`/atlas?q=${encodeURIComponent(entry.name)}`)}
          className="w-full text-center text-xs text-text-dim underline hover:text-text"
        >
          Open full reference in Atlas
        </button>
      </div>
    </div>
  );
}

function LessonStep({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="mb-5">
      <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-text-dim">
        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-accent/15 text-[9px] text-accent">{n}</span>
        {title}
      </h3>
      {children}
    </section>
  );
}
