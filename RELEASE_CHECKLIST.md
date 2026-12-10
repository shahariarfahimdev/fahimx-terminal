# Release Checklist — FahimX Terminal

## v0.1.0 (web preview)

- [x] Source complete and builds (`npm run build:web`)
- [x] Unit tests pass (`npm run test`)
- [x] Typecheck clean (`npm run typecheck`)
- [x] Content validation passes (`npm run validate:content`)
- [x] README, ARCHITECTURE, SECURITY, ROADMAP, CHANGELOG, KNOWN_LIMITATIONS accurate
- [x] `.env.example` documents GEMINI_API_KEY; no secrets committed
- [x] vercel.json SPA rewrites + security headers
- [x] CI workflow present (.github/workflows/ci.yml)
- [ ] Vercel preview deployment verified
- [ ] Gemini live call verified (requires key)
- [ ] Playwright E2E (deferred to v0.4)

## Before any "stable" release (v1.0 gate)

- [ ] Desktop installer tested on Windows/macOS/Linux runners
- [ ] node-pty rebuilt for Electron runtime per platform/arch
- [ ] Security review of IPC surface + approval binding
- [ ] E2E suite green
- [ ] Signed artifacts + SHA-256 checksums
- [ ] Supported-platform claims verified against packaged builds only
