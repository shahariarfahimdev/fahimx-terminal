# FahimX Terminal

**Learn. Command. Build. Automate.**

FahimX Terminal is an AI-native developer terminal and interactive command-learning platform by Shahariar Fahim. It combines a safe simulated terminal, a structured Command Academy, a searchable Command Atlas encyclopedia, interactive developer labs, a cross-shell command translator, and an offline-first AI command assistant — with a desktop edition (real shells via Electron + node-pty) on the roadmap.

> **Status: v0.1.0 — web foundation.** The browser app is fully functional with zero configuration. Desktop (native terminal) and hosted AI are in development. See [ROADMAP.md](ROADMAP.md) and [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md).

## Quick start (web)

```bash
npm install
npm run dev:web
# open http://localhost:5173
```

Requirements: Node.js 20+.

## Features (v0.1)

| Feature | Status |
|---|---|
| Sandbox terminal (xterm.js + virtual FS) | Implemented & tested |
| Command Academy (3 courses, lessons, quizzes, exercises) | Implemented |
| Command Atlas (80 verified entries, fuzzy search, filters) | Implemented |
| Developer Labs (state-validated challenges) | Implemented |
| Command Translator (PowerShell/CMD/Bash) | Implemented |
| Learning profile, XP, streaks, badges, snippets | Implemented (local) |
| Theme engine (8 themes + accent picker) | Implemented |
| Onboarding wizard | Implemented |
| Offline AI command assistant (rule + atlas matching) | Implemented |
| Gemini integration (server-side API route) | Implemented, needs `GEMINI_API_KEY` |
| Desktop app: real shells via Electron + node-pty, shell/tool detection | Implemented (dev-verified; packaging pending) |
| Multi-provider AI (OpenAI/Anthropic/Ollama) | Planned |

## Repository layout

```
apps/web        Vite + React 19 + Tailwind v4 browser app (+ /api/ai Vercel function)
apps/desktop    Electron shell (scaffolded, Phase 2)
packages/       Shared TypeScript packages (see ARCHITECTURE.md)
content/        Course/command content sources
scripts/        Tooling (content validation)
tests/          Cross-package tests
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev:web` | Start the web dev server |
| `npm run build:web` | Production web build → `apps/web/dist` |
| `npm run typecheck` | TypeScript check across workspaces |
| `npm run test` | Vitest unit tests |
| `npm run validate:content` | Validate course/command content |
| `npm run verify` | typecheck + lint + test + build + content validation |

## Deploy to Vercel

```bash
npm i -g vercel
vercel        # preview
vercel --prod # production
```

Set `GEMINI_API_KEY` in project env vars to enable the hosted assistant (optional — the app works without it).

## Security

- No secrets in the client bundle; AI keys are server-side only.
- Commands are risk-classified locally before any execution; AI output is never auto-executed.
- See [SECURITY.md](SECURITY.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Content (commands, courses) is data-driven — see [docs/ADDING_CONTENT.md](docs/ADDING_CONTENT.md).

## License

MIT © Shahariar Fahim
