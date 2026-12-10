import { useState } from "react";
import { useAppStore } from "../store";
import { Download, Trash2, Upload, CheckCircle2 } from "lucide-react";

export function ProfilePage() {
  const { profile, progress, updateSettings, resetProgress, snippets, addSnippet } = useAppStore();
  const [name, setName] = useState(profile?.displayName ?? "");
  const [snippetTitle, setSnippetTitle] = useState("");
  const [snippetBody, setSnippetBody] = useState("");
  const [exported, setExported] = useState(false);

  function exportData() {
    const data = {
      profile: useAppStore.getState().profile,
      settings: useAppStore.getState().settings,
      progress: useAppStore.getState().progress,
      snippets: useAppStore.getState().snippets,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fahimx-profile-export.json";
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    setTimeout(() => setExported(false), 2000);
  }

  const badges = [
    { id: "first-steps", label: "First Steps", desc: "Complete your first lesson", earned: progress.completedLessons.length >= 1 },
    { id: "scholar", label: "Scholar", desc: "Earn 100 XP", earned: progress.xp >= 100 },
    { id: "streak-3", label: "On Fire", desc: "3-day streak", earned: progress.streak >= 3 },
    { id: "collector", label: "Collector", desc: "Save 5 snippets", earned: snippets.length >= 5 },
  ];

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <h1 className="mb-6 text-2xl font-bold">Profile & Progress</h1>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="text-2xl font-bold text-accent">{progress.xp}</div>
          <div className="text-xs text-text-dim">Total XP</div>
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="text-2xl font-bold text-accent">{progress.streak}</div>
          <div className="text-xs text-text-dim">Day streak</div>
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="text-2xl font-bold text-accent">{progress.completedLessons.length}</div>
          <div className="text-xs text-text-dim">Lessons completed</div>
        </div>
      </div>

      <section className="mb-6 rounded-lg border border-border bg-surface p-5">
        <h2 className="mb-3 font-semibold">Display name</h2>
        <div className="flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-9 flex-1 rounded-md border border-border bg-bg px-3 text-sm outline-none focus:border-accent"
            placeholder="Your name"
          />
          <button
            onClick={() => useAppStore.getState().setProfile({ ...(profile ?? { id: crypto.randomUUID(), experience: "beginner", mode: "beginner", theme: "fahimx-graphite", accent: "#34d399", createdAt: new Date().toISOString() }), displayName: name })}
            className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-bg"
          >
            Save
          </button>
        </div>
      </section>

      <section className="mb-6 rounded-lg border border-border bg-surface p-5">
        <h2 className="mb-3 font-semibold">Achievements</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {badges.map((b) => (
            <div key={b.id} className={`flex items-center gap-3 rounded-md border p-3 ${b.earned ? "border-accent/40 bg-accent/5" : "border-border opacity-50"}`}>
              {b.earned ? <CheckCircle2 size={18} className="text-accent" /> : <div className="h-[18px] w-[18px] rounded-full border border-border" />}
              <div>
                <div className="text-sm font-medium">{b.label}</div>
                <div className="text-xs text-text-dim">{b.desc}</div>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-text-dim">Achievements are for personal motivation — they are not certifications.</p>
      </section>

      <section className="mb-6 rounded-lg border border-border bg-surface p-5">
        <h2 className="mb-3 font-semibold">Snippets ({snippets.length})</h2>
        <div className="mb-3 flex gap-2">
          <input value={snippetTitle} onChange={(e) => setSnippetTitle(e.target.value)} placeholder="Title" className="h-9 rounded-md border border-border bg-bg px-3 text-sm" />
          <input value={snippetBody} onChange={(e) => setSnippetBody(e.target.value)} placeholder="Command or notes" className="h-9 flex-1 rounded-md border border-border bg-bg px-3 text-sm mono" />
          <button
            disabled={!snippetTitle || !snippetBody}
            onClick={() => { addSnippet({ title: snippetTitle, body: snippetBody }); setSnippetTitle(""); setSnippetBody(""); }}
            className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-bg disabled:opacity-40"
          >
            Save
          </button>
        </div>
        <ul className="space-y-1.5">
          {snippets.map((s) => (
            <li key={s.id} className="flex items-center gap-3 rounded-md border border-border bg-bg px-3 py-2 text-sm">
              <span className="font-medium">{s.title}</span>
              <code className="mono truncate text-text-dim">{s.body}</code>
            </li>
          ))}
          {snippets.length === 0 && <li className="text-sm text-text-dim">No snippets yet — save commands you use often.</li>}
        </ul>
      </section>

      <section className="rounded-lg border border-border bg-surface p-5">
        <h2 className="mb-3 font-semibold">Data</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportData} className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm">
            {exported ? <CheckCircle2 size={14} className="text-success" /> : <Download size={14} />} Export profile
          </button>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm">
            <Upload size={14} /> Import profile
            <input type="file" accept=".json" className="hidden" onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              f.text().then((t) => {
                try {
                  const data = JSON.parse(t);
                  if (data.settings) updateSettings(data.settings);
                  if (data.profile) useAppStore.getState().setProfile(data.profile);
                  alert("Profile imported. Some fields (progress) require manual merge in this version.");
                } catch { alert("Invalid file."); }
              });
            }} />
          </label>
          <button
            onClick={() => { if (confirm("Reset all learning progress, snippets, and favorites?")) resetProgress(); }}
            className="flex items-center gap-1.5 rounded-md border border-danger/40 px-3 py-1.5 text-sm text-danger"
          >
            <Trash2 size={14} /> Reset data
          </button>
        </div>
        <p className="mt-2 text-[11px] text-text-dim">Exports never include credentials or API keys.</p>
      </section>
    </div>
  );
}
