// FahimX Terminal — preload bridge.
// Exposes a minimal, typed API surface. No generic process execution:
// the renderer can create/write/resize/kill PTY sessions and query
// system info — nothing else.

import { contextBridge, ipcRenderer } from "electron";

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

const api = {
  platform: process.platform,
  isDesktop: true,

  terminal: {
    create: (opts?: { shellId?: string; cwd?: string; cols?: number; rows?: number }) =>
      ipcRenderer.invoke("terminal:create", opts ?? {}) as Promise<{ id: string; shell: string; shellId: string }>,
    write: (id: string, data: string) => ipcRenderer.invoke("terminal:write", { id, data }) as Promise<boolean>,
    resize: (id: string, cols: number, rows: number) => ipcRenderer.invoke("terminal:resize", { id, cols, rows }) as Promise<boolean>,
    kill: (id: string) => ipcRenderer.invoke("terminal:kill", { id }) as Promise<boolean>,
    list: () => ipcRenderer.invoke("terminal:list") as Promise<{ id: string; shell: string; cwd: string }[]>,
    onData: (cb: (payload: { id: string; data: string }) => void) => {
      const handler = (_e: Electron.IpcRendererEvent, payload: { id: string; data: string }) => cb(payload);
      ipcRenderer.on("terminal:data", handler);
      return () => ipcRenderer.removeListener("terminal:data", handler);
    },
    onExit: (cb: (payload: { id: string; code: number }) => void) => {
      const handler = (_e: Electron.IpcRendererEvent, payload: { id: string; code: number }) => cb(payload);
      ipcRenderer.on("terminal:exit", handler);
      return () => ipcRenderer.removeListener("terminal:exit", handler);
    },
  },

  system: {
    shells: () => ipcRenderer.invoke("system:shells") as Promise<ShellOption[]>,
    discover: () => ipcRenderer.invoke("system:discover") as Promise<ToolInfo[]>,
    info: () =>
      ipcRenderer.invoke("system:info") as Promise<{
        platform: string; arch: string; release: string; hostname: string;
        user: string; home: string; cwd: string; shells: string[];
      }>,
  },
};

contextBridge.exposeInMainWorld("fahimx", api);

export type FahimXBridge = typeof api;
