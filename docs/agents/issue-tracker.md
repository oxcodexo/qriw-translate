# Issue tracker: Local Markdown

Issues and specs for this repo live as markdown files in `.scratch/`.

The v1 spec lives at `.scratch/qriw-translate/spec.md`. Tickets for it live under `.scratch/qriw-translate/issues/`.

## Conventions

- One feature per directory: `.scratch/<feature-slug>/`
- The spec is `.scratch/<feature-slug>/spec.md` (or an existing spec referenced by path)
- Implementation issues are one file per ticket at `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01`, never a single combined tickets file
- Triage state is recorded as a `Status:` line near the top of each issue file (see `triage-labels.md` for the role strings)
- Comments and conversation history append to the bottom of the file under a `## Comments` heading

## Implementation lifecycle

Implementation tickets use these `Status:` values:

- `ready-for-agent` — fully specified, unblocked, and available for an agent to pick up
- `done` — implemented, reviewed, and verified

`done` is a completion state, not a triage role; `/triage` assigns only the five triage roles in `triage-labels.md`.

A ticket is available only when its `Status:` is `ready-for-agent` and every ticket listed in `Blocked by:` is `done`.

## Closing work

Close a ticket only after its implementation and code review are complete:

1. Tick every acceptance criterion. If one cannot be met, leave it unticked and raise it instead of closing.
2. Run `pnpm check` and the relevant build(s).
3. Set `**Status:** done`.
4. Append a comment under `## Comments` recording the verification and the commit(s) that delivered it.

## When a skill says "publish to the issue tracker"

Create a new file under `.scratch/<feature-slug>/` (creating the directory if needed).

## When a skill says "fetch the relevant ticket"

Read the file at the referenced path. The user will normally pass the path or the issue number directly.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a file with one **child** file per ticket.

- **Map**: `.scratch/<effort>/map.md` (the Notes / Decisions-so-far / Fog body).
- **Child ticket**: `.scratch/<effort>/issues/NN-<slug>.md`, numbered from `01`, with the question in the body. A `Type:` line records the ticket type (`research`/`prototype`/`grilling`/`task`); a `Status:` line records `claimed`/`resolved`.
- **Blocking**: a `Blocked by: NN, NN` line near the top. A ticket is unblocked when every file it lists is `resolved`.
- **Frontier**: scan `.scratch/<effort>/issues/` for files that are open, unblocked, and unclaimed; first by number wins.
- **Claim**: set `Status: claimed` and save before any work.
- **Resolve**: append the answer under an `## Answer` heading, set `Status: resolved`, then append a context pointer (gist + link) to the map's Decisions-so-far in `map.md`.
