import { useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { searchCommands, relatedCommands, COMMAND_CATEGORIES, allCommands } from "@fahimx/command-atlas";
import { useAppStore } from "../store";
import { Star, Copy, Check, ChevronRight, AlertTriangle } from "lucide-react";

const RISK_STYLE: Record<string, string> = {
  safe: "bg-success/15 text-success",
  caution: "bg-warning/15 text-warning",
  destructive: "bg-danger/15 text-danger",
  critical: "bg-danger/25 text-danger",
};

export function AtlasPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const [query, setQuery] = useState(q);
  const [shell, setShell] = useState("any");
  const [category, setCategory] = useState("any");
  const [difficulty, setDifficulty] = useState("any");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const favorites = useAppStore((s) => s.favorites);
  const toggleFav = useAppStore((s) => s.toggleFavorite);

  const results = useMemo(
    () => searchCommands(query || q, { shell, category, difficulty }),
    [query, q, shell, category, difficulty]
  );

  const selected = selectedId ? allCommands().find((c) => c.id === selectedId) : results[0];

  return (
    <div className="flex h-full">
      <div className="flex w-80 shrink-0 flex-col border-r border-border">
        <div className="space-y-2 border-b border-border p-3">
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setParams({}); }}
            placeholder="Search commands…"
            className="h-9 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:border-accent"
            aria-label="Search commands"
          />
          <div className="grid grid-cols-3 gap-1.5">
            <select value={shell} onChange={(e) => setShell(e.target.value)} className="h-8 rounded border border-border bg-bg px-1 text-xs" aria-label="Filter by shell">
              <option value="any">Any shell</option>
              <option value="bash">Bash</option>
              <option value="powershell">PowerShell</option>
              <option value="cmd">CMD</option>
            </select>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-8 rounded border border-border bg-bg px-1 text-xs" aria-label="Filter by category">
              <option value="any">Any category</option>
              {COMMAND_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="h-8 rounded border border-border bg-bg px-1 text-xs" aria-label="Filter by difficulty">
              <option value="any">Any level</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>
        <ul className="flex-1 overflow-y-auto">
          {results.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => setSelectedId(c.id)}
                className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-surface-alt ${
                  selected?.id === c.id ? "bg-surface-alt" : ""
                }`}
              >
                <span className="mono truncate text-accent">{c.name}</span>
                {favorites.includes(c.id) && <Star size={11} className="shrink-0 fill-warning text-warning" />}
                <span className={`ml-auto shrink-0 rounded px-1 py-0.5 text-[9px] uppercase ${RISK_STYLE[c.risk]}`}>{c.risk}</span>
              </button>
            </li>
          ))}
          {results.length === 0 && <li className="p-4 text-sm text-text-dim">No commands found.</li>}
        </ul>
        <div className="border-t border-border px-3 py-2 text-[11px] text-text-dim">{results.length} commands</div>
      </div>

      <div className="min-w-0 flex-1 overflow-y-auto p-6">
        {selected ? <EntryDetail entry={selected} onToggleFav={() => toggleFav(selected.id)} isFav={favorites.includes(selected.id)} /> : (
          <p className="text-text-dim">Select a command to see its reference.</p>
        )}
      </div>
    </div>
  );
}

function EntryDetail({ entry, onToggleFav, isFav }: { entry: ReturnType<typeof allCommands>[number]; onToggleFav: () => void; isFav: boolean }) {
  const [copied, setCopied] = useState(false);
  const rel = relatedCommands(entry);
  const navigate = useNavigate();

  return (
    <article className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="mono text-2xl font-bold text-accent">{entry.name}</h1>
          <p className="mt-1 text-text-dim">{entry.purpose}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={onToggleFav} aria-label="Favorite" className={`rounded-md border border-border p-2 ${isFav ? "text-warning" : "text-text-dim"}`}>
            <Star size={16} className={isFav ? "fill-warning" : ""} />
          </button>
          <button
            onClick={() => { navigator.clipboard.writeText(entry.examples[0]?.command ?? entry.syntax); setCopied(true); setTimeout(() => setCopied(false), 1200); }}
            className="flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-sm"
          >
            {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />} Copy example
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5 text-[11px]">
        <span className={`rounded px-1.5 py-0.5 font-medium uppercase ${RISK_STYLE[entry.risk]}`}>risk: {entry.risk}</span>
        <span className="rounded bg-surface-alt px-1.5 py-0.5 text-text-dim">{entry.difficulty}</span>
        <span className="rounded bg-surface-alt px-1.5 py-0.5 text-text-dim">{entry.category}</span>
        {entry.shells.map((s) => <span key={s} className="rounded bg-surface-alt px-1.5 py-0.5 text-text-dim">{s}</span>)}
        {entry.platforms.map((p) => <span key={p} className="rounded bg-surface-alt px-1.5 py-0.5 text-text-dim">{p}</span>)}
      </div>

      <Section title="Syntax"><code className="mono text-sm text-accent">{entry.syntax}</code></Section>

      {entry.prerequisites && entry.prerequisites.length > 0 && (
        <Section title="Prerequisites"><ul className="list-inside list-disc text-sm text-text-dim">{entry.prerequisites.map((p) => <li key={p}>{p}</li>)}</ul></Section>
      )}

      <Section title="Examples">
        <div className="space-y-3">
          {entry.examples.map((ex, i) => (
            <div key={i} className="rounded-md border border-border bg-bg p-3">
              <code className="mono block text-sm text-accent">{ex.command}</code>
              <p className="mt-1 text-sm text-text-dim">{ex.description}</p>
              {ex.output && <pre className="mono mt-2 overflow-x-auto text-xs text-text-dim">{ex.output}</pre>}
            </div>
          ))}
        </div>
      </Section>

      {entry.flags && entry.flags.length > 0 && (
        <Section title="Flags & options">
          <table className="w-full text-sm">
            <tbody>
              {entry.flags.map((f) => (
                <tr key={f.flag} className="border-b border-border/50">
                  <td className="mono py-1.5 pr-4 text-accent">{f.flag}</td>
                  <td className="py-1.5 text-text-dim">{f.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
      )}

      {entry.equivalents && entry.equivalents.length > 0 && (
        <Section title="Equivalents in other shells">
          <div className="space-y-1.5">
            {entry.equivalents.map((e, i) => (
              <div key={i} className="rounded-md border border-border bg-bg p-2.5 text-sm">
                <span className="mono text-accent">{e.command}</span>
                <span className="ml-2 text-xs text-text-dim">({e.shell}{e.note ? ` — ${e.note}` : ""})</span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {entry.commonErrors && entry.commonErrors.length > 0 && (
        <Section title="Common errors">
          <div className="space-y-2">
            {entry.commonErrors.map((e, i) => (
              <div key={i} className="flex gap-2 rounded-md border border-warning/30 bg-warning/5 p-2.5 text-sm">
                <AlertTriangle size={14} className="mt-0.5 shrink-0 text-warning" />
                <div><span className="mono text-warning">{e.error}</span><br /><span className="text-text-dim">Fix: {e.fix}</span></div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {rel.length > 0 && (
        <Section title="Related commands">
          <div className="flex flex-wrap gap-2">
            {rel.map((r) => (
              <button key={r.id} onClick={() => navigate(`/atlas?q=${encodeURIComponent(r.name)}`)} className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-sm text-text-dim hover:border-accent/50 hover:text-text">
                <span className="mono text-accent">{r.name}</span><ChevronRight size={12} />
              </button>
            ))}
          </div>
        </Section>
      )}

      <p className="mt-6 text-xs text-text-dim">
        Source: {entry.source ? <a className="text-accent underline" href={entry.source} target="_blank" rel="noreferrer">official docs</a> : "community-verified"} · Last reviewed {entry.lastReviewed}
      </p>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-5">
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-text-dim">{title}</h2>
      {children}
    </section>
  );
}
