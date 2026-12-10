import type { CommandEntry } from "@fahimx/shared-types";
import { bashCommands } from "./data/bash.js";
import { powershellCommands } from "./data/powershell.js";
import { cmdCommands } from "./data/cmd.js";

export * from "./data/bash.js";
export * from "./data/powershell.js";
export * from "./data/cmd.js";

export const COMMANDS: CommandEntry[] = [...bashCommands, ...powershellCommands, ...cmdCommands];

const byId = new Map<string, CommandEntry>();
for (const c of COMMANDS) {
  byId.set(c.id, c);
  // First registration wins for shared names/aliases so bash `ls` isn't
  // shadowed by the PowerShell `ls` alias (and vice versa for lookup).
  for (const key of [c.name.toLowerCase(), ...(c.aliases ?? []).map((a) => a.toLowerCase())]) {
    if (!byId.has(key)) byId.set(key, c);
  }
}

export function getCommand(idOrName: string): CommandEntry | undefined {
  return byId.get(idOrName) ?? byId.get(idOrName.toLowerCase());
}

export function allCommands(): CommandEntry[] {
  return COMMANDS;
}

export interface SearchFilters {
  shell?: string;
  platform?: string;
  category?: string;
  difficulty?: string;
}

function tokenize(q: string): string[] {
  return q.toLowerCase().split(/\s+/).filter(Boolean);
}

function score(entry: CommandEntry, tokens: string[]): number {
  const name = entry.name.toLowerCase();
  const haystack = [
    entry.name,
    ...(entry.aliases ?? []),
    entry.purpose,
    entry.syntax,
    entry.category,
    ...entry.examples.map((e) => e.command + " " + e.description),
    ...(entry.flags ?? []).map((f) => f.flag + " " + f.description),
  ]
    .join(" ")
    .toLowerCase();

  let total = 0;
  for (const t of tokens) {
    if (name === t || name.startsWith(t)) total += 10;
    else if (name.includes(t)) total += 6;
    else if (haystack.includes(t)) total += 3;
    // subsequence or near-typo fuzzy match
    else if (isSubsequence(t, name) || withinEditDistance(t, name, 1) || haystackWordsNear(haystack, t)) total += 2;
    else return -1;
  }
  return total;
}

function isSubsequence(needle: string, hay: string): boolean {
  let i = 0;
  for (const ch of hay) {
    if (ch === needle[i]) i++;
    if (i === needle.length) return true;
  }
  return false;
}

// Optimal-string-alignment Damerau-Levenshtein distance, capped.
function editDistance(a: string, b: string, cap: number): number {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  const m = a.length, n = b.length;
  const d: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[m][n];
}

function withinEditDistance(a: string, b: string, cap: number): boolean {
  return editDistance(a, b, cap) <= cap;
}

function haystackWordsNear(haystack: string, token: string): boolean {
  if (token.length < 3) return false;
  for (const word of haystack.split(/[^a-z0-9_.-]+/)) {
    if (Math.abs(word.length - token.length) <= 1 && withinEditDistance(token, word, 1)) return true;
  }
  return false;
}

export function searchCommands(query: string, filters: SearchFilters = {}): CommandEntry[] {
  let results = COMMANDS;

  if (filters.shell && filters.shell !== "any") {
    results = results.filter((c) => c.shells.includes(filters.shell as CommandEntry["shells"][number]));
  }
  if (filters.platform && filters.platform !== "any") {
    results = results.filter((c) => c.platforms.includes(filters.platform as CommandEntry["platforms"][number]));
  }
  if (filters.category && filters.category !== "any") {
    results = results.filter((c) => c.category === filters.category);
  }
  if (filters.difficulty && filters.difficulty !== "any") {
    results = results.filter((c) => c.difficulty === filters.difficulty);
  }

  const q = query.trim();
  if (!q) return results;

  const tokens = tokenize(q);
  return results
    .map((entry) => ({ entry, s: score(entry, tokens) }))
    .filter((r) => r.s >= 0)
    .sort((a, b) => b.s - a.s || a.entry.name.localeCompare(b.entry.name))
    .map((r) => r.entry);
}

export function relatedCommands(entry: CommandEntry, limit = 6): CommandEntry[] {
  const out: CommandEntry[] = [];
  const seen = new Set<string>([entry.id]);
  for (const rel of entry.related ?? []) {
    const found = COMMANDS.find((c) => c.id === rel || c.name === rel);
    if (found && !seen.has(found.id)) {
      out.push(found);
      seen.add(found.id);
    }
  }
  if (out.length < limit) {
    for (const c of COMMANDS) {
      if (out.length >= limit) break;
      if (!seen.has(c.id) && c.category === entry.category) {
        out.push(c);
        seen.add(c.id);
      }
    }
  }
  return out.slice(0, limit);
}

export const COMMAND_CATEGORIES = [
  "filesystem", "navigation", "text", "process", "network", "git",
  "package-manager", "development", "database", "system", "security", "cloud", "automation",
] as const;
