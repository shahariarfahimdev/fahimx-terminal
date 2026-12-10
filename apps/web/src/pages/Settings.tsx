import { useAppStore } from "../store";
import { THEMES, applyTheme } from "../themes";
import type { ThemeDefinition } from "@fahimx/shared-types";

const ACCENTS = ["#34d399", "#a3e635", "#a78bfa", "#f472b6", "#fbbf24", "#60a5fa", "#fb923c", "#e879f9"];

export function SettingsPage() {
  const { settings, updateSettings } = useAppStore();

  function pickTheme(id: string) {
    updateSettings({ themeId: id });
    const t = THEMES.find((x) => x.id === id)!;
    applyTheme(id, settings.accent === "#34d399" ? undefined : settings.accent);
    if (t.kind === "light") document.documentElement.dataset.kind = "light";
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="mb-6 text-2xl font-bold">Settings</h1>

      <Section title="Experience">
        <div className="grid grid-cols-3 gap-2">
          {(["beginner", "developer", "expert"] as const).map((m) => (
            <button
              key={m}
              onClick={() => updateSettings({ uiMode: m, experience: m === "developer" ? "intermediate" : m === "expert" ? "expert" : "beginner" })}
              className={`rounded-md border px-3 py-2 text-sm capitalize ${settings.uiMode === m ? "border-accent bg-accent/10 text-accent" : "border-border text-text-dim"}`}
            >
              {m}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-text-dim">
          Beginner shows guidance and explanations; Developer is compact and terminal-first; Expert is high-density.
        </p>
      </Section>

      <Section title="Theme">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => pickTheme(t.id)}
              className={`rounded-md border p-3 text-left ${settings.themeId === t.id ? "border-accent" : "border-border"}`}
            >
              <div className="mb-2 flex gap-1">
                <span className="h-3 w-3 rounded-full" style={{ background: t.colors.bg, border: "1px solid var(--border)" }} />
                <span className="h-3 w-3 rounded-full" style={{ background: t.colors.surfaceAlt, border: "1px solid var(--border)" }} />
                <span className="h-3 w-3 rounded-full" style={{ background: t.colors.accent }} />
              </div>
              <div className="text-xs font-medium">{t.name}</div>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Accent color">
        <div className="flex gap-2">
          {ACCENTS.map((a) => (
            <button
              key={a}
              onClick={() => { updateSettings({ accent: a }); applyTheme(settings.themeId, a); }}
              className={`h-8 w-8 rounded-full border-2 ${settings.accent === a ? "border-text" : "border-transparent"}`}
              style={{ background: a }}
              aria-label={`Accent ${a}`}
            />
          ))}
        </div>
      </Section>

      <Section title="Terminal font size">
        <input
          type="range" min={11} max={20} value={settings.fontSize}
          onChange={(e) => updateSettings({ fontSize: Number(e.target.value) })}
          className="w-48 accent-[var(--accent)]"
          aria-label="Terminal font size"
        />
        <span className="ml-3 text-sm text-text-dim">{settings.fontSize}px</span>
      </Section>

      <Section title="AI assistant">
        <div className="space-y-3">
          <label className="block text-sm">
            <span className="mb-1 block text-text-dim">Provider</span>
            <select
              value={settings.aiProvider}
              onChange={(e) => updateSettings({ aiProvider: e.target.value as "offline" | "gemini" })}
              className="h-9 w-64 rounded-md border border-border bg-bg px-2 text-sm"
            >
              <option value="offline">Offline assistant (no key needed)</option>
              <option value="gemini">Google Gemini (server-side key required)</option>
            </select>
          </label>
          {settings.aiProvider === "gemini" && (
            <p className="rounded-md border border-warning/30 bg-warning/10 p-2 text-xs text-warning">
              Gemini requires a server-side API key configured via environment variable (GEMINI_API_KEY).
              Never enter keys in the browser — they would be exposed.
            </p>
          )}
          <label className="block text-sm">
            <span className="mb-1 block text-text-dim">Model</span>
            <input
              value={settings.aiModel}
              onChange={(e) => updateSettings({ aiModel: e.target.value })}
              className="mono h-9 w-64 rounded-md border border-border bg-bg px-2 text-sm"
              placeholder="gemini-2.5-flash"
            />
          </label>
        </div>
      </Section>

      <Section title="Privacy">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings.telemetryOptIn}
            onChange={(e) => updateSettings({ telemetryOptIn: e.target.checked })}
            className="accent-[var(--accent)]"
          />
          Allow anonymous usage telemetry (off by default)
        </label>
        <p className="mt-1 text-xs text-text-dim">FahimX collects no telemetry unless you opt in. No personal data leaves your device.</p>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-6 rounded-lg border border-border bg-surface p-5">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </section>
  );
}
