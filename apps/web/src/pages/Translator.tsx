import { useMemo, useState } from "react";
import { ArrowRightLeft, Copy, Check } from "lucide-react";

interface Task {
  id: string;
  task: string;
  powershell: string;
  cmd: string;
  bash: string;
  note?: string;
}

const TASKS: Task[] = [
  { id: "list-hidden", task: "List files including hidden ones", powershell: "Get-ChildItem -Force", cmd: "dir /a", bash: "ls -la", note: "PowerShell shows a table; ls -la shows Unix-style details." },
  { id: "current-dir", task: "Show current directory", powershell: "Get-Location", cmd: "cd", bash: "pwd" },
  { id: "read-file", task: "Read a text file", powershell: "Get-Content notes.txt", cmd: "type notes.txt", bash: "cat notes.txt" },
  { id: "create-dir", task: "Create a directory", powershell: "New-Item -ItemType Directory projects", cmd: "mkdir projects", bash: "mkdir projects" },
  { id: "delete-file", task: "Delete a file", powershell: "Remove-Item old.txt", cmd: "del old.txt", bash: "rm old.txt", note: "Remove-Item prompts by default; rm does not." },
  { id: "move-file", task: "Move/rename a file", powershell: "Move-Item old.txt new.txt", cmd: "move old.txt new.txt", bash: "mv old.txt new.txt" },
  { id: "copy-file", task: "Copy a file", powershell: "Copy-Item a.txt b.txt", cmd: "copy a.txt b.txt", bash: "cp a.txt b.txt" },
  { id: "search-text", task: "Search file contents", powershell: "Select-String -Pattern 'TODO' -Path .\\src\\*", cmd: "findstr /s /i \"TODO\" src\\*", bash: "grep -ri TODO src/" },
  { id: "processes", task: "List running processes", powershell: "Get-Process", cmd: "tasklist", bash: "ps aux" },
  { id: "kill-process", task: "Stop a process", powershell: "Stop-Process -Id 1234", cmd: "taskkill /PID 1234", bash: "kill 1234", note: "Add -Force / /F / -9 for forced termination." },
  { id: "disk-space", task: "Show disk space", powershell: "Get-PSDrive -PSProvider FileSystem", cmd: "dir /-c", bash: "df -h" },
  { id: "env-var", task: "Show environment variables", powershell: "Get-ChildItem Env:", cmd: "set", bash: "env | sort", note: "PowerShell uses the Env: drive; CMD's set also assigns." },
  { id: "network-info", task: "Show network config", powershell: "Get-NetIPConfiguration", cmd: "ipconfig /all", bash: "ip addr" },
  { id: "find-file", task: "Find files by name", powershell: "Get-ChildItem -Recurse -Filter *.log", cmd: "dir /s /b *.log", bash: "find . -name '*.log'" },
  { id: "download", task: "Download a URL", powershell: "Invoke-WebRequest https://example.com -OutFile f.zip", cmd: "curl -o f.zip https://example.com", bash: "curl -o f.zip https://example.com", note: "curl.exe ships with Windows 10+; older CMD lacks it." },
];

const SHELLS = ["powershell", "cmd", "bash"] as const;

export function TranslatorPage() {
  const [from, setFrom] = useState<(typeof SHELLS)[number]>("powershell");
  const [to, setTo] = useState<(typeof SHELLS)[number]>("bash");
  const [copied, setCopied] = useState<string | null>(null);

  const rows = useMemo(() => TASKS.filter((t) => t[from] && t[to]), [from, to]);

  function copy(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 1200);
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Command Translator</h1>
        <p className="text-sm text-text-dim">
          Translate common tasks between PowerShell, CMD, and Bash. Equivalents are close, not always identical — notes flag meaningful differences.
        </p>
      </header>

      <div className="mb-4 flex items-center gap-3">
        <select value={from} onChange={(e) => setFrom(e.target.value as typeof from)} className="h-9 rounded-md border border-border bg-surface px-3 text-sm" aria-label="From shell">
          {SHELLS.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
        <ArrowRightLeft size={16} className="text-text-dim" />
        <select value={to} onChange={(e) => setTo(e.target.value as typeof to)} className="h-9 rounded-md border border-border bg-surface px-3 text-sm" aria-label="To shell">
          {SHELLS.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
        <span className="text-xs text-text-dim">{rows.length} translations</span>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface text-left text-xs uppercase tracking-wide text-text-dim">
              <th className="px-4 py-2.5 font-medium">Task</th>
              <th className="px-4 py-2.5 font-medium">{label(from)}</th>
              <th className="px-4 py-2.5 font-medium">{label(to)}</th>
              <th className="px-4 py-2.5 font-medium">Notes</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.id} className="border-b border-border/50 last:border-0 hover:bg-surface-alt/50">
                <td className="px-4 py-2.5 font-medium">{t.task}</td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <code className="mono text-accent">{t[from]}</code>
                    <button onClick={() => copy(t[from], t.id + "-f")} className="text-text-dim hover:text-text" aria-label="Copy">
                      {copied === t.id + "-f" ? <Check size={12} className="text-success" /> : <Copy size={12} />}
                    </button>
                  </div>
                </td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <code className="mono text-accent">{t[to]}</code>
                    <button onClick={() => copy(t[to], t.id + "-t")} className="text-text-dim hover:text-text" aria-label="Copy">
                      {copied === t.id + "-t" ? <Check size={12} className="text-success" /> : <Copy size={12} />}
                    </button>
                  </div>
                </td>
                <td className="px-4 py-2.5 text-xs text-text-dim">{t.note ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function label(s: string) {
  return { powershell: "PowerShell", cmd: "CMD", bash: "Bash / Zsh" }[s] ?? s;
}
