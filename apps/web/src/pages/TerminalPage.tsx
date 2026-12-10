import { useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Terminal } from "../components/Terminal";
import { NativeTerminal } from "../components/NativeTerminal";
import type { TerminalHandle } from "../components/Terminal";
import { Sparkles, Send, ShieldAlert, Play, Copy, Check, Monitor, FlaskConical } from "lucide-react";
import { offlineProvider, type AIContext } from "@fahimx/ai-engine";
import type { AICommandCard } from "@fahimx/shared-types";
import { classifyCommand } from "@fahimx/safety-engine";
import { useAppStore } from "../store";
import { getBridge } from "../native";

export function TerminalPage() {
  const handleRef = useRef<TerminalHandle | null>(null);
  const [aiInput, setAiInput] = useState("");
  const [card, setCard] = useState<AICommandCard | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState<"sandbox" | "native">("sandbox");
  const [params] = useSearchParams();
  const pendingRun = useRef<string | null>(params.get("run"));
  const settings = useAppStore((s) => s.settings);
  const isDesktop = getBridge() !== null;

  const ctx: AIContext = { shell: "sandbox", os: "web", experience: settings.experience };

  async function ask() {
    if (!aiInput.trim() || loading) return;
    setLoading(true);
    setCard(null);
    try {
      const result = await offlineProvider.generateCommand(aiInput, ctx);
      setCard(result);
    } finally {
      setLoading(false);
    }
  }

  function runCardCommand(cmd: string) {
    const risk = classifyCommand(cmd, "sandbox");
    if (risk.requiresConfirmation) {
      const ok = window.confirm(`Risk: ${risk.level.toUpperCase()}\n${risk.reasons.join("; ")}\n\nRun "${cmd}" in the sandbox?`);
      if (!ok) return;
    }
    handleRef.current?.runCommand(cmd);
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-2">
        <div className="flex items-center gap-3">
          {isDesktop && (
            <div className="flex rounded-md border border-border p-0.5" role="tablist" aria-label="Terminal mode">
              <button
                role="tab" aria-selected={mode === "sandbox"}
                onClick={() => setMode("sandbox")}
                className={`flex items-center gap-1 rounded px-2 py-1 text-xs ${mode === "sandbox" ? "bg-accent/15 text-accent" : "text-text-dim"}`}
              >
                <FlaskConical size={12} /> Sandbox
              </button>
              <button
                role="tab" aria-selected={mode === "native"}
                onClick={() => setMode("native")}
                className={`flex items-center gap-1 rounded px-2 py-1 text-xs ${mode === "native" ? "bg-accent/15 text-accent" : "text-text-dim"}`}
              >
                <Monitor size={12} /> Native shell
              </button>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm">
            <span className={`inline-block h-2 w-2 rounded-full ${mode === "native" ? "bg-danger" : "bg-warning"}`} />
            <span className="font-medium">{mode === "native" ? "Native Terminal" : "Sandbox Terminal"}</span>
            <span className="text-xs text-text-dim">
              {mode === "native" ? "real shell via Electron + node-pty" : "simulated — cannot touch your real system"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-text-dim">
          <ShieldAlert size={14} className="text-warning" />
          {mode === "native" ? "Commands execute on your real OS — review before running" : "Commands run in a virtual filesystem"}
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        <div className="min-w-0 flex-1 bg-[#0a0c0f]">
          {mode === "sandbox" ? (
            <Terminal
              onReady={(h) => {
                handleRef.current = h;
                if (pendingRun.current) {
                  const cmd = pendingRun.current;
                  pendingRun.current = null;
                  setTimeout(() => handleRef.current?.runCommand(cmd), 300);
                }
              }}
              height="100%"
            />
          ) : (
            <NativeTerminal height="100%" />
          )}
        </div>

        <aside className="flex w-80 shrink-0 flex-col border-l border-border bg-surface">
          <div className="border-b border-border p-3">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
              <Sparkles size={15} className="text-accent" /> AI Command Assistant
              <span className="rounded bg-surface-alt px-1.5 py-0.5 text-[10px] text-text-dim">offline</span>
            </div>
            <div className="flex gap-2">
              <input
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && ask()}
                placeholder='Try "list all files including hidden"'
                className="h-8 flex-1 rounded-md border border-border bg-bg px-2 text-sm outline-none focus:border-accent"
              />
              <button
                onClick={ask}
                disabled={loading}
                className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-bg disabled:opacity-50"
                aria-label="Ask AI"
              >
                <Send size={14} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {loading && <p className="text-sm text-text-dim">Thinking…</p>}
            {!loading && !card && (
              <p className="text-sm text-text-dim">
                Describe what you want in plain language. The offline assistant matches your request
                against the Command Atlas and generates a safe command card. Prefix with <span className="mono">#</span> in a future build for inline generation.
              </p>
            )}
            {card && <CommandCardView card={card} onRun={runCardCommand} copied={copied} setCopied={setCopied} />}
          </div>
        </aside>
      </div>
    </div>
  );
}

function CommandCardView({ card, onRun, copied, setCopied }: { card: AICommandCard; onRun: (c: string) => void; copied: boolean; setCopied: (v: boolean) => void }) {
  const riskColor = card.riskLevel === "safe" ? "text-success" : card.riskLevel === "caution" ? "text-warning" : "text-danger";
  return (
    <div className="rounded-lg border border-border bg-bg p-3">
      <div className="mb-2 flex items-center justify-between">
        <code className="mono block truncate text-sm text-accent">{card.command}</code>
        <div className="flex gap-1">
          <button
            onClick={() => { navigator.clipboard.writeText(card.command); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
            className="rounded p-1 text-text-dim hover:text-text" aria-label="Copy command"
          >
            {copied ? <Check size={13} className="text-success" /> : <Copy size={13} />}
          </button>
          <button
            onClick={() => onRun(card.command)}
            className="flex items-center gap-1 rounded bg-accent/15 px-2 py-1 text-xs text-accent hover:bg-accent/25"
          >
            <Play size={11} /> Run
          </button>
        </div>
      </div>
      <p className="mb-2 text-sm text-text">{card.explanation}</p>
      <div className={`mb-2 text-xs font-medium uppercase ${riskColor}`}>Risk: {card.riskLevel} (verified locally)</div>
      {card.flags.length > 0 && (
        <div className="mb-2">
          <div className="mb-1 text-xs font-medium text-text-dim">Flags</div>
          <ul className="space-y-0.5 text-xs">
            {card.flags.map((f) => <li key={f.flag}><span className="mono text-accent">{f.flag}</span> — {f.description}</li>)}
          </ul>
        </div>
      )}
      {card.prerequisites.length > 0 && (
        <div className="mb-2 text-xs"><span className="text-text-dim">Requires:</span> {card.prerequisites.join(", ")}</div>
      )}
      {card.possibleSideEffects.length > 0 && (
        <div className="mb-2 rounded border border-warning/30 bg-warning/10 p-2 text-xs text-warning">
          <strong>Side effects:</strong> {card.possibleSideEffects.join("; ")}
        </div>
      )}
      {card.alternatives.length > 0 && (
        <div className="mb-2">
          <div className="mb-1 text-xs font-medium text-text-dim">Alternatives</div>
          {card.alternatives.map((a) => (
            <div key={a.command} className="text-xs"><span className="mono text-text">{a.command}</span> — {a.note}</div>
          ))}
        </div>
      )}
      {card.steps.length > 0 && (
        <div>
          <div className="mb-1 text-xs font-medium text-text-dim">Steps</div>
          <ol className="space-y-1">
            {card.steps.map((st) => (
              <li key={st.stepNumber} className="flex items-start gap-2 text-xs">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-surface-alt">{st.stepNumber}</span>
                <div>
                  <div className="font-medium">{st.title}</div>
                  <code className="mono text-text-dim">{st.command}</code>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
      <p className="mt-2 text-[10px] text-text-dim">AI output is untrusted — commands are risk-classified locally before running.</p>
    </div>
  );
}
