import { execFile } from "node:child_process";
import os from "node:os";

export interface ToolInfo {
  id: string;
  name: string;
  path: string | null;
  version: string | null;
  category: "vcs" | "runtime" | "language" | "build" | "cloud" | "database" | "container" | "shell" | "other";
}

interface Probe {
  id: string;
  name: string;
  binary: string;
  args: string[];
  category: ToolInfo["category"];
}

const PROBES: Probe[] = [
  { id: "git", name: "Git", binary: "git", args: ["--version"], category: "vcs" },
  { id: "gh", name: "GitHub CLI", binary: "gh", args: ["--version"], category: "vcs" },
  { id: "node", name: "Node.js", binary: "node", args: ["--version"], category: "runtime" },
  { id: "npm", name: "npm", binary: "npm", args: ["--version"], category: "runtime" },
  { id: "pnpm", name: "pnpm", binary: "pnpm", args: ["--version"], category: "runtime" },
  { id: "yarn", name: "Yarn", binary: "yarn", args: ["--version"], category: "runtime" },
  { id: "bun", name: "Bun", binary: "bun", args: ["--version"], category: "runtime" },
  { id: "deno", name: "Deno", binary: "deno", args: ["--version"], category: "runtime" },
  { id: "python", name: "Python", binary: "python", args: ["--version"], category: "language" },
  { id: "python3", name: "Python 3", binary: "python3", args: ["--version"], category: "language" },
  { id: "java", name: "Java", binary: "java", args: ["-version"], category: "language" },
  { id: "javac", name: "javac", binary: "javac", args: ["-version"], category: "language" },
  { id: "mvn", name: "Maven", binary: "mvn", args: ["--version"], category: "build" },
  { id: "gradle", name: "Gradle", binary: "gradle", args: "--version".split(" "), category: "build" },
  { id: "dotnet", name: ".NET", binary: "dotnet", args: ["--version"], category: "language" },
  { id: "go", name: "Go", binary: "go", args: ["version"], category: "language" },
  { id: "rustc", name: "Rust", binary: "rustc", args: ["--version"], category: "language" },
  { id: "cargo", name: "Cargo", binary: "cargo", args: ["--version"], category: "build" },
  { id: "php", name: "PHP", binary: "php", args: ["--version"], category: "language" },
  { id: "ruby", name: "Ruby", binary: "ruby", args: ["--version"], category: "language" },
  { id: "swift", name: "Swift", binary: "swift", args: ["--version"], category: "language" },
  { id: "flutter", name: "Flutter", binary: "flutter", args: ["--version"], category: "language" },
  { id: "docker", name: "Docker", binary: "docker", args: ["--version"], category: "container" },
  { id: "kubectl", name: "kubectl", binary: "kubectl", args: ["version", "--client"], category: "container" },
  { id: "aws", name: "AWS CLI", binary: "aws", args: ["--version"], category: "cloud" },
  { id: "az", name: "Azure CLI", binary: "az", args: ["version"], category: "cloud" },
  { id: "gcloud", name: "Google Cloud CLI", binary: "gcloud", args: ["--version"], category: "cloud" },
  { id: "terraform", name: "Terraform", binary: "terraform", args: ["version"], category: "cloud" },
  { id: "vercel", name: "Vercel CLI", binary: "vercel", args: ["--version"], category: "cloud" },
  { id: "gh-cli", name: "GitLab CLI", binary: "glab", args: ["--version"], category: "vcs" },
  { id: "mysql", name: "MySQL client", binary: "mysql", args: ["--version"], category: "database" },
  { id: "psql", name: "psql", binary: "psql", args: ["--version"], category: "database" },
  { id: "mongosh", name: "MongoDB Shell", binary: "mongosh", args: ["--version"], category: "database" },
  { id: "redis-cli", name: "Redis CLI", binary: "redis-cli", args: ["--version"], category: "database" },
  { id: "sqlite3", name: "SQLite", binary: "sqlite3", args: ["--version"], category: "database" },
  { id: "pwsh", name: "PowerShell 7", binary: "pwsh", args: ["--version"], category: "shell" },
  { id: "ollama", name: "Ollama", binary: "ollama", args: ["--version"], category: "other" },
];

function probe(binary: string, args: string[]): Promise<{ found: boolean; path: string | null; version: string | null }> {
  return new Promise((resolve) => {
    // Resolve path first via `where`/`which` so we report a real location.
    const finder = process.platform === "win32" ? "where.exe" : "which";
    execFile(finder, [binary], { timeout: 3000, windowsHide: true }, (findErr, findOut) => {
      if (findErr) return resolve({ found: false, path: null, version: null });
      const binPath = findOut.trim().split("\n")[0]?.trim() || binary;
      // On Windows, PATH shims (npm, pnpm…) are .cmd/.bat or extensionless
      // scripts that execFile can't spawn — route through cmd.exe instead.
      const useCmd = process.platform === "win32";
      const runBin = useCmd ? (process.env.ComSpec ?? "cmd.exe") : binary;
      const runArgs = useCmd ? ["/d", "/s", "/c", binary, ...args] : args;
      execFile(runBin, runArgs, { timeout: 5000, windowsHide: true }, (err, stdout, stderr) => {
        if (err && !stdout && !stderr) return resolve({ found: true, path: binPath, version: null });
        const text = (stdout || stderr || "").trim().split("\n")[0] ?? "";
        resolve({ found: true, path: binPath, version: text.slice(0, 120) || null });
      });
    });
  });
}

export async function discoverTools(onProgress?: (done: number, total: number) => void): Promise<ToolInfo[]> {
  const results: ToolInfo[] = [];
  let done = 0;
  // Run in small batches to stay responsive.
  const BATCH = 6;
  for (let i = 0; i < PROBES.length; i += BATCH) {
    const batch = PROBES.slice(i, i + BATCH);
    const settled = await Promise.all(batch.map(async (p) => {
      const r = await probe(p.binary, p.args);
      return {
        id: p.id, name: p.name, path: r.path, version: r.version, category: p.category,
        installed: r.found,
      };
    }));
    for (const s of settled) {
      if (s.installed) results.push({ id: s.id, name: s.name, path: s.path, version: s.version, category: s.category });
    }
    done += batch.length;
    onProgress?.(done, PROBES.length);
  }
  return results;
}

export function systemInfo(): {
  platform: string; arch: string; release: string; hostname: string;
  user: string; home: string; cwd: string; shells: string[];
} {
  return {
    platform: process.platform,
    arch: process.arch,
    release: os.release(),
    hostname: os.hostname(),
    user: os.userInfo().username,
    home: os.homedir(),
    cwd: process.cwd(),
    shells: [process.env.SHELL, process.env.ComSpec].filter((x): x is string => Boolean(x)),
  };
}

