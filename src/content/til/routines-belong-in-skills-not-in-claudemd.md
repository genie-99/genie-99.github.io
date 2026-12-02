---
title: "Routines belong in skills, not in CLAUDE.md"
pubDate: 2026-12-02
tags: [claude-code, ai, this-site]
---

Claude Code loads `CLAUDE.md` into every session, so every line in it costs tokens every time. In `/context`, mine takes about 2,000 tokens. That is why I moved my repeated routines into skills, which Claude Code loads in full only when they run. For example, `/publish` moves a draft, checks and builds the site, commits the post, and pushes it to deploy. Its frontmatter includes `disable-model-invocation: true`, so it runs only when I type the command:

```yaml
name: publish
disable-model-invocation: true
```

`CLAUDE.md` keeps only a short pointer to it.

## Questions I still have

- When should a routine be a plain script, and when should it be a skill?
- Which parts of my `CLAUDE.md` could move into skills next?
