# Qriw Translate

Firefox/Zen extension that translates selected text in an in-page bubble. The v1 product specification is [`.scratch/qriw-translate/spec.md`](./.scratch/qriw-translate/spec.md); read it before making product or scope decisions.

## Working agreements

- Build against the spec. If the spec is ambiguous or wrong, stop and raise it instead of inventing scope.
- Use the installed engineering skills for non-trivial work: `to-tickets` to slice the spec, `implement`/`implement-spec` to build, `tdd` for behaviour, `code-review` before merging.
- Close each ticket when its implementation and review are complete: tick the acceptance criteria, set `Status: done`, and append a verification comment. See `docs/agents/issue-tracker.md`.
- Keep the domain vocabulary in `GLOSSARY.md` once it exists, and respect ADRs in `docs/adr/`.

## Commands

- `pnpm install` — install dependencies and generate WXT types.
- `pnpm typecheck` — strict TypeScript check.
- `pnpm test` — run the Vitest suite once.
- `pnpm lint` — run ESLint.
- `pnpm format:check` — check Prettier formatting.
- `pnpm check` — typecheck, test, lint, and check formatting.
- `pnpm audit:permissions` — audit built manifests for the expected permission set.
- `pnpm build:firefox` — build Firefox MV2 into `.output/firefox-mv2`.
- `pnpm package:firefox` — build Firefox MV2 and create `.output/qriw-firefox.xpi`.
- `pnpm build:chrome` — build Chrome MV3 into `.output/chrome-mv3`.
- `pnpm build` — build both targets.

## Agent skills

### Issue tracker

Local Markdown tickets under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout: root `GLOSSARY.md` plus `docs/adr/`. See `docs/agents/domain.md`.
