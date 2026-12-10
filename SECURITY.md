# Security Policy — FahimX Terminal

## Reporting a vulnerability

Please report security issues privately via GitHub Security Advisories on the repository, or by contacting the maintainer directly. Do not open public issues for vulnerabilities.

## Current security posture (v0.1 web)

- **No remote code execution**: the web app's terminal is a simulator interpreting a fixed safe command subset. It cannot access the filesystem, network, or OS.
- **AI output is untrusted**: all AI-generated commands are re-classified by `safety-engine` (pipelines, redirects, `rm -rf`, privilege escalation, download-and-execute, destructive git/cloud/db operations are detected). Model-supplied risk levels are never trusted.
- **Secrets**: `GEMINI_API_KEY` is server-side only (Vercel env). The `/api/ai` endpoint validates input with zod, caps body size, rate-limits per IP, and never logs prompts. `redactSecrets()` strips keys/tokens from any text sent to AI context.
- **No telemetry by default**: usage telemetry is opt-in only.
- **Local storage**: profiles/progress persist in `localStorage`/IndexedDB. Exports exclude credentials by design.
- **HTTP hardening**: `vercel.json` sets `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`.

## Rules for contributors

- Never commit secrets, API keys, or `.env` files (see `.gitignore` + `.env.example`).
- Never add a generic "execute arbitrary command" API to the renderer.
- Any new privileged operation must be validated in the main process / server route with zod schemas.
- Run `npm run test:security` before releasing.

## Desktop edition (planned)

Electron `contextIsolation: true`, `nodeIntegration: false`, sandboxed renderer, CSP headers, and a minimal `contextBridge` preload API. `node-pty` stays in the main process only.
