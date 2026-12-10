import { useEffect, useRef, useState } from "react";
import { Terminal as XTerm } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import "@xterm/xterm/css/xterm.css";
import { getBridge, type ShellOption } from "../native";
import { THEMES } from "../themes";
import { useAppStore } from "../store";

interface Props {
  height?: string;
  onSession?: (info: { id: string; shell: string }) => void;
}

/**
 * Real terminal backed by node-pty in the Electron main process.
 * Only renders when the desktop bridge is present.
 */
export function NativeTerminal({ height = "100%", onSession }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<XTerm | null>(null);
  const fitRef = useRef<FitAddon | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  const [shells, setShells] = useState<ShellOption[]>([]);
  const [activeShell, setActiveShell] = useState<string>("");
  const [status, setStatus] = useState<"starting" | "ready" | "error">("starting");
  const [error, setError] = useState<string | null>(null);
  const themeId = useAppStore((s) => s.settings.themeId);
  const fontSize = useAppStore((s) => s.settings.fontSize);

  const bridge = getBridge();

  // Load available shells once.
  useEffect(() => {
    if (!bridge) return;
    bridge.system.shells().then((s) => {
      setShells(s.filter((x) => x.available));
      if (s[0]) setActiveShell(s[0].id);
    }).catch(() => setStatus("error"));
  }, [bridge]);

  // Create the PTY session and wire xterm.
  useEffect(() => {
    if (!bridge || !containerRef.current || !activeShell) return;
    let disposed = false;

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
      scrollback: 10000,
    });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(containerRef.current);
    fit.fit();
    termRef.current = term;
    fitRef.current = fit;

    let sessionId: string | null = null;
    const offData = bridge.terminal.onData(({ id, data }) => {
      if (id === sessionId) term.write(data);
    });
    const offExit = bridge.terminal.onExit(({ id, code }) => {
      if (id === sessionId) {
        term.write(`\r\n\x1b[90m[process exited with code ${code}]\x1b[0m\r\n`);
        sessionIdRef.current = null;
      }
    });

    term.onData((data) => {
      if (sessionId) void bridge.terminal.write(sessionId, data);
    });

    bridge.terminal
      .create({ shellId: activeShell, cols: term.cols, rows: term.rows })
      .then((s) => {
        if (disposed) { void bridge.terminal.kill(s.id); return; }
        sessionId = s.id;
        sessionIdRef.current = s.id;
        setStatus("ready");
        onSession?.({ id: s.id, shell: s.shell });
      })
      .catch((e) => {
        setStatus("error");
        setError(e instanceof Error ? e.message : String(e));
      });

    const ro = new ResizeObserver(() => {
      fit.fit();
      if (sessionId) void bridge.terminal.resize(sessionId, term.cols, term.rows);
    });
    ro.observe(containerRef.current);

    return () => {
      disposed = true;
      ro.disconnect();
      offData();
      offExit();
      if (sessionId) void bridge.terminal.kill(sessionId);
      term.dispose();
      termRef.current = null;
      sessionIdRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bridge, activeShell]);

  // Live theme/font updates.
  useEffect(() => {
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

  if (!bridge) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center text-sm text-text-dim">
        Native terminal requires the FahimX desktop app. The web edition uses the safe sandbox instead.
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {shells.length > 1 && (
        <div className="flex items-center gap-1 border-b border-border bg-surface px-2 py-1">
          <span className="px-1 text-[10px] uppercase tracking-wide text-text-dim">Shell</span>
          {shells.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveShell(s.id)}
              className={`rounded px-2 py-1 text-xs ${activeShell === s.id ? "bg-accent/15 text-accent" : "text-text-dim hover:text-text"}`}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}
      {status === "error" && (
        <div className="border-b border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger">
          Failed to start shell: {error}
        </div>
      )}
      <div ref={containerRef} style={{ height }} className="min-h-0 flex-1 w-full" />
    </div>
  );
}
