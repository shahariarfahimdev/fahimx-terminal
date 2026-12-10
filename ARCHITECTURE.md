# Architecture — FahimX Terminal

## Overview

FahimX Terminal is a TypeScript monorepo (npm workspaces) with a shared package layer and two app targets:

- **Web edition** (`apps/web`): Vite + React 19 SPA, deployable to Vercel. Uses a *simulated* terminal — it never touches the visitor's OS.
- **Desktop edition** (`apps/desktop`, Phase 2): Electron main + preload + renderer. Will host real shells via `node-pty` behind a validated IPC boundary.

```
packages/
  shared-types        Zod-free shared TS types (commands, courses, themes, profiles)
  safety-engine       Command risk classifier + secret redaction (pure, testable)
  virtual-filesystem  In-memory FS for the sandbox terminal and labs
  command-academy     Course content + sandbox interpreter + exercise validators
  command-atlas       Command encyclopedia data + fuzzy search
  ai-engine           Provider interfaces, offline assistant, Gemini adapter
apps/web              React app consuming the packages
apps/desktop          Electron app (scaffold — not yet functional)
```

## Boundary rules

- **Renderer never gets raw process execution.** The web sandbox interprets a safe command subset against `virtual-filesystem`. The future desktop renderer will call a narrow, schema-validated IPC API (`terminal:create`, `terminal:write`, `terminal:kill`, `system:discover`) implemented in the Electron main process.
- **AI is untrusted input.** Every AI-suggested command is re-classified by `safety-engine` before display/run. `riskLevel` from a model is ignored in favor of local classification.
- **No secrets client-side.** `GEMINI_API_KEY` lives only in the Vercel function env / Electron main env.
- **Content is data.** Commands and courses are plain TS/JSON data validated by `scripts/validate-content.ts` — contributors add content without touching app code.

## Data flow (web)

```
User types in xterm.js → sandbox interpreter (command-academy)
  → virtual-filesystem state → rendered output
Academy exercise → runSandboxCommand history/state → checkExercise → progress (zustand persist → localStorage)
AI request → offlineProvider (atlas rules) or /api/ai → Gemini → zod-validated card → safety-engine re-check → UI
```

## Key decisions

| Decision | Rationale |
|---|---|
| npm workspaces, not Turborepo | Simpler; single lockfile; sufficient at this scale |
| Tailwind v4 via `@tailwindcss/vite` | CSS-first config, fast Vite plugin |
| xterm.js for sandbox | Authentic terminal feel without native deps in browser |
| Custom sandbox interpreter instead of a shell | Security + determinism; teaches a safe subset |
| Zustand + persist | Lightweight local-first state; no backend required |
| Vercel serverless `/api/ai` | Keeps Gemini key server-side; optional feature |
| State-based exercise validation | Accepts equivalent solutions, per spec §22 |

## Desktop plan (Phase 2)

Electron main owns `node-pty` sessions; renderer talks over `contextBridge` IPC with zod-validated payloads. Shell detection enumerates PowerShell/pwsh/cmd/bash/zsh/fish/WSL at runtime — no hardcoded paths.
