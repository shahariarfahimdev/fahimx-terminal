import { useMemo, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getCourse, createSession, runSandboxCommand, checkExercise, type SandboxSession } from "@fahimx/command-academy";
import type { Exercise } from "@fahimx/shared-types";
import { Terminal } from "../components/Terminal";
import { useAppStore } from "../store";
import { Lightbulb, CheckCircle2, XCircle, ChevronRight, ChevronLeft } from "lucide-react";

export function CoursePage() {
  const { courseId } = useParams();
  const course = getCourse(courseId ?? "");
  const [lessonIdx, setLessonIdx] = useState(0);
  const completed = useAppStore((s) => s.progress.completedLessons);
  const completeLesson = useAppStore((s) => s.completeLesson);
  const recordExercise = useAppStore((s) => s.recordExercise);

  const lesson = course?.lessons[lessonIdx];

  if (!course || !lesson) {
    return <div className="p-8 text-text-dim">Course not found.</div>;
  }

  return (
    <div className="mx-auto flex max-w-6xl gap-6 px-6 py-8">
      <aside className="w-56 shrink-0">
        <Link to="/academy" className="mb-3 inline-block text-xs text-text-dim hover:text-text">← Academy</Link>
        <h2 className="mb-2 text-sm font-semibold">{course.title}</h2>
        <ul className="space-y-1">
          {course.lessons.map((l, i) => (
            <li key={l.id}>
              <button
                onClick={() => setLessonIdx(i)}
                className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm ${
                  i === lessonIdx ? "bg-surface-alt text-accent" : "text-text-dim hover:text-text"
                }`}
              >
                {completed.includes(l.id) ? <CheckCircle2 size={13} className="text-success" /> : <span className="w-[13px]" />}
                <span className="truncate">{l.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <div className="min-w-0 flex-1">
        <h1 className="mb-1 text-xl font-bold">{lesson.title}</h1>
        <p className="mb-6 text-sm text-text-dim">Objectives: {lesson.objectives.join(" · ")}</p>

        <div className="space-y-6">
          {lesson.sections.map((s, i) => (
            <section key={i} className="rounded-lg border border-border bg-surface p-5">
              <h3 className="mb-2 font-semibold">{s.heading}</h3>
              <p className="mb-3 text-sm leading-relaxed text-text-dim">{s.body}</p>
              {s.code && (
                <pre className="mono mb-2 overflow-x-auto rounded-md bg-bg p-3 text-xs text-accent">{s.code}</pre>
              )}
              {s.callout && (
                <div className={`rounded-md border p-3 text-sm ${
                  s.callout.type === "warning" ? "border-warning/30 bg-warning/10 text-warning"
                  : s.callout.type === "tip" ? "border-accent/30 bg-accent/10 text-accent"
                  : "border-border bg-bg text-text-dim"
                }`}>
                  <strong className="capitalize">{s.callout.type}:</strong> {s.callout.text}
                </div>
              )}
            </section>
          ))}

          {lesson.exercises.map((ex) => (
            <ExerciseBlock key={ex.id} exercise={ex} onResult={(solved) => recordExercise(ex.id, solved)} />
          ))}

          {lesson.quiz && <QuizBlock questions={lesson.quiz} onDone={() => completeLesson(lesson.id)} />}

          <div className="flex items-center justify-between">
            <button
              disabled={lessonIdx === 0}
              onClick={() => setLessonIdx((i) => i - 1)}
              className="flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm text-text-dim disabled:opacity-40"
            >
              <ChevronLeft size={14} /> Previous
            </button>
            <button
              onClick={() => {
                completeLesson(lesson.id);
                if (lessonIdx < course.lessons.length - 1) setLessonIdx((i) => i + 1);
              }}
              className="flex items-center gap-1 rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-bg"
            >
              {lessonIdx < course.lessons.length - 1 ? "Next lesson" : "Finish course"} <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ExerciseBlock({ exercise, onResult }: { exercise: Exercise; onResult: (solved: boolean) => void }) {
  const sessionRef = useRef<SandboxSession>(createSession(exercise.initialState));
  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<{ passed: boolean; message: string } | null>(null);
  const [termKey, setTermKey] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const needsTerminal = exercise.kind === "sandbox" || exercise.kind === "command-writing";

  function check() {
    const r = checkExercise(exercise, sessionRef.current, selected ?? undefined);
    setResult(r);
    if (r.passed) onResult(true);
  }

  function reset() {
    sessionRef.current = createSession(exercise.initialState);
    setTermKey((k) => k + 1);
    setResult(null);
    setSelected(null);
  }

  return (
    <section className="rounded-lg border border-accent/30 bg-surface p-5">
      <div className="mb-1 flex items-center gap-2">
        <span className="rounded bg-accent/15 px-1.5 py-0.5 text-[10px] font-medium uppercase text-accent">Exercise</span>
        <span className="text-xs text-text-dim">{exercise.kind}</span>
      </div>
      <p className="mb-3 text-sm font-medium">{exercise.prompt}</p>

      {exercise.kind === "quiz" && (
        <div className="space-y-2">
          {exercise.options?.map((opt, i) => (
            <button
              key={i}
              onClick={() => { setSelected(i); }}
              className={`block w-full rounded-md border px-3 py-2 text-left text-sm ${
                selected === i ? "border-accent bg-accent/10" : "border-border hover:border-text-dim"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}

      {needsTerminal && (
        <div className="mb-3 h-56 overflow-hidden rounded-md border border-border">
          <Terminal key={termKey} session={sessionRef.current} />
        </div>
      )}

      <div className="flex items-center gap-2">
        <button onClick={check} className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-bg">
          Check answer
        </button>
        <button onClick={() => setShowHint((v) => !v)} className="flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm text-text-dim">
          <Lightbulb size={13} /> Hint
        </button>
        {needsTerminal && (
          <button onClick={reset} className="rounded-md border border-border px-3 py-1.5 text-sm text-text-dim">Reset</button>
        )}
      </div>

      {showHint && exercise.hint && (
        <p className="mt-2 rounded-md bg-bg p-2 text-sm text-warning">Hint: {exercise.hint}</p>
      )}

      {result && (
        <p className={`mt-2 flex items-center gap-1.5 text-sm ${result.passed ? "text-success" : "text-danger"}`}>
          {result.passed ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
          {result.message}
          {!result.passed && exercise.explanation && <span className="text-text-dim">— {exercise.explanation}</span>}
        </p>
      )}
    </section>
  );
}

function QuizBlock({ questions, onDone }: { questions: { question: string; options: string[]; answerIndex: number; explanation?: string }[]; onDone: () => void }) {
  const [answers, setAnswers] = useState<(number | null)[]>(questions.map(() => null));
  const [checked, setChecked] = useState(false);
  const score = answers.filter((a, i) => a === questions[i].answerIndex).length;

  return (
    <section className="rounded-lg border border-border bg-surface p-5">
      <h3 className="mb-3 font-semibold">Review quiz</h3>
      <div className="space-y-4">
        {questions.map((q, qi) => (
          <div key={qi}>
            <p className="mb-2 text-sm font-medium">{qi + 1}. {q.question}</p>
            <div className="space-y-1.5">
              {q.options.map((opt, oi) => {
                const isAnswer = checked && oi === q.answerIndex;
                const isWrongPick = checked && answers[qi] === oi && oi !== q.answerIndex;
                return (
                  <button
                    key={oi}
                    disabled={checked}
                    onClick={() => setAnswers((a) => a.map((v, i) => (i === qi ? oi : v)))}
                    className={`block w-full rounded-md border px-3 py-1.5 text-left text-sm ${
                      isAnswer ? "border-success bg-success/10" : isWrongPick ? "border-danger bg-danger/10" : answers[qi] === oi ? "border-accent bg-accent/10" : "border-border"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {checked && q.explanation && <p className="mt-1 text-xs text-text-dim">{q.explanation}</p>}
          </div>
        ))}
      </div>
      {!checked ? (
        <button
          onClick={() => setChecked(true)}
          disabled={answers.some((a) => a === null)}
          className="mt-4 rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-bg disabled:opacity-40"
        >
          Check quiz
        </button>
      ) : (
        <p className="mt-4 text-sm">
          Score: <strong className={score === questions.length ? "text-success" : "text-warning"}>{score}/{questions.length}</strong>
          {score === questions.length && <button onClick={onDone} className="ml-3 text-accent underline">Complete lesson</button>}
        </p>
      )}
    </section>
  );
}
