import { execFile } from "node:child_process";
import os from "node:os";
import path from "node:path";

export interface ShellInfo {
  id: string;
  name: string;
  path: string;
  args: string[];
  available: boolean;
}

function which(cmd: string, args: string[] = ["--version"]): Promise<string | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), 4000);
    execFile(cmd, args, { timeout: 4000, windowsHide: true }, (err, stdout) => {
      clearTimeout(timer);
      if (err) resolve(null);
      else resolve(stdout.trim().split("\n")[0] ?? "");
    });
  });
}

async function findOnPath(name: string): Promise<string | null> {
  if (process.platform === "win32") {
    const out = await which("where.exe", [name]);
    if (out) {
      const first = out.split("\n")[0]?.trim();
      return first || null;
    }
    return null;
  }
  return (await which("which", [name])) ? name : null;
}

const COMMON_PATHS: Record<string, string[]> = {
  powershell: [
    "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe",
    "/usr/bin/pwsh",
    "/bin/zsh",
    "/bin/bash",
    "/bin/sh",
  ],
  pwsh: ["/usr/local/bin/pwsh", "/opt/homebrew/bin/pwsh", "C:\\Program Files\\PowerShell\\7\\pwsh.exe"],
  bash: ["/bin/bash", "/usr/bin/bash", "/opt/homebrew/bin/bash"],
  zsh: ["/bin/zsh", "/usr/bin/zsh", "/opt/homebrew/bin/zsh"],
  fish: ["/usr/local/bin/fish", "/opt/homebrew/bin/fish", "/usr/bin/fish"],
};

export async function detectShells(): Promise<ShellInfo[]> {
  const shells: ShellInfo[] = [];
  const home = os.homedir();

  if (process.platform === "win32") {
    // cmd.exe — always present
    shells.push({ id: "cmd", name: "Command Prompt", path: path.join(process.env.SystemRoot ?? "C:\\Windows", "System32", "cmd.exe"), args: [], available: true });

    // Windows PowerShell 5.1
    const ps51 = "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe";
    if ((await which(ps51, ["-NoProfile", "-Command", "$PSVersionTable.PSVersion.ToString()"])) !== null) {
      shells.push({ id: "powershell", name: "Windows PowerShell", path: ps51, args: [], available: true });
    }

    // PowerShell 7
    const pwshPath = (await findOnPath("pwsh")) ?? "C:\\Program Files\\PowerShell\\7\\pwsh.exe";
    if ((await which(pwshPath, ["-NoProfile", "-Command", "$PSVersionTable.PSVersion.ToString()"])) !== null) {
      shells.push({ id: "pwsh", name: "PowerShell 7", path: pwshPath, args: [], available: true });
    }

    // Git Bash
    const gitBash = [
      "C:\\Program Files\\Git\\bin\\bash.exe",
      "C:\\Program Files (x86)\\Git\\bin\\bash.exe",
      path.join(home, "AppData\\Local\\Programs\\Git\\bin\\bash.exe"),
    ].find((p) => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        require("node:fs").accessSync(p);
        return true;
      } catch {
        return false;
      }
    });
    if (gitBash) shells.push({ id: "git-bash", name: "Git Bash", path: gitBash, args: ["--login", "-i"], available: true });

    // WSL
    const wsl = await which("wsl.exe", ["-l", "-q"]);
    if (wsl !== null) {
      const distros = wsl.split("\n").map((d) => d.trim().replace(/\0/g, "")).filter(Boolean);
      for (const d of distros.slice(0, 4)) {
        shells.push({ id: `wsl:${d}`, name: `WSL: ${d}`, path: "wsl.exe", args: ["-d", d], available: true });
      }
      if (distros.length === 0) shells.push({ id: "wsl", name: "WSL (default)", path: "wsl.exe", args: [], available: true });
    }
  } else {
    // POSIX
    for (const id of ["zsh", "bash", "fish", "pwsh"] as const) {
      const p = await findOnPath(id) ?? COMMON_PATHS[id]?.find((c) => {
        try { require("node:fs").accessSync(c); return true; } catch { return false; }
      });
      if (p) {
        const name = id === "pwsh" ? "PowerShell 7" : id.charAt(0).toUpperCase() + id.slice(1);
        shells.push({ id, name, path: p, args: ["-i"], available: true });
      }
    }
    if (process.platform === "darwin") {
      shells.push({ id: "sh", name: "sh", path: "/bin/sh", args: [], available: true });
    }
  }

  return shells;
}
