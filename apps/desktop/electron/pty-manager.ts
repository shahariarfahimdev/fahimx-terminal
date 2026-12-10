import type { IPty } from "node-pty";

export interface TerminalSession {
  id: string;
  pty: IPty;
  shell: string;
  cwd: string;
  createdAt: number;
}

export type DataHandler = (id: string, data: string) => void;
export type ExitHandler = (id: string, code: number) => void;

export class PtyManager {
  private sessions = new Map<string, TerminalSession>();
  private onData: DataHandler;
  private onExit: ExitHandler;
  private counter = 0;

  constructor(onData: DataHandler, onExit: ExitHandler) {
    this.onData = onData;
    this.onExit = onExit;
  }

  spawn(shellPath: string, args: string[], cwd: string, cols: number, rows: number, label = shellPath): TerminalSession {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pty = require("node-pty") as typeof import("node-pty");
    const id = `term-${++this.counter}-${Date.now().toString(36)}`;
    const proc = pty.spawn(shellPath, args, {
      name: "xterm-color",
      cols,
      rows,
      cwd,
      env: { ...process.env, TERM: "xterm-256color" } as Record<string, string>,
    });
    const session: TerminalSession = { id, pty: proc, shell: label, cwd, createdAt: Date.now() };
    this.sessions.set(id, session);
    proc.onData((data) => this.onData(id, data));
    proc.onExit(({ exitCode }) => {
      this.sessions.delete(id);
      this.onExit(id, exitCode);
    });
    return session;
  }

  write(id: string, data: string): boolean {
    const s = this.sessions.get(id);
    if (!s) return false;
    s.pty.write(data);
    return true;
  }

  resize(id: string, cols: number, rows: number): boolean {
    const s = this.sessions.get(id);
    if (!s) return false;
    try {
      s.pty.resize(cols, rows);
      return true;
    } catch {
      return false;
    }
  }

  kill(id: string): boolean {
    const s = this.sessions.get(id);
    if (!s) return false;
    try {
      s.pty.kill();
    } catch {
      /* already dead */
    }
    this.sessions.delete(id);
    return true;
  }

  list(): { id: string; shell: string; cwd: string }[] {
    return [...this.sessions.values()].map((s) => ({ id: s.id, shell: s.shell, cwd: s.cwd }));
  }

  killAll(): void {
    for (const id of [...this.sessions.keys()]) this.kill(id);
  }
}
