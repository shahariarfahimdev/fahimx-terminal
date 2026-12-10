import { ipcMain } from "electron";
import { z } from "zod";
import { PtyManager } from "./pty-manager";
import { detectShells, type ShellInfo } from "./shells";
import { discoverTools, systemInfo } from "./discovery";
import os from "node:os";

const createSchema = z.object({
  shellId: z.string().max(64).optional(),
  cwd: z.string().max(1024).optional(),
  cols: z.number().int().min(1).max(500).default(80),
  rows: z.number().int().min(1).max(200).default(24),
});
const writeSchema = z.object({ id: z.string().max(64), data: z.string().max(1024 * 1024) });
const resizeSchema = z.object({
  id: z.string().max(64),
  cols: z.number().int().min(1).max(500),
  rows: z.number().int().min(1).max(200),
});
const idSchema = z.object({ id: z.string().max(64) });

let cachedShells: ShellInfo[] | null = null;

export function registerIpc(manager: PtyManager): void {
  ipcMain.handle("terminal:create", async (_e, raw: unknown) => {
    const input = createSchema.parse(raw ?? {});
    if (!cachedShells) cachedShells = await detectShells();
    const shell = cachedShells.find((s) => s.id === input.shellId) ?? cachedShells[0];
    if (!shell) throw new Error("No supported shell found on this system");

    const cwd = input.cwd && !input.cwd.includes("\0") ? input.cwd : os.homedir();
    const session = manager.spawn(shell.path, shell.args, cwd, input.cols, input.rows, `${shell.name} (${shell.id})`);
    return { id: session.id, shell: shell.name, shellId: shell.id };
  });

  ipcMain.handle("terminal:write", (_e, raw: unknown) => {
    const { id, data } = writeSchema.parse(raw);
    return manager.write(id, data);
  });

  ipcMain.handle("terminal:resize", (_e, raw: unknown) => {
    const { id, cols, rows } = resizeSchema.parse(raw);
    return manager.resize(id, cols, rows);
  });

  ipcMain.handle("terminal:kill", (_e, raw: unknown) => {
    const { id } = idSchema.parse(raw);
    return manager.kill(id);
  });

  ipcMain.handle("terminal:list", () => manager.list());

  ipcMain.handle("system:shells", async () => {
    cachedShells = await detectShells();
    return cachedShells.map(({ id, name, available }) => ({ id, name, available }));
  });

  ipcMain.handle("system:discover", async () => discoverTools());
  ipcMain.handle("system:info", () => systemInfo());
}
