# Qriw Translate

Firefox/Zen extension that translates selected text in an in-page bubble. The v1 product specification is [`.scratch/qriw-translate/spec.md`](./.scratch/qriw-translate/spec.md); read it before making product or scope decisions.

## Working agreements

- Build against the spec. If the spec is ambiguous or wrong, stop and raise it instead of inventing scope.
- Use the installed engineering skills for non-trivial work: `to-tickets` to slice the spec, `implement`/`implement-spec` to build, `tdd` for behaviour, `code-review` before merging.
- Keep the domain vocabulary in `GLOSSARY.md` once it exists, and respect ADRs in `docs/adr/`.

## Commands

Build, test, lint, and typecheck commands will be added here once the project scaffold exists.

## Agent skills

### Issue tracker

Local Markdown tickets under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout: root `GLOSSARY.md` plus `docs/adr/`. See `docs/agents/domain.md`.
