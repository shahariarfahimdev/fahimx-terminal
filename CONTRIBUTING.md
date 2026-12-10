# Contributing to FahimX Terminal

Thanks for contributing. This project values correctness, security, and honest documentation.

## Ground rules

- Read [AGENTS.md](AGENTS.md) for architecture and conventions.
- Never commit secrets or `.env` files.
- No fake features, mock integrations, or fabricated test results.
- Match existing code style (TypeScript strict, compact, minimal comments).
- All user-facing claims about platform support must be verified.

## Adding content (no app code changes needed)

- **Commands**: add `CommandEntry` objects in `packages/command-atlas/src/data/*.ts`. Required: id, name, purpose, syntax, category, shells, platforms, difficulty, examples, risk, lastReviewed. Run `npm run validate:content`.
- **Courses**: add `Course` objects in `packages/command-academy/src/courses.ts` or a new data file. Exercises validate state or command sequences — see existing examples.
- **Translations**: extend `TASKS` in `apps/web/src/pages/Translator.tsx`.

## Development

```bash
npm install
npm run dev:web        # web app
npm run typecheck      # strict TS
npm run test           # vitest
npm run verify         # full local gate
```

## Pull requests

1. Fork, branch, implement.
2. Run `npm run verify` — must pass.
3. Update CHANGELOG.md and DEVELOPMENT_PROGRESS.md.
4. Open a PR describing what changed and how it was verified.
