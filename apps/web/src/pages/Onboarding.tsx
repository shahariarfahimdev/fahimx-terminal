import { useState } from "react";
import { useAppStore } from "../store";
import { THEMES, applyTheme } from "../themes";
import { Logo } from "../components/Layout";
import { ArrowRight, ArrowLeft, Check } from "lucide-react";

const GOALS = [
  { id: "basics", label: "Learn terminal basics", desc: "Navigate, files, first commands" },
  { id: "git", label: "Version control", desc: "Git and GitHub workflows" },
  { id: "dev", label: "Developer workflows", desc: "Build, test, package projects" },
  { id: "cloud", label: "Cloud & DevOps", desc: "Docker, AWS, Kubernetes" },
  { id: "sysadmin", label: "System administration", desc: "Processes, services, networking" },
  { id: "ai", label: "AI-assisted development", desc: "Use AI tools responsibly" },
];

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [level, setLevel] = useState<"beginner" | "intermediate" | "expert">("beginner");
  const [goals, setGoals] = useState<string[]>(["basics"]);
  const [themeId, setThemeId] = useState("fahimx-graphite");
  const { setProfile, updateSettings } = useAppStore();

  const steps = ["Welcome", "Experience", "Goals", "Theme", "Done"];

  function finish() {
    setProfile({
      id: crypto.randomUUID(),
      displayName: name.trim() || "Learner",
      experience: level,
      mode: level === "beginner" ? "beginner" : level === "intermediate" ? "developer" : "expert",
      theme: themeId,
      accent: "#34d399",
      createdAt: new Date().toISOString(),
    });
    updateSettings({
      onboardingDone: true,
      experience: level,
      uiMode: level === "beginner" ? "beginner" : level === "intermediate" ? "developer" : "expert",
      themeId,
    });
    applyTheme(themeId);
  }

  return (
    <div className="flex h-full items-center justify-center bg-bg p-6">
      <div className="w-full max-w-xl rounded-xl border border-border bg-surface p-8 shadow-2xl">
        <div className="mb-6 flex items-center gap-3">
          <Logo size={44} />
          <div>
            <h1 className="text-xl font-bold">FahimX Terminal</h1>
            <p className="text-xs text-text-dim">Learn. Command. Build. Automate.</p>
          </div>
        </div>

        <ol className="mb-6 flex gap-1.5" aria-label="Onboarding progress">
          {steps.map((s, i) => (
            <li key={s} className={`h-1 flex-1 rounded ${i <= step ? "bg-accent" : "bg-border"}`} />
          ))}
        </ol>

        {step === 0 && (
          <div>
            <h2 className="mb-2 text-lg font-semibold">Welcome aboard</h2>
            <p className="mb-4 text-sm text-text-dim">
              FahimX Terminal teaches you the command line through interactive lessons, a safe
              sandbox terminal, and a searchable command encyclopedia. No account required — everything
              is stored locally on your device.
            </p>
            <label className="mb-1 block text-sm text-text-dim" htmlFor="display-name">What should we call you?</label>
            <input
              id="display-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Display name (optional)"
              className="mb-4 h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:border-accent"
            />
          </div>
        )}

        {step === 1 && (
          <div>
            <h2 className="mb-3 text-lg font-semibold">What's your experience level?</h2>
            <div className="space-y-2">
              {([["beginner", "Beginner", "I've never used a terminal or only dabbled."],
                 ["intermediate", "Developer", "I use git/npm daily and want to go deeper."],
                 ["expert", "Expert", "I'm comfortable with shells and want power tools."]] as const).map(([v, label, desc]) => (
                <button
                  key={v}
                  onClick={() => setLevel(v)}
                  className={`block w-full rounded-md border p-3 text-left ${level === v ? "border-accent bg-accent/10" : "border-border hover:border-text-dim"}`}
                >
                  <div className="font-medium">{label}</div>
                  <div className="text-xs text-text-dim">{desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="mb-3 text-lg font-semibold">What do you want to learn?</h2>
            <div className="grid grid-cols-2 gap-2">
              {GOALS.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setGoals((prev) => prev.includes(g.id) ? prev.filter((x) => x !== g.id) : [...prev, g.id])}
                  className={`rounded-md border p-3 text-left ${goals.includes(g.id) ? "border-accent bg-accent/10" : "border-border"}`}
                >
                  <div className="text-sm font-medium">{g.label}</div>
                  <div className="text-[11px] text-text-dim">{g.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="mb-3 text-lg font-semibold">Pick a theme</h2>
            <div className="grid grid-cols-2 gap-2">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => { setThemeId(t.id); applyTheme(t.id); }}
                  className={`flex items-center gap-2 rounded-md border p-2.5 text-left text-sm ${themeId === t.id ? "border-accent bg-accent/10" : "border-border"}`}
                >
                  <span className="flex gap-1">
                    <span className="h-3 w-3 rounded-full border border-border" style={{ background: t.colors.bg }} />
                    <span className="h-3 w-3 rounded-full border border-border" style={{ background: t.colors.surfaceAlt }} />
                    <span className="h-3 w-3 rounded-full" style={{ background: t.colors.accent }} />
                  </span>
                  {t.name}
                  {themeId === t.id && <Check size={13} className="ml-auto text-accent" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent/15">
              <Check size={26} className="text-accent" />
            </div>
            <h2 className="mb-2 text-lg font-semibold">You're all set</h2>
            <p className="text-sm text-text-dim">
              Start with the Terminal sandbox, then jump into the Command Academy's first lesson.
              Everything runs locally — no account needed.
            </p>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 0}
            className="flex items-center gap-1 text-sm text-text-dim disabled:opacity-30"
          >
            <ArrowLeft size={14} /> Back
          </button>
          {step < 4 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="flex items-center gap-1 rounded-md bg-accent px-4 py-2 text-sm font-medium text-bg"
            >
              Continue <ArrowRight size={14} />
            </button>
          ) : (
            <button onClick={finish} className="flex items-center gap-1 rounded-md bg-accent px-4 py-2 text-sm font-medium text-bg">
              Get started <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
