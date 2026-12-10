import { useEffect, useState } from "react";
import { getBridge, type SystemInfo, type ToolInfo, type ShellOption } from "../native";
import { RefreshCw, CheckCircle2, XCircle, Monitor, TerminalSquare } from "lucide-react";

const CATEGORY_LABELS: Record<string, string> = {
  vcs: "Version control", runtime: "Runtimes", language: "Languages", build: "Build tools",
  cloud: "Cloud", database: "Databases", container: "Containers", shell: "Shells", other: "Other",
};

export function SystemPage() {
  const bridge = getBridge();
  const [info, setInfo] = useState<SystemInfo | null>(null);
  const [tools, setTools] = useState<ToolInfo[] | null>(null);
  const [shells, setShells] = useState<ShellOption[] | null>(null);
  const [scanning, setScanning] = useState(false);

  async function scan() {
    if (!bridge) return;
    setScanning(true);
    try {
      const [i, t, s] = await Promise.all([bridge.system.info(), bridge.system.discover(), bridge.system.shells()]);
      setInfo(i); setTools(t); setShells(s);
    } finally {
      setScanning(false);
    }
  }

  useEffect(() => { void scan(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [bridge]);

  if (!bridge) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <Monitor size={40} className="mx-auto mb-4 text-text-dim" />
        <h1 className="mb-2 text-xl font-bold">System Discovery</h1>
        <p className="text-sm text-text-dim">
          Live tool detection requires the FahimX desktop app — browsers cannot inspect your OS.
          In the web edition, use the Command Atlas and Cloud Center for reference instead.
        </p>
      </div>
    );
  }

  const grouped = new Map<string, ToolInfo[]>();
  for (const t of tools ?? []) {
    const arr = grouped.get(t.category) ?? [];
    arr.push(t);
    grouped.set(t.category, arr);
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">System Discovery</h1>
          <p className="text-sm text-text-dim">Detected tools on this machine. Discovery is read-only — FahimX never installs software automatically.</p>
        </div>
        <button onClick={scan} disabled={scanning} className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50">
          <RefreshCw size={14} className={scanning ? "animate-spin" : ""} /> {scanning ? "Scanning…" : "Rescan"}
        </button>
      </header>

      {info && (
        <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["OS", `${info.platform} ${info.release}`],
            ["Architecture", info.arch],
            ["User", info.user],
            ["Home", info.home],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg border border-border bg-surface p-3">
              <div className="text-[10px] uppercase tracking-wide text-text-dim">{k}</div>
              <div className="mono truncate text-sm" title={v}>{v}</div>
            </div>
          ))}
        </section>
      )}

      {shells && (
        <section className="mb-6">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold"><TerminalSquare size={15} className="text-accent" /> Shells</h2>
          <div className="flex flex-wrap gap-2">
            {shells.map((s) => (
              <span key={s.id} className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs ${s.available ? "border-success/30 bg-success/5 text-text" : "border-border text-text-dim"}`}>
                {s.available ? <CheckCircle2 size={12} className="text-success" /> : <XCircle size={12} />} {s.name}
              </span>
            ))}
          </div>
        </section>
      )}

      {tools === null && !scanning && (
        <p className="text-sm text-text-dim">Click Rescan to detect installed developer tools.</p>
      )}
      {tools !== null && tools.length === 0 && (
        <p className="text-sm text-text-dim">No developer tools detected on PATH.</p>
      )}

      {[...grouped.entries()].map(([cat, items]) => (
        <section key={cat} className="mb-6">
          <h2 className="mb-2 text-sm font-semibold text-text-dim">{CATEGORY_LABELS[cat] ?? cat}</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((t) => (
              <div key={t.id} className="rounded-lg border border-border bg-surface p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{t.name}</span>
                  <CheckCircle2 size={14} className="text-success" />
                </div>
                <div className="mono mt-1 truncate text-xs text-accent" title={t.version ?? ""}>{t.version ?? "installed"}</div>
                <div className="mono mt-0.5 truncate text-[10px] text-text-dim" title={t.path ?? ""}>{t.path}</div>
              </div>
            ))}
          </div>
        </section>
      ))}

      {tools !== null && (
        <p className="text-xs text-text-dim">{tools.length} tools detected · versions probed with --version (read-only).</p>
      )}
    </div>
  );
}
