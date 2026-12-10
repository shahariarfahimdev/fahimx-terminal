// FahimX Terminal — Electron main process.
// Security posture: contextIsolation ON, nodeIntegration OFF, sandbox ON.
// All renderer→main calls go through zod-validated IPC handlers (ipc.ts).
// There is intentionally NO generic "exec arbitrary command" channel —
// the renderer can only write to PTY sessions it created.

import { app, BrowserWindow, session, shell } from "electron";
import path from "node:path";
import { PtyManager } from "./pty-manager";
import { registerIpc } from "./ipc";

const isDev = !app.isPackaged;
let mainWindow: BrowserWindow | null = null;

const ptyManager = new PtyManager(
  (id, data) => mainWindow?.webContents.send("terminal:data", { id, data }),
  (id, code) => mainWindow?.webContents.send("terminal:exit", { id, code })
);

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 600,
    backgroundColor: "#0d0f12",
    title: "FahimX Terminal",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Restrict navigation and new windows.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://")) void shell.openExternal(url);
    return { action: "deny" };
  });
  mainWindow.webContents.on("will-navigate", (e, url) => {
    const allowed = isDev ? url.startsWith("http://localhost") : url.startsWith("file://");
    if (!allowed) e.preventDefault();
  });

  // Content Security Policy for the packaged app.
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        "Content-Security-Policy": [
          "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; img-src 'self' data:; connect-src 'self' http://localhost:* ws://localhost:* https://generativelanguage.googleapis.com; font-src 'self' data:",
        ],
      },
    });
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL || "http://localhost:5173";
  if (isDev) {
    void mainWindow.loadURL(devUrl);
  } else {
    void mainWindow.loadFile(path.join(__dirname, "..", "..", "web-dist", "index.html"));
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  registerIpc(ptyManager);
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  ptyManager.killAll();
  if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => ptyManager.killAll());
