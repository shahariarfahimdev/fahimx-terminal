import { describe, it, expect } from "vitest";
import { createSession, runSandboxCommand, checkExercise } from "./sandbox";
import { courses } from "./courses";

describe("sandbox interpreter", () => {
  it("pwd prints cwd", () => {
    const s = createSession();
    const r = runSandboxCommand(s, "pwd");
    expect(r.output).toBe("/home/user");
    expect(r.exitCode).toBe(0);
  });

  it("cd + ls navigate the virtual fs", () => {
    const s = createSession();
    runSandboxCommand(s, "mkdir projects");
    runSandboxCommand(s, "cd projects");
    expect(s.state.cwd).toBe("/home/user/projects");
    runSandboxCommand(s, "echo hello > a.txt");
    const r = runSandboxCommand(s, "ls");
    expect(r.output).toContain("a.txt");
  });

  it("cat reads files", () => {
    const s = createSession();
    runSandboxCommand(s, "echo hello > a.txt");
    expect(runSandboxCommand(s, "cat a.txt").output).toBe("hello");
  });

  it("reports errors with exit code 1", () => {
    const s = createSession();
    const r = runSandboxCommand(s, "cat missing.txt");
    expect(r.exitCode).toBe(1);
    expect(r.output).toContain("No such file");
  });

  it("handles && chaining", () => {
    const s = createSession();
    runSandboxCommand(s, "mkdir d && echo x > d/f.txt");
    expect(runSandboxCommand(s, "cat d/f.txt").output).toBe("x");
  });

  it("simulates git add/commit", () => {
    const s = createSession();
    runSandboxCommand(s, "git init");
    runSandboxCommand(s, "git add .");
    const r = runSandboxCommand(s, "git commit -m \"init\"");
    expect(r.output).toContain("init");
    expect(runSandboxCommand(s, "git log").output).toContain("init");
  });
});

describe("exercise validation", () => {
  const course = courses[0];
  const ex = course.lessons[0].exercises[0];

  it("passes a correct sandbox exercise", () => {
    const s = createSession();
    runSandboxCommand(s, "pwd");
    // tf-ex-1 uses acceptCommands
    const result = checkExercise(ex, s);
    expect(result.passed).toBe(true);
  });

  it("fails an incorrect attempt", () => {
    const s = createSession();
    runSandboxCommand(s, "ls");
    expect(checkExercise(ex, s).passed).toBe(false);
  });

  it("validates command-writing exercises", () => {
    const cw = course.lessons[2].exercises.find((e) => e.kind === "command-writing")!;
    const s = createSession();
    runSandboxCommand(s, "ls -la");
    expect(checkExercise(cw, s).passed).toBe(true);
    const s2 = createSession();
    runSandboxCommand(s2, "ls");
    expect(checkExercise(cw, s2).passed).toBe(false);
  });

  it("validates quiz exercises", () => {
    const q = course.lessons[0].exercises[1];
    expect(checkExercise(q, createSession(), 1).passed).toBe(true);
    expect(checkExercise(q, createSession(), 0).passed).toBe(false);
  });
});
