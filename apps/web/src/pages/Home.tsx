import { Link } from "react-router-dom";
import { TerminalSquare, GraduationCap, BookOpen, FlaskConical, Sparkles, ArrowRight } from "lucide-react";
import { courses } from "@fahimx/command-academy";
import { COMMANDS } from "@fahimx/command-atlas";
import { useAppStore } from "../store";
import { Logo } from "../components/Layout";

export function Home() {
  const progress = useAppStore((s) => s.progress);
  const profile = useAppStore((s) => s.profile);

  const features = [
    { to: "/terminal", icon: TerminalSquare, title: "Sandbox Terminal", desc: "A safe simulated terminal to practice real commands. No risk to your machine.", cta: "Open terminal" },
    { to: "/academy", icon: GraduationCap, title: "Command Academy", desc: `${courses.length} courses, interactive lessons, exercises and quizzes for every level.`, cta: "Start learning" },
    { to: "/atlas", icon: BookOpen, title: `Command Atlas`, desc: `${COMMANDS.length}+ verified command references with equivalents across shells.`, cta: "Browse commands" },
    { to: "/labs", icon: FlaskConical, title: "Developer Labs", desc: "Guided challenges that validate the resulting state, not just the exact command.", cta: "Enter labs" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <section className="mb-10">
        <div className="mb-4 flex items-center gap-3">
          <Logo size={40} />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Welcome{profile?.displayName ? `, ${profile.displayName}` : ""}</h1>
            <p className="text-sm text-text-dim">Learn. Command. Build. Automate.</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 max-w-lg">
          <Stat label="XP" value={progress.xp} />
          <Stat label="Day streak" value={progress.streak} />
          <Stat label="Lessons done" value={progress.completedLessons.length} />
        </div>
      </section>

      <section className="mb-10 grid gap-4 sm:grid-cols-2">
        {features.map(({ to, icon: Icon, title, desc, cta }) => (
          <Link
            key={to}
            to={to}
            className="group rounded-lg border border-border bg-surface p-5 transition-colors hover:border-accent/50"
          >
            <Icon size={22} className="mb-3 text-accent" />
            <h2 className="mb-1 font-semibold">{title}</h2>
            <p className="mb-3 text-sm text-text-dim">{desc}</p>
            <span className="inline-flex items-center gap-1 text-sm text-accent">
              {cta} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </section>

      <section className="rounded-lg border border-border bg-surface p-5">
        <h2 className="mb-2 flex items-center gap-2 font-semibold"><Sparkles size={16} className="text-accent" /> About this release</h2>
        <p className="text-sm text-text-dim">
          FahimX Terminal v0.1 is the web foundation: a safe sandbox terminal, the Command Academy,
          a searchable Command Atlas, interactive labs, a command translator, and offline AI
          assistance. The desktop edition (real shells via Electron + node-pty) and hosted Gemini
          assistance are in development — see the roadmap.
        </p>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-surface px-4 py-3">
      <div className="text-xl font-bold text-accent">{value}</div>
      <div className="text-xs text-text-dim">{label}</div>
    </div>
  );
}
