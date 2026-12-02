---
title: "CLAUDE.md can cover what I don't know yet"
pubDate: 2026-12-02
tags: [claude-code, astro, this-site]
---

I built this site with Astro, a web framework, before I really knew Astro. My `CLAUDE.md` filled part of that gap by telling Claude Code what I could not check myself. Claude's training data can be older than the current Astro release, and Astro APIs change between major versions. So the "Gotchas" section asks Claude to read the current docs through Context7, a tool that fetches up-to-date library documentation:

> Astro APIs change between major versions (this repo is on Astro 7). Check current docs (Context7 `/withastro/docs`) before using one.

Because of this rule, Claude looked up the docs before adding image support to my posts, instead of guessing from memory.

## Questions I still have

- How much Astro do I need to know to review Claude's changes with confidence?
- Context7 had no docs indexed for Astro 7, so it returned the latest docs instead. How would I notice if they did not match my version?
