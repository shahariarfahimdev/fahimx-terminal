# AGENTS.md — Instructions for future agent sessions

Read this file **and** `DEVELOPMENT_PROGRESS.md` before doing any work. Do not restart the project.

## Project

FahimX Terminal — learn. command. build. automate. TypeScript monorepo (npm workspaces), React 19 + Vite + Tailwind v4 web app, Electron desktop planned.

## Commands

```bash
npm install
npm run dev:web        # dev server :5173
npm run build:web      # → apps/web/dist
npm run typecheck      # strict TS, all workspaces
npm run test           # vitest
npm run validate:content
npm run verify         # the release gate — must pass before claiming done
```

## Architecture rules (non-negotiable)

- **Web terminal is simulated.** Never import `node-pty` or Node APIs into `apps/web/src`. Browser code uses `@fahimx/command-academy` sandbox + `@fahimx/virtual-filesystem` only.
- **Desktop/native code lives in `apps/desktop`** (Electron main/preload). Renderer↔main only via validated IPC.
- **AI output is untrusted.** Always pass AI-suggested commands through `@fahimx/safety-engine` `classifyCommand`. Never trust model-supplied `riskLevel`.
- **No secrets in client code.** `GEMINI_API_KEY` only in server env (`apps/web/api/*`) or Electron main env.
- **Content is data**: commands in `packages/command-atlas/src/data/`, courses in `packages/command-academy/src/courses.ts`. Keep entries accurate — `lastReviewed` dates must be honest.
- **Honesty**: never claim unverified features work. Update `KNOWN_LIMITATIONS.md` and `TEST_REPORT.md` with real results only.

## Conventions

- Strict TypeScript (`tsconfig.base.json`), ES modules, `.js` import specifiers in package source.
- Zustand + `persist` for client state (localStorage). No backend DB in v0.1.
- Tailwind v4 CSS-first theme; theme colors applied via CSS vars in `apps/web/src/themes.ts`.
- Compact code, minimal comments, no emojis in UI unless asked.

## Before finishing any task

Run `npm run verify`. Fix all failures. Update `DEVELOPMENT_PROGRESS.md`, `CHANGELOG.md` (if user-facing), and `TEST_REPORT.md` with actual results.
