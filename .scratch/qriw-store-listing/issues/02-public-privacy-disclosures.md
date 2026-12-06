# 02: Public privacy disclosures and support contact

**What to build:** Make the privacy policy usable as the public store policy. Add a public support contact and the Chrome Web Store Limited Use statement to both the repository policy and the in-extension privacy page, and add a check that keeps the required disclosure phrases aligned.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `PRIVACY.md` contains a support section pointing to `https://github.com/oxcodexo/qriw-translate/issues`.
- [ ] `PRIVACY.md` contains the exact statement: “The use of information received from Google APIs will adhere to the Chrome Web Store User Data Policy, including the Limited Use requirements.”
- [ ] The bundled privacy page contains the same support link and Limited Use statement.
- [ ] The policy still declares only the existing data flows: selected or typed text and language values sent to the fixed translation endpoint, preferences stored locally or in sync storage, and a memory-only translation cache.
- [ ] A file-level test fails if either privacy surface loses the required support or Limited Use text.
- [ ] The public GitHub-rendered policy URL is recorded in the store packet and returns a public page without authentication.
- [ ] `pnpm check` passes.
