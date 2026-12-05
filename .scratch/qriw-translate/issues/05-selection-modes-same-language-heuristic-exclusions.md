# 05: Selection modes, same-language heuristic, and exclusions

**What to build:** The complete automatic selection behavior, driven by a pure selection policy seam. The policy maps a selection context to ignore, show icon, auto-open, or show the too-long message. It covers the three selection modes (icon, immediate popup, off), the local same-language heuristic and its override toggle, excluded sites, the 5,000-character limit, empty/whitespace/collapsed selections, events originating inside Qriw UI, inputs/textareas/PDFs/restricted pages, and contenteditable support. The heuristic is local and makes no network request: toggle on shows; missing or unrecognized page language shows; a same-base-code page compares the selection's dominant script with the target language's scripts and hides only when they match; otherwise it shows. The options page gains the selection-mode control, the same-language toggle, and the excluded-sites list. Keyboard selections wait for the settle delay, auto mode uses its own debounce, a new selection replaces the bubble and cancels the previous request, and excluded sites suppress automatic behavior while leaving manual translation paths unaffected.

**Blocked by:** 02 — Translation in the bubble; 03 — Primary language, language catalog, and options shell

**Status:** done

- [x] The selection policy is a pure, table-driven tested function covering ignore, show icon, auto-open, and too-long outcomes.
- [x] Icon mode shows the icon, immediate-popup mode opens the bubble after its debounce, and off mode does nothing automatically; manual surfaces remain available in every mode.
- [x] The same-language toggle overrides the heuristic; a different-script selection still shows on a same-language page; missing or unrecognized page language shows; no network request is made to decide.
- [x] Excluded sites suppress the automatic icon and auto-open behavior, and the options page can add and remove excluded sites.
- [x] Selections over 5,000 characters show the specified limit message at the selection and are not sent; empty, whitespace-only, and collapsed selections are ignored.
- [x] Events whose path includes the Qriw UI are ignored; inputs, textareas, PDFs, and restricted pages are ignored quietly; contenteditable selections work.
- [x] Mouse selections settle after about 120 ms; keyboard selections wait for the keyboard settle delay and do not flash while keys are held; auto mode uses its own debounce.
- [x] A new selection replaces the open bubble and cancels the previous translation request.
- [x] Selection-mode, same-language, and excluded-site settings persist and change behavior consistently across sites.

## Comments

### 2026-12-05 — Implementation and review

Delivered in `2e2297d` (`Add selection modes, language heuristic, and exclusions`) with review fixes in `93da4c3` (`Address selection review findings`).

- `pnpm check` passes: strict TypeScript, 147 tests across 12 files, ESLint, and Prettier.
- `pnpm build` passes for Chrome MV3 and Firefox MV2.
- A headless Chromium harness against the unpacked Chrome build passed 26/26 checks: the options defaults and add/remove/normalize/persist behavior for excluded sites; same-language hiding and toggle override; different-script selections; missing and unrecognized page language; off mode; the exact over-limit message with no icon or bubble; contenteditable; ignored input selections; keyboard settle without flashing; immediate-mode auto-open and replacement of an open bubble; exclusion suppression and removal; and scroll dismissal.
- The manual two-axis review was completed after both parallel reviewers hit the usage limit. Review fixes extracted the duplicated selection-anchored placement math in the content UI and centralized the shared 5,000-character cap and limit message between the selection policy and translation layer. Behaviour is unchanged; `pnpm check`, both builds, and the 26-check harness pass after the fixes.
- Source selection and the same-language heuristic remain local and make no network request. A real Firefox/Zen manual pass remains part of ticket 11's release verification.
