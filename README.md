# FahimX Terminal

**Learn. Command. Build. Automate.**

FahimX Terminal is a developer terminal and interactive command-learning platform by Shahariar Fahim. The browser app includes a simulated terminal, Command Academy, a searchable Command Atlas, practice labs, a cross-shell translator, and an offline command assistant. An experimental Electron build can open real local shells.

**New to FahimX Terminal?** Run your first commands and find your next lesson. [User guide](docs/USER_GUIDE.md) · [Printable quick start](docs/FahimX-Terminal-Quick-Start.pdf) · [Live browser app](https://fahimx-terminal.vercel.app/)

> **Project status.** The browser app runs without an API key. The desktop build is for development and has no published installer. See the [roadmap](ROADMAP.md) and [known limitations](KNOWN_LIMITATIONS.md).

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
| Gemini API route | Optional server endpoint. Live calls remain unverified. |
| Desktop app with local shells and tool detection | Experimental Electron build. Published installers are unavailable. |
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

An optional `POST /api/ai` endpoint can use `GEMINI_API_KEY` from your Vercel environment. The Terminal page uses the offline assistant independently of that endpoint.

## Security

- No secrets in the client bundle; AI keys are server-side only.
- Review assistant suggestions before running them. Commands typed into the desktop Native terminal execute in your real shell.
- See [SECURITY.md](SECURITY.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Content (commands, courses) is data-driven — see [docs/ADDING_CONTENT.md](docs/ADDING_CONTENT.md).

## License

MIT © Shahariar Fahim
