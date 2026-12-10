import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  TerminalSquare, GraduationCap, BookOpen, FlaskConical, Languages,
  Cloud, MonitorCog, User, Settings, Search, Command as CommandIcon, X, Zap, Lightbulb,
} from "lucide-react";
import { searchCommands } from "@fahimx/command-atlas";
import { useAppStore } from "../store";

const NAV = [
  { to: "/", label: "Home", icon: Zap, end: true },
  { to: "/terminal", label: "Terminal", icon: TerminalSquare },
  { to: "/academy", label: "Academy", icon: GraduationCap },
  { to: "/atlas", label: "Atlas", icon: BookOpen },
  { to: "/knowledge", label: "Knowledge", icon: Lightbulb },
  { to: "/labs", label: "Labs", icon: FlaskConical },
  { to: "/translator", label: "Translator", icon: Languages },
  { to: "/cloud", label: "Cloud", icon: Cloud },
  { to: "/system", label: "System", icon: MonitorCog },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="var(--surface-alt)" />
      <path d="M18 14l-8 18 8 18M46 14l8 18-8 18" stroke="var(--accent)" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M38 22l-12 20M26 22l12 20" stroke="var(--accent)" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7" />
      <circle cx="32" cy="32" r="3.5" fill="var(--text)" />
    </svg>
  );
}

export function Layout() {
  const collapsed = useAppStore((s) => s.settings.sidebarCollapsed);
  const update = useAppStore((s) => s.updateSettings);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const navigate = useNavigate();
  const xp = useAppStore((s) => s.progress.xp);
  const streak = useAppStore((s) => s.progress.streak);
  const profile = useAppStore((s) => s.profile);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
      if (e.key === "Escape") setPaletteOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex h-full">
      <aside
        className={`flex flex-col border-r border-border bg-surface transition-all ${collapsed ? "w-14" : "w-56"}`}
        aria-label="Primary navigation"
      >
        <div className="flex h-14 items-center gap-2 border-b border-border px-3">
          <Logo />
          {!collapsed && (
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-tight">FahimX</div>
              <div className="text-[10px] uppercase tracking-widest text-text-dim">Terminal</div>
            </div>
          )}
        </div>
        <nav className="flex-1 overflow-y-auto py-2">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `mx-1.5 flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors ${
                  isActive ? "bg-surface-alt text-accent" : "text-text-dim hover:bg-surface-alt hover:text-text"
                }`
              }
            >
              <Icon size={16} className="shrink-0" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={() => update({ sidebarCollapsed: !collapsed })}
          className="border-t border-border px-3 py-2 text-left text-xs text-text-dim hover:text-text"
        >
          {collapsed ? "»" : "« Collapse"}
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b border-border bg-surface px-4">
          <button
            onClick={() => setPaletteOpen(true)}
            className="flex h-8 w-full max-w-md items-center gap-2 rounded-md border border-border bg-bg px-3 text-sm text-text-dim hover:border-accent/50"
          >
            <Search size={14} />
            <span className="flex-1 text-left">Search commands, lessons…</span>
            <kbd className="mono rounded border border-border px-1.5 text-[10px]">Ctrl+Shift+P</kbd>
          </button>
          <div className="ml-auto flex items-center gap-3 text-xs text-text-dim">
            <span title="XP">⚡ {xp} XP</span>
            <span title="Streak">🔥 {streak}</span>
            <span className="rounded-full bg-surface-alt px-2.5 py-1 text-text">
              {profile?.displayName ?? "Learner"}
            </span>
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} navigate={navigate} />}
    </div>
  );
}

function CommandPalette({ onClose, navigate }: { onClose: () => void; navigate: ReturnType<typeof useNavigate> }) {
  const [q, setQ] = useState("");
  const results = searchCommands(q).slice(0, 12);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 pt-[15vh]" onClick={onClose} role="dialog" aria-modal="true" aria-label="Command palette">
      <div className="w-full max-w-xl rounded-lg border border-border bg-surface shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 border-b border-border px-4">
          <CommandIcon size={16} className="text-accent" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && results[0]) {
                navigate(`/atlas?q=${encodeURIComponent(results[0].name)}`);
                onClose();
              }
            }}
            placeholder="Type a command or describe a task…"
            className="h-11 flex-1 bg-transparent text-sm outline-none placeholder:text-text-dim"
            aria-label="Command palette search"
          />
          <button onClick={onClose} aria-label="Close"><X size={16} className="text-text-dim" /></button>
        </div>
        <ul className="max-h-80 overflow-y-auto py-1">
          {results.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => { navigate(`/atlas?q=${encodeURIComponent(c.name)}`); onClose(); }}
                className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm hover:bg-surface-alt"
              >
                <span className="mono text-accent">{c.name}</span>
                <span className="truncate text-text-dim">{c.purpose}</span>
                <span className={`ml-auto rounded px-1.5 py-0.5 text-[10px] uppercase ${c.risk === "safe" ? "bg-success/15 text-success" : c.risk === "caution" ? "bg-warning/15 text-warning" : "bg-danger/15 text-danger"}`}>
                  {c.risk}
                </span>
              </button>
            </li>
          ))}
          {results.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-text-dim">No commands match “{q}”.</li>
          )}
        </ul>
        <div className="border-t border-border px-4 py-2 text-[11px] text-text-dim">
          Enter opens the Command Atlas entry · Esc closes
        </div>
      </div>
    </div>
  );
}
