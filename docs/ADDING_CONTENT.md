# Adding Content

FahimX Terminal is data-driven. You can add commands, courses, and translations without touching app code.

## Commands (Command Atlas)

Add `CommandEntry` objects to `packages/command-atlas/src/data/{bash,powershell,cmd}.ts` (or create a new data file and register it in `src/index.ts`).

Required fields: `id` (unique), `name`, `purpose`, `syntax`, `category`, `shells`, `platforms`, `difficulty`, `examples` (≥1), `risk`, `lastReviewed` (ISO date — only put a date you actually verified).

```ts
{
  id: "bash-htop",
  name: "htop",
  purpose: "Interactive process viewer.",
  syntax: "htop",
  category: "process",
  shells: ["bash", "zsh", "fish", "wsl"],
  platforms: ["linux", "macos"],
  difficulty: "intermediate",
  examples: [{ command: "htop", description: "Launch the interactive viewer (q to quit)." }],
  risk: "safe",
  equivalents: [{ shell: "powershell", command: "Get-Process | Sort-Object CPU -Descending" }],
  lastReviewed: "2026-12-09",
}
```

Then run `npm run validate:content` — it checks required fields, categories, risk levels, `related` references, and duplicate ids.

## Courses (Command Academy)

Add `Course` objects in `packages/command-academy/src/courses.ts` (or a new file exported from `src/index.ts`).

- `sections` are markdown-ish text + optional `code` blocks.
- `exercises` have three kinds:
  - `quiz` — `options` + `correctIndex`
  - `command-writing` — `acceptCommands` (array of acceptable sequences) or `expectedCommand`
  - `sandbox` — `acceptCommands`, `targetState` (cwd + virtual FS), or `initialState`+`labId`
- Exercises run against the sandbox interpreter (`sandbox.ts`). If you need new simulated commands, extend `runSingle` there — keep it safe and deterministic.

## Translations

Add rows to `TASKS` in `apps/web/src/pages/Translator.tsx`. Every task needs `powershell`, `cmd`, and `bash` strings plus an optional `note` explaining behavioral differences.

## Rules

- Verify every command against official docs before adding. Set `source` to the official URL where possible.
- Never mark `lastReviewed` with a future or unverified date.
- Keep `risk` honest — when in doubt, `caution`.
