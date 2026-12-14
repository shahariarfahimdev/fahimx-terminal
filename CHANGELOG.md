# Changelog

All notable changes to FahimX Terminal are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/); versioning is SemVer.

## [Unreleased]

### Documentation

- Added a beginner-friendly [user guide](docs/USER_GUIDE.md) and [printable quick start](docs/FahimX-Terminal-Quick-Start.pdf) with a verified browser exercise, feature navigation, and local development instructions.
- Clarified browser simulation, native terminal execution, and the distinction between the offline assistant and the optional Gemini endpoint.

## [0.2.0-dev] — 2026-12-10

### Added
- **Knowledge tab** (`/knowledge`): A–Z index of all 80 commands with search + shell/category filters (PowerShell, CMD, Bash/Linux, Git, Python, Docker), learned-progress tracking, and a "Teach me a random command" button.
- **Guided lessons**: every command has a Teach button opening a step-by-step lesson (what it does → syntax → examples → flags → cross-shell equivalents → common mistakes → related commands) with Copy, "Try in sandbox" (via new `/terminal?run=` deep link), prev/next navigation, favorites, and "Mark as learned" (+10 XP, persisted).
- Electron desktop shell: contextIsolation + sandbox + no nodeIntegration, navigation allowlist, CSP headers.
- Real terminal via `node-pty`: IPC-validated create/write/resize/kill/list, data/exit events to renderer.
- Shell auto-detection: cmd, Windows PowerShell, pwsh, Git Bash, WSL distros (Windows); zsh/bash/fish/pwsh/sh (POSIX).
- System Discovery: 38-tool probe suite (git, gh, node, npm, python, java, go, rust, docker, kubectl, cloud CLIs, databases…) with versions, paths, batching + timeouts.
- `/system` page in the web app — live detection inside Electron, graceful fallback on web.
- Sandbox/Native tab switcher on the Terminal page (native mode appears only under the desktop bridge).

### Verified
- node-pty spawns `cmd.exe` successfully on the dev machine.
- Shell detection found cmd, PowerShell 5.1, Git Bash.
- Discovery found 13 installed tools with versions.
- Electron launches and loads the app (4 processes, no errors).

### Not yet verified
- Packaged installers; in-window interactive terminal use; macOS/Linux detection.

## [0.1.0] — 2026-12-09

### Added
- Monorepo scaffold (npm workspaces): `apps/web`, `apps/desktop` (stub), `packages/*`.
- Web app shell: sidebar navigation, command palette (Ctrl+Shift+P), status bar, onboarding wizard.
- Sandbox terminal: xterm.js rendering + simulated shell (`command-academy`) over a virtual filesystem (`virtual-filesystem`). Supports pwd/ls/cd/mkdir/echo/cat/touch/rm/mv/cp/clear/help/git-sim/version commands, history, Ctrl+C.
- Command Academy: 3 courses (Terminal Fundamentals, Git Essentials, PowerShell Basics) with lessons, sections, sandbox exercises, command-writing challenges, and quizzes. Progress, XP, streaks persisted locally.
- Command Atlas: ~60 verified entries across Bash/PowerShell/CMD/Git/npm/Python/Docker with fuzzy + typo-tolerant search, shell/platform/category/difficulty filters, favorites, equivalents, common errors.
- Developer Labs: 3 state-validated challenges (filesystem, git workflow, file organization).
- Command Translator: 15 tasks × 3 shells with difference notes.
- Cloud Center: CLI reference cards for Docker/K8s/AWS/Azure/GCP/psql/mysql/Terraform with billable warnings.
- Profile page: XP/streak stats, badges, snippets, JSON export/import, reset.
- Settings: 8 themes, accent picker, UI modes (beginner/developer/expert), font size, AI provider selection, telemetry opt-in.
- AI: offline assistant (rule-based + atlas matching) producing structured command cards; Gemini adapter (`@google/genai`, zod-validated) + Vercel `/api/ai` route with rate limiting.
- Safety engine: command segmentation and risk classification (safe/caution/destructive/critical) with secret redaction.
- Vitest suites for safety-engine, virtual-filesystem, command-atlas, command-academy sandbox.
- `vercel.json` with SPA rewrites and security headers; `.env.example`; GitHub Actions CI.

### Known limitations
See [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md).
