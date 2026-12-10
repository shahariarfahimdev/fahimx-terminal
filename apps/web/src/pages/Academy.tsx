import { Link } from "react-router-dom";
import { courses } from "@fahimx/command-academy";
import { useAppStore } from "../store";
import { Clock, CheckCircle2 } from "lucide-react";

const LEVEL_STYLE: Record<string, string> = {
  beginner: "bg-success/15 text-success",
  intermediate: "bg-warning/15 text-warning",
  advanced: "bg-danger/15 text-danger",
};

export function AcademyPage() {
  const completed = useAppStore((s) => s.progress.completedLessons);

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Command Academy</h1>
        <p className="text-sm text-text-dim">
          Learn the terminal from zero. Structured lessons, interactive exercises, and instant feedback.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {courses.map((c) => {
          const done = c.lessons.filter((l) => completed.includes(l.id)).length;
          return (
            <Link
              key={c.id}
              to={`/academy/${c.id}`}
              className="rounded-lg border border-border bg-surface p-5 transition-colors hover:border-accent/50"
            >
              <div className="mb-2 flex items-center gap-2">
                <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium uppercase ${LEVEL_STYLE[c.level]}`}>{c.level}</span>
                <span className="text-[11px] text-text-dim">{c.track}</span>
              </div>
              <h2 className="mb-1 font-semibold">{c.title}</h2>
              <p className="mb-3 text-sm text-text-dim">{c.description}</p>
              <div className="flex items-center justify-between text-xs text-text-dim">
                <span className="flex items-center gap-1"><Clock size={12} /> {c.estimatedMinutes} min · {c.lessons.length} lessons</span>
                <span className="flex items-center gap-1">
                  {done > 0 && <CheckCircle2 size={12} className="text-success" />}
                  {done}/{c.lessons.length} lessons
                </span>
              </div>
              {done > 0 && (
                <div className="mt-2 h-1 rounded bg-surface-alt">
                  <div className="h-1 rounded bg-accent" style={{ width: `${(done / c.lessons.length) * 100}%` }} />
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
