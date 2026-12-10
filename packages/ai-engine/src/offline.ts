import type { AICommandCard, CommandEntry } from "@fahimx/shared-types";
import { searchCommands } from "@fahimx/command-atlas";
import { card, effectiveRisk, type AIProvider, type AIContext } from "./providers.js";

interface Rule {
  match: RegExp;
  build: (ctx: AIContext) => AICommandCard;
}

const ps = (ctx: AIContext) => ctx.shell === "powershell" || ctx.shell === "pwsh" || ctx.os === "windows";
const bashish = (ctx: AIContext) => !ps(ctx);

const RULES: Rule[] = [
  {
    match: /port\s+.*(use|using|occup)/i,
    build: (ctx) => card({
      command: ps(ctx)
        ? "Get-NetTCPConnection -LocalPort 3000 | Select-Object OwningProcess"
        : "lsof -i :3000 || ss -tulpn | grep :3000",
      explanation: "Find which process is listening on a port.",
      riskLevel: effectiveRisk("Get-NetTCPConnection", ctx.shell).level,
      flags: ps(ctx)
        ? [{ flag: "-LocalPort", description: "Filter to a specific port." }]
        : [{ flag: "-i", description: "Show internet connections." }],
      prerequisites: ps(ctx) ? ["PowerShell 5.1+"] : ["lsof (Linux/macOS) or ss (Linux)"],
      possibleSideEffects: [],
      alternatives: [{ command: bashish(ctx) ? "netstat -tulpn | grep :3000" : "netstat -ano | findstr :3000", note: "Netstat alternative — may need admin rights." }],
      steps: [{ stepNumber: 1, title: "Identify the PID", command: ps(ctx) ? "Get-NetTCPConnection -LocalPort 3000" : "lsof -i :3000", detail: "Lists the process holding the port.", requiresConfirmation: false }],
    }),
  },
  {
    match: /list.*files|files.*list|show.*files/i,
    build: (ctx) => card({
      command: ps(ctx) ? "Get-ChildItem -Force" : "ls -la",
      explanation: "List files in the current directory, including hidden files.",
      riskLevel: "safe",
      flags: ps(ctx)
        ? [{ flag: "-Force", description: "Include hidden items." }]
        : [{ flag: "-l", description: "Long format." }, { flag: "-a", description: "All files including hidden." }],
      possibleSideEffects: [],
      alternatives: [{ command: ps(ctx) ? "ls -la" : "Get-ChildItem -Force", note: "Cross-shell equivalent." }],
      steps: [{ stepNumber: 1, title: "List directory", command: ps(ctx) ? "Get-ChildItem -Force" : "ls -la", detail: "Displays entries with details.", requiresConfirmation: false }],
    }),
  },
  {
    match: /disk.*(space|usage)|storage/i,
    build: (ctx) => card({
      command: ps(ctx) ? "Get-PSDrive -PSProvider FileSystem" : "df -h",
      explanation: "Show disk space usage.",
      riskLevel: "safe",
      flags: ps(ctx) ? [] : [{ flag: "-h", description: "Human-readable sizes." }],
      possibleSideEffects: [],
      alternatives: [{ command: bashish(ctx) ? "du -sh ./*" : "du -sh", note: "Directory-level usage breakdown." }],
      steps: [{ stepNumber: 1, title: "Check disk usage", command: ps(ctx) ? "Get-PSDrive -PSProvider FileSystem" : "df -h", detail: "Shows free/used space per filesystem.", requiresConfirmation: false }],
    }),
  },
  {
    match: /react.*project|create.*react/i,
    build: (ctx) => card({
      command: "npm create vite@latest my-app -- --template react-ts",
      explanation: "Scaffold a new React + TypeScript project with Vite.",
      riskLevel: "caution",
      prerequisites: ["Node.js 18+", "npm"],
      possibleSideEffects: ["Creates a new directory my-app/", "Downloads packages from npm"],
      alternatives: [{ command: "npx create-next-app@latest my-app", note: "Next.js full-stack alternative." }],
      steps: [
        { stepNumber: 1, title: "Scaffold project", command: "npm create vite@latest my-app -- --template react-ts", detail: "Creates the project files.", requiresConfirmation: true },
        { stepNumber: 2, title: "Install dependencies", command: "cd my-app && npm install", detail: "Downloads dependencies.", requiresConfirmation: true },
        { stepNumber: 3, title: "Start dev server", command: "npm run dev", detail: "Starts Vite on localhost.", requiresConfirmation: false },
      ],
      flags: [{ flag: "--template", description: "Project template." }],
    }),
  },
  {
    match: /git.*(push|github)|push.*github/i,
    build: () => card({
      command: "git push -u origin main",
      explanation: "Push your local commits to the remote repository and set upstream tracking.",
      riskLevel: "caution",
      prerequisites: ["git remote 'origin' configured", "commits staged and committed"],
      possibleSideEffects: ["Publishes commits to the remote repository"],
      alternatives: [{ command: "gh repo create my-app --public --source=. --push", note: "Create the GitHub repo and push in one step (needs GitHub CLI)." }],
      steps: [
        { stepNumber: 1, title: "Check status", command: "git status", detail: "Confirm what will be pushed.", requiresConfirmation: false },
        { stepNumber: 2, title: "Push", command: "git push -u origin main", detail: "Uploads commits to origin.", requiresConfirmation: true },
      ],
      flags: [{ flag: "-u", description: "Set upstream tracking branch." }],
    }),
  },
  {
    match: /duplicate.*files|find.*duplicate/i,
    build: (ctx) => card({
      command: bashish(ctx)
        ? "fdupes -r . || find . -type f -exec md5sum {} + | sort | uniq -w32 -d"
        : "Get-ChildItem -Recurse -File | Group-Object Length, @{n='Hash';e={(Get-FileHash $_.FullName -Algorithm MD5).Hash}} | Where-Object Count -gt 1",
      explanation: "Find duplicate files by hashing contents.",
      riskLevel: "safe",
      prerequisites: bashish(ctx) ? ["fdupes (optional) or findutils + coreutils"] : ["PowerShell 5.1+"],
      possibleSideEffects: [],
      alternatives: [{ command: "fdupes -rd .", note: "Delete duplicates interactively (destructive — review first)." }],
      steps: [{ stepNumber: 1, title: "Scan", command: bashish(ctx) ? "fdupes -r ." : "Get-ChildItem -Recurse -File | Group-Object Length", detail: "Groups files by size/hash.", requiresConfirmation: false }],
    }),
  },
  {
    match: /kill.*(process|port)|stop.*process/i,
    build: (ctx) => card({
      command: ps(ctx) ? "Stop-Process -Id <PID> -Force" : "kill <PID>",
      explanation: "Terminate a process by its PID. Find the PID first with the port-lookup or process-list command.",
      riskLevel: "destructive",
      prerequisites: ["The target PID"],
      possibleSideEffects: ["Terminates the process — unsaved work may be lost"],
      alternatives: [{ command: ps(ctx) ? "Stop-Process -Name node" : "pkill node", note: "Kill by process name instead of PID." }],
      steps: [
        { stepNumber: 1, title: "Identify PID", command: ps(ctx) ? "Get-Process node" : "pgrep node", detail: "Find the process ID.", requiresConfirmation: false },
        { stepNumber: 2, title: "Terminate", command: ps(ctx) ? "Stop-Process -Id <PID>" : "kill <PID>", detail: "Sends SIGTERM (graceful).", requiresConfirmation: true },
      ],
      flags: [{ flag: ps(ctx) ? "-Force" : "-9", description: "Force kill if graceful fails." }],
    }),
  },
  {
    match: /convert.*(bash|powershell|command)|translate/i,
    build: (ctx) => card({
      command: ps(ctx) ? "Get-ChildItem -Recurse -Filter *.log" : "find . -name \"*.log\"",
      explanation: "Cross-shell translation example: 'find all .log files' in your current shell.",
      riskLevel: "safe",
      possibleSideEffects: [],
      alternatives: [{ command: ps(ctx) ? "find . -name '*.log'" : "Get-ChildItem -Recurse -Filter *.log", note: "The other shell's version." }],
      steps: [{ stepNumber: 1, title: "Run search", command: ps(ctx) ? "Get-ChildItem -Recurse -Filter *.log" : "find . -name \"*.log\"", detail: "Lists matching files.", requiresConfirmation: false }],
    }),
  },
  {
    match: /java.*(compile|run)|javac/i,
    build: () => card({
      command: "javac Main.java && java Main",
      explanation: "Compile a Java file and run the resulting class.",
      riskLevel: "caution",
      prerequisites: ["JDK installed (javac + java on PATH)"],
      possibleSideEffects: ["Creates .class files in the current directory"],
      alternatives: [{ command: "java Main.java", note: "Java 11+ single-file source launch — no explicit compile." }],
      steps: [
        { stepNumber: 1, title: "Compile", command: "javac Main.java", detail: "Produces Main.class.", requiresConfirmation: false },
        { stepNumber: 2, title: "Run", command: "java Main", detail: "Executes the class.", requiresConfirmation: false },
      ],
      flags: [],
    }),
  },
  {
    match: /start.*(database|mysql|postgres|mongo|redis)/i,
    build: () => card({
      command: "docker run -d --name devdb -e POSTGRES_PASSWORD=dev -p 5432:5432 postgres:16",
      explanation: "Start a local PostgreSQL database in Docker (dev credentials only).",
      riskLevel: "caution",
      prerequisites: ["Docker Desktop running"],
      possibleSideEffects: ["Pulls the postgres image (~250MB)", "Starts a container exposing port 5432", "Creates a local database with password 'dev' — dev only, never production"],
      alternatives: [{ command: "docker compose up -d db", note: "If the project has a compose file." }],
      steps: [{ stepNumber: 1, title: "Start container", command: "docker run -d --name devdb -e POSTGRES_PASSWORD=dev -p 5432:5432 postgres:16", detail: "Runs PostgreSQL in the background.", requiresConfirmation: true }],
      flags: [{ flag: "-d", description: "Detached mode." }, { flag: "-p", description: "Port mapping." }],
    }),
  },
  {
    match: /aws.*profile|configure.*aws/i,
    build: () => card({
      command: "aws configure",
      explanation: "Interactively configure AWS CLI credentials and defaults.",
      riskLevel: "caution",
      prerequisites: ["AWS CLI installed", "IAM access keys"],
      possibleSideEffects: ["Writes credentials to ~/.aws/credentials"],
      alternatives: [{ command: "aws configure sso", note: "SSO-based login (recommended for teams)." }],
      steps: [{ stepNumber: 1, title: "Configure", command: "aws configure", detail: "Prompts for key, secret, region, output format.", requiresConfirmation: false }],
    }),
  },
];

const GENERIC_FALLBACK = /./;

export const offlineProvider: AIProvider = {
  id: "offline",
  name: "Offline Assistant",
  implemented: true,
  requiresKey: false,

  async generateCommand(request: string, context: AIContext): Promise<AICommandCard | null> {
    // First: search the local command atlas for relevant entries.
    const atlasHits = searchCommands(request, { shell: context.shell === "powershell" || context.shell === "pwsh" ? "powershell" : context.shell === "cmd" ? "cmd" : "bash" });
    const top = atlasHits[0];
    if (top && RULES.every((r) => !r.match.test(request))) {
      return cardFromEntry(top, context);
    }
    for (const rule of RULES) {
      if (rule.match.test(request)) return rule.build(context);
    }
    if (top) return cardFromEntry(top, context);
    return null;
  },

  async explain(prompt: string, context?: AIContext): Promise<string> {
    const hits = searchCommands(prompt, {});
    if (hits.length === 0) {
      return "I couldn't match that to a known command. Try rephrasing, or browse the Command Atlas for reference entries.";
    }
    const c: CommandEntry = hits[0];
    return `**${c.name}** — ${c.purpose}\n\nSyntax: \`${c.syntax}\`\n\nExample: \`${c.examples[0]?.command ?? ""}\` — ${c.examples[0]?.description ?? ""}\n\nRisk: ${c.risk}. Shells: ${c.shells.join(", ")}.`;
  },
};

function cardFromEntry(entry: CommandEntry, _ctx: AIContext): AICommandCard {
  const ex = entry.examples[0];
  return card({
    command: ex?.command ?? entry.syntax,
    explanation: entry.purpose,
    riskLevel: entry.risk,
    prerequisites: entry.prerequisites ?? [],
    flags: entry.flags ?? [],
    expectedOutput: ex?.output,
    possibleSideEffects: entry.risk === "safe" ? [] : ["May modify files or system state — review before running."],
    alternatives: (entry.equivalents ?? []).map((e) => ({ command: e.command, note: `${e.shell}: ${e.note ?? "equivalent command"}` })),
    steps: [{ stepNumber: 1, title: `Run ${entry.name}`, command: ex?.command ?? entry.syntax, detail: ex?.description ?? entry.purpose, requiresConfirmation: entry.risk !== "safe" }],
  });
}

export { GENERIC_FALLBACK };
