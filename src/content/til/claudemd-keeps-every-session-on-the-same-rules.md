---
title: "CLAUDE.md keeps every session on the same rules"
pubDate: 2026-12-02
tags: [claude-code, ai, this-site]
---

`CLAUDE.md` is a Markdown file in the project root that Claude Code reads at the start of every session. Whatever I write there works as a standing instruction, so I don't have to repeat my rules in each chat. In an earlier project without one, the quality of the results changed from session to session. On this site, the same rules applied every time. For example, my `CLAUDE.md` has a "Fixed" section with rules Claude must not change without asking:

> Nothing under `drafts/` is ever committed.

## Questions I still have

- Does Claude follow every rule every time, or only most of the time?
- How long can `CLAUDE.md` get before Claude starts to miss rules?
