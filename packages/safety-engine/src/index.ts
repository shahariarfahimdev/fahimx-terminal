import type { RiskLevel, ShellKind } from "@fahimx/shared-types";

export interface RiskAssessment {
  level: RiskLevel;
  reasons: string[];
  requiresConfirmation: boolean;
  isDestructive: boolean;
}

export interface ClassifiedSegment {
  raw: string;
  command: string;
  risk: RiskAssessment;
}

const DESTRUCTIVE_PATTERNS: { re: RegExp; reason: string }[] = [
  { re: /\brm\s+(-[a-zA-Z]*r[a-zA-Z]*f?|-[a-zA-Z]*f[a-zA-Z]*r?)\b/i, reason: "recursive/forced delete" },
  { re: /\brd\s+\/s\b/i, reason: "recursive directory delete (cmd)" },
  { re: /\bdel\s+\/[sfq]/i, reason: "forced/quiet delete (cmd)" },
  { re: /\bRemove-Item\b[^|;&]*-Recurse/i, reason: "recursive delete (PowerShell)" },
  { re: /\b(format|mkfs|fdisk|diskpart)\b/i, reason: "disk formatting/partitioning" },
  { re: /\b(shutdown|reboot|Restart-Computer|Stop-Computer)\b/i, reason: "system power operation" },
  { re: /\breg\s+(delete|add)\b/i, reason: "registry modification" },
  { re: /\bchmod\s+(-R\s+)?[0-7]{3,4}\s+\//i, reason: "permission change on absolute path" },
  { re: /\bchown\b/i, reason: "ownership change" },
  { re: /\bgit\s+(reset\s+--hard|push\s+(-f|--force)|clean\s+-[a-zA-Z]*f)/i, reason: "destructive git operation" },
  { re: /\b(npm|pnpm|yarn)\s+(publish|unpublish)\b/i, reason: "publishes to a package registry" },
  { re: /\bcurl\b[^|;&]*\|\s*(sudo\s+)?(ba|z|fi)?sh\b/i, reason: "download-and-execute pipeline" },
  { re: /\bwget\b[^|;&]*-O-\b[^|;&]*\|\s*(sudo\s+)?(ba|z|fi)?sh\b/i, reason: "download-and-execute pipeline" },
  { re: /\biwr\b|Invoke-WebRequest[^|;&]*\|\s*iex\b/i, reason: "remote script execution" },
  { re: /\bDROP\s+(TABLE|DATABASE)\b/i, reason: "database object deletion" },
  { re: /\bDELETE\s+FROM\b/i, reason: "database row deletion" },
  { re: /\bTRUNCATE\b/i, reason: "database table truncation" },
  { re: /\baws\s+\w+\s+delete\b/i, reason: "cloud resource deletion" },
  { re: /\baz\s+\w+\s+delete\b/i, reason: "cloud resource deletion" },
  { re: /\bgcloud\s+\w+\s+delete\b/i, reason: "cloud resource deletion" },
  { re: /\bkill\s+-9\b/i, reason: "force-kill process" },
  { re: /\btaskkill\s+\/(f|im)/i, reason: "forced process termination" },
];

const PRIVILEGE_PATTERNS = [/\bsudo\b/, /\brunas\b/, /\bsu\s+-/, /Start-Process[^|;&]*-Verb\s+RunAs/i];

const MUTATING_PATTERNS = [
  /\b(mv|move|cp|copy|xcopy|robocopy|rename|ren)\b/i,
  /\b(mkdir|md|New-Item)\b/i,
  /\b(git\s+(add|commit|merge|rebase|checkout|switch|restore|stash|tag|clone|init|pull|push))\b/i,
  /\b(npm|pnpm|yarn|pip|brew|apt|choco|winget|scoop)\s+(install|add|remove|uninstall|update|publish|init)\b/i,
  /(?:^|\s)>>?\s*\S/,
  /\btee\b/i,
  /\b(set|export|New-Variable|Set-ItemProperty)\b[^=]*=/i,
  /\bchmod|chown\b/i,
  /\bservice\s+(start|stop|restart)\b/i,
  /\bsystemctl\s+(start|stop|restart|enable|disable)\b/i,
];

const READ_ONLY = /^(ls|dir|cat|type|echo|pwd|cd|whoami|hostname|uname|git\s+(status|log|diff|branch|remote|show)|node\s+--version|npm\s+--version|python\s+--version|where|which|Get-ChildItem|Get-Content|Get-Location|Test-Path|history|clear|cls|help|man|ipconfig|ifconfig|ping|nslookup|netstat)\b/i;

export function splitCommandSegments(input: string): string[] {
  // Split on shell control operators, respecting quotes and escapes.
  const segments: string[] = [];
  let current = "";
  let quote: string | null = null;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      current += ch;
      if (ch === quote && input[i - 1] !== "\\") quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; current += ch; continue; }
    if (ch === "&" && input[i + 1] === "&") { segments.push(current); current = ""; i++; continue; }
    if (ch === "|" || ch === ";") { segments.push(current); current = ""; continue; }
    current += ch;
  }
  if (current.trim()) segments.push(current);
  return segments.map((s) => s.trim()).filter(Boolean);
}

export function classifySegment(segment: string, _shell?: ShellKind): RiskAssessment {
  const reasons: string[] = [];
  let level: RiskLevel = "safe";

  for (const { re, reason } of DESTRUCTIVE_PATTERNS) {
    if (re.test(segment)) {
      reasons.push(reason);
      level = "critical";
      break;
    }
  }

  if (level !== "critical") {
    for (const re of PRIVILEGE_PATTERNS) {
      if (re.test(segment)) {
        reasons.push("requires elevated privileges");
        if (level === "safe") level = "caution";
        break;
      }
    }
    for (const re of MUTATING_PATTERNS) {
      if (re.test(segment)) {
        reasons.push("modifies files, state, or external systems");
        if (level === "safe") level = "caution";
        break;
      }
    }
  }

  if (level === "safe" && !READ_ONLY.test(segment.trim())) {
    // Unknown command — treat conservatively but not alarmingly.
    if (/^[a-zA-Z][\w.-]*\s/.test(segment.trim()) || /^[\w.-]+$/.test(segment.trim())) {
      level = "caution";
      reasons.push("unrecognized command — effect cannot be verified");
    }
  }

  return {
    level,
    reasons,
    requiresConfirmation: level !== "safe",
    isDestructive: level === "critical",
  };
}

export function classifyCommand(input: string, shell?: ShellKind): RiskAssessment {
  // Check the full input first: patterns spanning operators (e.g. curl | sh)
  // are invisible once the input is split into segments.
  for (const { re, reason } of DESTRUCTIVE_PATTERNS) {
    if (re.test(input)) {
      return {
        level: "critical",
        reasons: [reason, ...(input.includes("|") || input.includes("&&") || input.includes(";") ? ["compound command"] : [])],
        requiresConfirmation: true,
        isDestructive: true,
      };
    }
  }

  const segments = splitCommandSegments(input);
  if (segments.length === 0) return { level: "safe", reasons: [], requiresConfirmation: false, isDestructive: false };

  const assessments = segments.map((s) => classifySegment(s, shell));
  const worst = assessments.reduce<RiskLevel>(
    (acc, a) => {
      const order: RiskLevel[] = ["safe", "caution", "destructive", "critical"];
      return order.indexOf(a.level) > order.indexOf(acc) ? a.level : acc;
    },
    "safe"
  );

  const reasons = [...new Set(assessments.flatMap((a) => a.reasons))];
  if (segments.length > 1) reasons.push(`compound command (${segments.length} segments)`);

  return {
    level: worst,
    reasons,
    requiresConfirmation: worst !== "safe",
    isDestructive: worst === "critical" || worst === "destructive",
  };
}

export function redactSecrets(text: string): string {
  return text
    .replace(/(api[_-]?key|token|secret|password|passwd|pwd)\s*[:=]\s*\S+/gi, "$1=<redacted>")
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, "Bearer <redacted>")
    .replace(/sk-[A-Za-z0-9]{16,}/g, "<redacted-api-key>")
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "<redacted-gemini-key>");
}
