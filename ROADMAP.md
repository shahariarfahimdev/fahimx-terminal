# Roadmap — FahimX Terminal

## Phase 1 — Working foundation (v0.1) ✅ current
- [x] Monorepo, web app, sandbox terminal, Academy, Atlas, Labs, Translator, themes, profiles
- [x] Offline AI assistant + Gemini server route
- [x] Unit tests for core packages

## Phase 2 — Native terminal (v0.2) — in progress
- [x] Electron main process with `node-pty`
- [x] Real shell detection (PowerShell, pwsh, cmd, Git Bash, WSL; POSIX shells coded)
- [x] Secure IPC layer (contextIsolation, zod-validated channels, no generic exec)
- [x] System discovery (38 tools, versions, timeouts) + `/system` page
- [ ] Terminal tabs, split panes, shell integration (cwd/exit-code hooks)
- [ ] Command history persistence, working-directory/git-branch detection
- [ ] Packaged Windows installer (electron-builder + node-pty rebuild)

## Phase 3 — AI intelligence (v0.3)
- [ ] `#` prefix inline command generation in terminal
- [ ] Fix-with-AI on failed commands (with context preview + redaction + consent)
- [ ] AI side panel: multi-turn chat, Monaco editor, file attachment
- [ ] Sequential step execution with approval binding and audit log
- [ ] Hosted Gemini via `/api/ai` wired into the UI

## Phase 4 — Educational platform (v0.4)
- [ ] Command Academy expansion: 10+ tracks (Java, Python, Node, Go, Rust, Docker, SQL, cloud CLIs…)
- [ ] Command Atlas growth toward 500+ verified entries
- [ ] Daily challenges, spaced repetition, command-of-the-day
- [ ] Progress export/import polish, review sessions

## Phase 5 — Developer productivity (v0.5)
- [ ] Git Control Center (status/diff/branch/commit/push with confirmations)
- [ ] Project workspaces (save/restore layouts, detect project type)
- [ ] Snippets manager with tags/collections
- [ ] Automation Studio (workflow builder, approval gates, dry-run)
- [ ] Data Studio foundations

## Phase 6 — Advanced platform (v0.9)
- [ ] OpenAI / Anthropic / Ollama providers
- [ ] AI agent mode (read-only inspection → approved plans)
- [ ] Extension SDK (data-only packs: themes, commands, courses)
- [ ] macOS/Linux packaging; Windows installer via electron-builder
- [ ] Storage migrations + update checker

## Phase 7 — Stable release (v1.0)
- [ ] Security review, E2E (Playwright), portability matrix
- [ ] Signed installers, release automation, docs portal
