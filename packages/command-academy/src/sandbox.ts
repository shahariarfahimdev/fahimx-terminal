import type { Exercise, LabState } from "@fahimx/shared-types";
import {
  cloneState, dir, file, getNode, isDir, listDir, mkdirp, normalizePath,
  parentOf, pathExists, readFile, removeNode, resolvePath, writeFile,
} from "@fahimx/virtual-filesystem";

export interface SandboxResult {
  state: LabState;
  output: string;
  exitCode: number;
  isGitRepo?: boolean;
}

export interface SandboxSession {
  state: LabState;
  history: string[];
  gitStaged: string[];
  gitCommitted: string[];
}

export function createSession(initial?: LabState): SandboxSession {
  return {
    state: initial ? cloneState(initial) : { cwd: "/home/user", fs: dir({ home: dir({ user: dir() }) }) },
    history: [],
    gitStaged: [],
    gitCommitted: [],
  };
}

function tokenize(line: string): string[] {
  const out: string[] = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) out.push(m[1] ?? m[2] ?? m[3]);
  return out;
}

function formatListing(state: LabState, target: string, all: boolean): string {
  const node = getNode(state.fs, target);
  if (!node) return `ls: cannot access '${target}': No such file or directory`;
  if (node.type === "file") return target;
  const entries = listDir(node, all);
  if (entries.length === 0) return "";
  return entries.map((e) => (e.type === "dir" ? e.name + "/" : e.name)).join("  ");
}

function splitChain(line: string): string[] {
  const parts: string[] = [];
  let cur = "";
  let quote: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      cur += ch;
      if (ch === quote && line[i - 1] !== "\\") quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    if (ch === "&" && line[i + 1] === "&") { parts.push(cur); cur = ""; i++; continue; }
    if (ch === ";") { parts.push(cur); cur = ""; continue; }
    cur += ch;
  }
  parts.push(cur);
  return parts.map((s) => s.trim()).filter(Boolean);
}

export function runSandboxCommand(session: SandboxSession, line: string): SandboxResult {
  const trimmed = line.trim();
  session.history.push(trimmed);
  if (!trimmed) return { state: session.state, output: "", exitCode: 0 };

  // Split top-level chains (cmd1 && cmd2 ; cmd3) — redirects stay inside a segment.
  const segments = splitChain(trimmed);
  if (segments.length > 1) {
    let combined = "";
    let code = 0;
    for (const part of segments) {
      const r = runSingle(session, part);
      combined += (combined ? "\n" : "") + r.output;
      code = r.exitCode;
      if (code !== 0) break; // && semantics: stop on first failure
    }
    return { state: session.state, output: combined, exitCode: code };
  }
  return runSingle(session, trimmed);
}

function runSingle(session: SandboxSession, trimmed: string): SandboxResult {

  // Handle redirects: echo "..." > file
  const redirect = trimmed.match(/^(.*?)\s*>>?\s*(\S+)\s*$/);
  if (redirect && !trimmed.startsWith("cat")) {
    const [, src, destRaw] = redirect;
    const tokens = tokenize(src);
    if (tokens[0] === "echo") {
      const content = src.replace(/^echo\s*/, "").replace(/^["']|["']$/g, "");
      const dest = resolvePath(session.state.cwd, destRaw);
      const parentPath = normalizePath(dest).replace(/\/[^/]+$/, "") || "/";
      mkdirp(session.state.fs, parentPath);
      if (!writeFile(session.state.fs, dest, content + "\n")) {
        return fail(session, `bash: ${destRaw}: No such file or directory`);
      }
      return { state: session.state, output: "", exitCode: 0 };
    }
  }

  const tokens = tokenize(trimmed);
  const cmd = tokens[0];
  const args = tokens.slice(1);

  switch (cmd) {
    case "pwd":
    case "Get-Location":
      return ok(session, session.state.cwd);

    case "ls":
    case "dir":
    case "Get-ChildItem": {
      const all = args.some((a) => a === "-la" || a === "-a" || a === "-Force" || a === "/a");
      const target = args.find((a) => !a.startsWith("-") && a !== "/a") ?? ".";
      const path = target === "." ? session.state.cwd : resolvePath(session.state.cwd, target);
      const out = formatListing(session.state, path, all);
      return out.startsWith("ls: cannot") ? fail(session, out) : ok(session, out);
    }

    case "cd":
    case "Set-Location": {
      const target = args.find((a) => !a.startsWith("-")) ?? "~";
      const path = target === "~" ? "/home/user" : resolvePath(session.state.cwd, target);
      if (!isDir(session.state.fs, path)) {
        return fail(session, `cd: no such file or directory: ${target}`);
      }
      session.state.cwd = normalizePath(path);
      return ok(session, "");
    }

    case "mkdir":
    case "New-Item": {
      const paths = args.filter((a) => !a.startsWith("-"));
      for (const p of paths) {
        const path = resolvePath(session.state.cwd, p);
        if (!mkdirp(session.state.fs, path)) return fail(session, `mkdir: cannot create directory '${p}'`);
      }
      return ok(session, "");
    }

    case "echo": {
      const content = trimmed.replace(/^echo\s*/, "").replace(/^["']|["']$/g, "");
      return ok(session, content);
    }

    case "cat":
    case "type":
    case "Get-Content": {
      const target = args.find((a) => !a.startsWith("-"));
      if (!target) return fail(session, `${cmd}: missing operand`);
      const path = resolvePath(session.state.cwd, target);
      const content = readFile(session.state.fs, path);
      if (content === null) return fail(session, `cat: ${target}: No such file or directory`);
      return ok(session, content.replace(/\n$/, ""));
    }

    case "touch": {
      const target = args.find((a) => !a.startsWith("-"));
      if (!target) return fail(session, "touch: missing operand");
      const path = resolvePath(session.state.cwd, target);
      if (pathExists(session.state.fs, path)) return ok(session, "");
      const pp = parentOf(session.state.fs, path);
      if (!pp) return fail(session, `touch: cannot touch '${target}'`);
      pp.parent.children![pp.name] = file("");
      return ok(session, "");
    }

    case "rm":
    case "Remove-Item":
    case "del": {
      const paths = args.filter((a) => !a.startsWith("-") && !/^\/[sqfi]/.test(a));
      for (const p of paths) {
        if (removeNode(session.state.fs, resolvePath(session.state.cwd, p))) continue;
        return fail(session, `rm: cannot remove '${p}': No such file or directory`);
      }
      return ok(session, "");
    }

    case "mv":
    case "Move-Item": {
      if (args.length < 2) return fail(session, `${cmd}: missing destination`);
      const src = resolvePath(session.state.cwd, args[0]);
      const dst = resolvePath(session.state.cwd, args[1]);
      const node = getNode(session.state.fs, src);
      if (!node) return fail(session, `${cmd}: cannot stat '${args[0]}': No such file or directory`);
      const pp = parentOf(session.state.fs, dst);
      if (!pp) return fail(session, `${cmd}: cannot move to '${args[1]}'`);
      removeNode(session.state.fs, src);
      pp.parent.children![pp.name] = node;
      return ok(session, "");
    }

    case "cp":
    case "Copy-Item": {
      if (args.length < 2) return fail(session, `${cmd}: missing destination`);
      const src = resolvePath(session.state.cwd, args[0]);
      const dst = resolvePath(session.state.cwd, args[1]);
      const node = getNode(session.state.fs, src);
      if (!node) return fail(session, `${cmd}: cannot stat '${args[0]}'`);
      const pp = parentOf(session.state.fs, dst);
      if (!pp) return fail(session, `${cmd}: cannot copy to '${args[1]}'`);
      pp.parent.children![pp.name] = cloneState({ cwd: "/", fs: node }).fs;
      return ok(session, "");
    }

    case "clear":
    case "cls":
      return ok(session, "\x1b[2J\x1b[H");

    case "help":
      return ok(session, "Available sandbox commands: pwd, ls, cd, mkdir, echo, cat, touch, rm, mv, cp, clear, help, git (simulated), node/npm/python --version");

    case "git": {
      return runGit(session, args);
    }

    case "node":
    case "npm":
    case "python":
    case "python3":
    case "java":
      if (args.includes("--version") || args.includes("-v") || args.includes("-version")) {
        const versions: Record<string, string> = { node: "v24.19.0", npm: "11.17.0", python: "Python 3.12.0", python3: "Python 3.12.0", java: "openjdk 21.0.5" };
        return ok(session, versions[cmd] ?? "unknown");
      }
      return fail(session, `${cmd}: sandbox supports --version only`);

    case "whoami":
      return ok(session, "sandbox-user");

    case "hostname":
      return ok(session, "fahimx-sandbox");

    case "uname":
      return ok(session, args.includes("-a") ? "Linux fahimx-sandbox 6.8.0 #1 SMP x86_64 GNU/Linux" : "Linux");

    case "date":
      return ok(session, new Date().toUTCString());

    case "history":
      return ok(session, session.history.map((h, i) => `  ${i + 1}  ${h}`).join("\n"));

    default:
      return fail(session, `${cmd}: command not found (sandbox supports a teaching subset — see help)`);
  }
}

function runGit(session: SandboxSession, args: string[]): SandboxResult {
  const sub = args[0];
  switch (sub) {
    case "init":
      return ok(session, "Initialized empty Git repository in /home/user/.git/");
    case "status": {
      if (session.gitCommitted.length === 0 && session.gitStaged.length === 0) {
        return ok(session, "On branch main\nnothing to commit, working tree clean");
      }
      const lines = [`On branch main`];
      if (session.gitStaged.length) lines.push("Changes to be committed:", ...session.gitStaged.map((f) => `\tmodified:   ${f}`));
      lines.push("nothing added to commit but untracked files present" );
      return ok(session, lines.join("\n"));
    }
    case "add": {
      const files = args.slice(1).filter((a) => a !== ".");
      session.gitStaged = [...new Set([...session.gitStaged, ...(files.length ? files : ["(all changes)"])])];
      return ok(session, "");
    }
    case "commit": {
      const msgMatch = args.join(" ").match(/-m\s+["']?([^"']+)["']?/);
      if (!msgMatch) return fail(session, "git commit: please tell me who you are / -m required in sandbox");
      session.gitCommitted.push(msgMatch[1]);
      session.gitStaged = [];
      return ok(session, `[main ${Math.random().toString(16).slice(2, 7)}] ${msgMatch[1]}\n 1 file changed, 1 insertion(+)`);
    }
    case "log":
      return session.gitCommitted.length
        ? ok(session, session.gitCommitted.map((m, i) => `${Math.random().toString(16).slice(2, 7)} ${m}`).join("\n"))
        : fail(session, "fatal: your current branch 'main' does not have any commits yet");
    case "clone":
      return ok(session, `Cloning into '${args[1] ?? "repo"}'...\ndone.`);
    case "push":
      return ok(session, "Enumerating objects: 5, done.\nTo https://github.com/user/repo.git\n * [new branch]      main -> main");
    case "pull":
      return ok(session, "Already up to date.");
    case "checkout":
    case "switch": {
      const branch = args[args.length - 1];
      return ok(session, `Switched to branch '${branch}'`);
    }
    case "branch":
      return ok(session, "* main\n  feature-x");
    default:
      return fail(session, `git: '${sub ?? ""}' is not a git command. See 'git --help'.`);
  }
}

function ok(session: SandboxSession, output: string): SandboxResult {
  return { state: session.state, output, exitCode: 0 };
}
function fail(session: SandboxSession, output: string): SandboxResult {
  return { state: session.state, output, exitCode: 1 };
}

export function normalizeCommand(cmd: string): string {
  return cmd.trim().replace(/\s+/g, " ").replace(/^["']|["']$/g, "");
}

function commandsMatch(actual: string[], accepted: string[][]): boolean {
  const norm = (s: string) => normalizeCommand(s).toLowerCase();
  const actualNorm = actual.map(norm);
  return accepted.some((seq) => {
    if (seq.length === 1) {
      // single accepted command — must appear in history
      return actualNorm.includes(norm(seq[0]));
    }
    // multi-step: each accepted command must appear in order
    let idx = 0;
    for (const a of actualNorm) {
      if (idx < seq.length && a === norm(seq[idx])) idx++;
    }
    return idx === seq.length;
  });
}

function canonical(node: unknown): string {
  if (node === null || typeof node !== "object") return JSON.stringify(node);
  if (Array.isArray(node)) return `[${node.map(canonical).join(",")}]`;
  const obj = node as Record<string, unknown>;
  return `{${Object.keys(obj).sort().map((k) => `${JSON.stringify(k)}:${canonical(obj[k])}`).join(",")}}`;
}

export interface ExerciseResult {
  passed: boolean;
  message: string;
}

export function checkExercise(exercise: Exercise, session: SandboxSession, selectedIndex?: number): ExerciseResult {
  if (exercise.kind === "quiz") {
    const correct = selectedIndex === exercise.correctIndex;
    return {
      passed: correct,
      message: correct
        ? "Correct!"
        : `Not quite. ${exercise.explanation ?? ""}`,
    };
  }

  if (exercise.kind === "command-writing") {
    const last = session.history[session.history.length - 1];
    const accepted = exercise.acceptCommands ?? (exercise.expectedCommand ? [[exercise.expectedCommand]] : []);
    const norm = (s: string) => normalizeCommand(s).toLowerCase();
    const okMatch = accepted.some((seq) => seq.some((c) => norm(c) === norm(last)));
    return {
      passed: okMatch,
      message: okMatch
        ? "Correct command!"
        : `Not quite — try again. ${exercise.hint ? `Hint: ${exercise.hint}` : ""}`,
    };
  }

  // sandbox exercise
  if (exercise.targetState) {
    const cwdOk = normalizePath(session.state.cwd) === normalizePath(exercise.targetState.cwd);
    const fsOk = canonical(session.state.fs) === canonical(exercise.targetState.fs);
    if (cwdOk && fsOk) return { passed: true, message: "Exercise complete!" };
    return { passed: false, message: "Not there yet — check your current directory and files." };
  }

  if (exercise.acceptCommands) {
    if (commandsMatch(session.history, exercise.acceptCommands)) {
      return { passed: true, message: "Exercise complete!" };
    }
    return { passed: false, message: `Keep trying. ${exercise.hint ? `Hint: ${exercise.hint}` : ""}` };
  }

  return { passed: false, message: "This exercise has no validator configured." };
}
