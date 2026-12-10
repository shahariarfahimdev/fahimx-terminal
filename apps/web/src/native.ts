// Bridge types mirroring apps/desktop/electron/preload.ts.
// In the browser, window.fahimx is undefined and everything degrades gracefully.

export interface ShellOption {
  id: string;
  name: string;
  available: boolean;
}

export interface ToolInfo {
  id: string;
  name: string;
  path: string | null;
  version: string | null;
  category: string;
}

export interface SystemInfo {
  platform: string;
  arch: string;
  release: string;
  hostname: string;
  user: string;
  home: string;
  cwd: string;
  shells: string[];
}

export interface FahimXBridge {
  platform: string;
  isDesktop: true;
  terminal: {
    create: (opts?: { shellId?: string; cwd?: string; cols?: number; rows?: number }) => Promise<{ id: string; shell: string; shellId: string }>;
    write: (id: string, data: string) => Promise<boolean>;
    resize: (id: string, cols: number, rows: number) => Promise<boolean>;
    kill: (id: string) => Promise<boolean>;
    list: () => Promise<{ id: string; shell: string; cwd: string }[]>;
    onData: (cb: (p: { id: string; data: string }) => void) => () => void;
    onExit: (cb: (p: { id: string; code: number }) => void) => () => void;
  };
  system: {
    shells: () => Promise<ShellOption[]>;
    discover: () => Promise<ToolInfo[]>;
    info: () => Promise<SystemInfo>;
  };
}

declare global {
  interface Window {
    fahimx?: FahimXBridge;
  }
}

export function getBridge(): FahimXBridge | null {
  return typeof window !== "undefined" && window.fahimx?.isDesktop ? window.fahimx : null;
}
