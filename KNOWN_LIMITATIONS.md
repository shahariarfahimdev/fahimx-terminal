# Known Limitations — v0.1.0

Honest list of what does NOT work yet. Nothing below is hidden; see ROADMAP.md for plans.

## Web edition

- **Terminal is simulated.** It interprets a safe subset of commands against a virtual filesystem. It cannot run real programs, access your files, or use your real shell. This is intentional for browser security.
- **Sandbox command subset is limited.** Supported: `pwd, ls/dir, cd, mkdir, echo (with > and >>), cat/type, touch, rm, mv, cp, clear, help, git (init/add/commit/status/log/clone/push/pull/checkout/branch simulated), node/npm/python --version, whoami, hostname, uname, date, history`. Anything else returns "command not found".
- **Git in the sandbox is simulated** — no real repository is created.
- **AI assistant (offline)** uses rule matching + atlas search. It handles common intents but is not a general-purpose LLM. For open-ended prompts it falls back to the closest atlas entry or "no match".
- **Gemini** is available through the optional server route `POST /api/ai`, which requires a server-side `GEMINI_API_KEY` and returns 503 without it. The Terminal page always uses the offline assistant, including when Gemini is selected in Settings. Live Gemini calls remain unverified.
- **Multi-provider AI** (OpenAI/Anthropic/Ollama) — interfaces defined, adapters not implemented.
- **Cloud Center** shows reference cards only; the browser cannot detect installed CLIs.
- **No real Git operations, workspaces, snippets sync, automation workflows, or agent mode yet** (Phase 5+).
- **Content volume**: 80 atlas entries and 3 courses — targets (500+/10+ tracks) are roadmap items, not current state.
- **Accessibility**: basic focus styles and labels exist; no formal audit performed. Do not claim WCAG compliance.
- **Performance**: not benchmarked; expected fine for the content sizes above.

## Desktop edition (v0.2-dev, unverified packaging)

- **Dev mode works**: `npm run dev:web` + `env -u ELECTRON_RUN_AS_NODE npx electron apps/desktop` launches a window with a real node-pty terminal (cmd/PowerShell/Git Bash detected on the dev machine).
- **Single terminal pane only** — no tabs, splits, or session restore yet.
- **Interactive in-app verification pending** — the window launches without errors and PTY spawn/discovery were verified at the Node level, but the full click-through inside Electron has not been manually tested.
- **No packaged installer yet.** `electron-builder` + node-pty ABI rebuild (`@electron/rebuild`) is configured but unverified — Windows packaging needs a clean runner with VS Build Tools.
- **AI execution approvals in the native terminal are not wired yet** — commands typed in the native shell run directly (it's your real shell). The approval-gated AI→terminal flow is Phase 3.
- Shell detection covers cmd, PowerShell 5.1, pwsh, Git Bash, WSL on Windows; zsh/bash/fish/pwsh on POSIX — macOS/Linux detection is code-complete but untested on those OSes.

## Platform support

- Only the **web app** is usable today, in any modern browser. Desktop installers for Windows/macOS/Linux are planned but unverified.
