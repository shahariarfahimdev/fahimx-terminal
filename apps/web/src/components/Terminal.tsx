import { useEffect, useRef } from "react";
import { Terminal as XTerm } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import "@xterm/xterm/css/xterm.css";
import { createSession, runSandboxCommand, type SandboxSession } from "@fahimx/command-academy";
import { THEMES } from "../themes";
import { useAppStore } from "../store";

export interface TerminalHandle {
  runCommand: (cmd: string) => void;
  focus: () => void;
}

interface Props {
  onReady?: (h: TerminalHandle) => void;
  onCommand?: (cmd: string, output: string, exitCode: number) => void;
  height?: string;
  session?: SandboxSession;
}

export function Terminal({ onReady, onCommand, height = "100%", session }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<XTerm | null>(null);
  const fitRef = useRef<FitAddon | null>(null);
  const sessionRef = useRef<SandboxSession>(session ?? createSession());
  const lineRef = useRef("");
  const historyRef = useRef<string[]>([]);
  const histIdxRef = useRef(-1);
  const themeId = useAppStore((s) => s.settings.themeId);
  const fontSize = useAppStore((s) => s.settings.fontSize);

  useEffect(() => {
    if (!containerRef.current) return;
    const theme = THEMES.find((t) => t.id === themeId) ?? THEMES[0];
    const term = new XTerm({
      cursorBlink: true,
      fontSize,
      fontFamily: '"JetBrains Mono", "Cascadia Code", Consolas, monospace',
      theme: {
        background: theme.colors.terminalBg,
        foreground: theme.colors.terminalFg,
        cursor: theme.colors.terminalCursor,
        selectionBackground: theme.colors.accent + "44",
      },
      scrollback: 5000,
      allowProposedApi: true,
    });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(containerRef.current);
    fit.fit();
    termRef.current = term;
    fitRef.current = fit;

    const print = (s: string) => term.write(s + "\r\n");
    const prompt = () => `\x1b[32msandbox@fahimx\x1b[0m:\x1b[34m${sessionRef.current.state.cwd}\x1b[0m$ `;

    print("FahimX Sandbox Terminal — a safe simulated environment.");
    print("This is NOT your real shell. Type 'help' for available commands.");
    term.write(prompt());

    term.onData((data) => {
      const s = sessionRef.current;
      for (const ch of data) {
        if (ch === "\r") {
          term.write("\r\n");
          const line = lineRef.current;
          const result = runSandboxCommand(s, line);
          useAppStore.getState().addRecentCommand(line);
          onCommand?.(line, result.output, result.exitCode);
          if (result.output) {
            for (const l of result.output.split("\n")) {
              if (l === "\x1b[2J\x1b[H") term.clear();
              else print(l);
            }
          }
          if (line.trim()) {
            historyRef.current.push(line);
            histIdxRef.current = historyRef.current.length;
          }
          lineRef.current = "";
          term.write(prompt());
        } else if (ch === "\x7f") {
          if (lineRef.current.length) {
            lineRef.current = lineRef.current.slice(0, -1);
            term.write("\b \b");
          }
        } else if (ch === "\x03") {
          // Ctrl+C
          print("^C");
          lineRef.current = "";
          term.write(prompt());
        } else if (ch === "\u001b[A") {
          // up arrow
          if (histIdxRef.current > 0) {
            histIdxRef.current--;
            const h = historyRef.current[histIdxRef.current] ?? "";
            term.write("\x1b[2K\r" + prompt() + h);
            lineRef.current = h;
          }
        } else if (ch === "\u001b[B") {
          if (histIdxRef.current < historyRef.current.length) {
            histIdxRef.current++;
            const h = historyRef.current[histIdxRef.current] ?? "";
            term.write("\x1b[2K\r" + prompt() + h);
            lineRef.current = h;
          }
        } else if (ch >= " ") {
          lineRef.current += ch;
          term.write(ch);
        }
      }
    });

    const ro = new ResizeObserver(() => fit.fit());
    ro.observe(containerRef.current);

    onReady?.({
      runCommand: (cmd: string) => {
        term.write(cmd + "\r\n");
        const r = runSandboxCommand(sessionRef.current, cmd);
        onCommand?.(cmd, r.output, r.exitCode);
        for (const l of r.output.split("\n")) if (l) print(l);
        term.write(prompt());
      },
      focus: () => term.focus(),
    });

    return () => {
      ro.disconnect();
      term.dispose();
      termRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Recreate terminal when theme/font size changes (cheap enough for sandbox)
  useEffect(() => {
    // Update theme options live instead of recreating.
    const term = termRef.current;
    if (!term) return;
    const theme = THEMES.find((t) => t.id === themeId) ?? THEMES[0];
    term.options.theme = {
      background: theme.colors.terminalBg,
      foreground: theme.colors.terminalFg,
      cursor: theme.colors.terminalCursor,
      selectionBackground: theme.colors.accent + "44",
    };
    term.options.fontSize = fontSize;
  }, [themeId, fontSize]);

  return <div ref={containerRef} style={{ height }} className="w-full overflow-hidden" />;
}
