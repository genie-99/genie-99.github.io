---
name: write-project
description: Write or update a project page in English from the project's own records (code, commits, docs, my notes). Covers what I built, what I wanted to learn, the bottlenecks and how I fixed them, what I learned, and how far it got. Never invents facts. The standing exception to the "my prose" rule.
disable-model-invocation: true
argument-hint: "<project folder or GitHub URL> [notes]"
allowed-tools: Read, Edit, Write, Glob, Grep, Bash(git -C:*), Bash(gh repo view:*), Bash(gh api:*), Bash(ls:*), Bash(npm run new:*), Bash(npm run check:*), Bash(npm run build:*), Bash(mkdir:*), Bash(cp:*), Bash(date:*)
---

Write a project page for this site, in English, from what the project itself records.
My projects are experiments plus study, one a day or a week. I don't write these pages: you do, and I read them
to learn English. Blog posts and TILs stay mine (CLAUDE.md, "Your role").

The rule that matters most: **every claim must come from the evidence.** Never invent a number, a user, a result,
a speedup, or a lesson. If the evidence doesn't show it, leave it out or list it under "please check" in your reply.

1. **Find the project**: `$ARGUMENTS` is a folder (absolute, or under `~/Desktop/WorkSpace/Projects/`) or a GitHub URL,
   optionally followed by my notes. If it's empty, list the folders in `~/Desktop/WorkSpace/Projects/` (not this site)
   with their last commit date, and ask me which one. Then stop.
   - `<slug>`: the folder or repo name in kebab-case.
   - Mode: **update** if `src/content/projects/<slug>.md` exists, otherwise **new**.
     A `drafts/projects/<slug>.md` that already exists holds my notes: read it as evidence.

2. **Read the evidence**, read-only. Never run the project's code, never install anything, never open `.env*`
   or credential files, and never copy a secret, a key, or a private URL into the page.
   - Purpose and decisions: `README*`, `AGENTS.md`, `CLAUDE.md`, `DESIGN.md`, `docs/`, plans, checklists, my notes.
   - Stack: `package.json`, `build.gradle`, `pyproject.toml`, `requirements.txt`, and so on.
   - History: `git -C <dir> log --reverse --date=short --format='%h %ad %s'`. In update mode, only the commits after
     the one named in the page's "Progress" section. Commit messages may be in Korean: translate them.
     Translate Korean in quoted code, prompts, or messages too, and never tell the reader it was translated.
   - Bottleneck signals: reverts, several fixes to the same area, `fix`/`perf`/`refactor` commits, failing then
     passing tests, TODO/FIXME, notes about errors. Open the key commits with `git -C <dir> show --stat <hash>`
     and read the diff where it explains the fix.
   - Repo link: `git -C <dir> remote get-url origin`. Use it only if it's on GitHub and public
     (`gh repo view <owner/repo> --json visibility`). For a private or missing remote, leave `repo` out.

3. **Decide what the page says**, without asking me, unless the evidence can't tell what the project is.
   - What I built: what it does now, in one short paragraph and a few key features.
   - What I wanted to learn: the study or experiment goal, from the README, notes, early commits, or the new tools in
     the stack. If it's only implied, say it plainly and put it under "please check".
   - Bottlenecks and fixes: one to three, each with evidence. For each: what was slow, broken, or hard, and why it
     mattered → what I changed (a snippet under 15 lines, a command, or an error message if it helps) → the result
     (a number only if the evidence has one). Link the commit if the repo is public.
   - What I learned: two to four concrete lessons that follow from the bottlenecks and decisions.
   - Progress: done, in progress, or paused; what works now; what's next (from TODOs, checklists, open issues).

4. **Write it** for two readers: a recruiter who skims, and me reading it to learn English.
   - Follow `WRITING.md`: the point first, sentences under 25 words, active voice, "I", evidence over adjectives,
     acronyms spelled out once. Clear professional English, B2 to C1: common words, no idioms, no hype words
     (leverage, seamless, robust, cutting-edge). 400 to 800 words.
   - Frontmatter: `title` (the project's name), `description` (one sentence: what it is and where it stands),
     `stack` (the two main tools, 2 at most: they are the page's tags), `repo` (public only),
     `demo` (if there is one), `featured: false`.
     Keep `heroImage` and `heroAlt` (a screenshot in `drafts/images/`) and `featured` if my draft or the page
     already has them.
   - Body, in this order:
     ```
     <A short opening paragraph: what it is, why I built it, where it stands.>
     ## What I built
     ## What I wanted to learn
     ## Bottlenecks and fixes
     ### <one short label per bottleneck>
     ## What I learned
     ## Progress
     <Status, what's next, and last: "Last updated: <Mon D, YYYY> (commit <short hash>)." It marks where the next update starts.>
     ```

5. **Save it**:
   - New: if there is no draft, `npm run new -- project "<title>"`. If a draft exists, back it up first
     (`date +%Y%m%d-%H%M%S`, then copy to `drafts/.review-backup/projects-<slug>-<time>.md`). Write the page
     to `drafts/projects/<slug>.md`.
   - Update: edit `src/content/projects/<slug>.md` in place. Keep what is still true, add new bottlenecks and lessons,
     rewrite "Progress", and set `updatedDate: <today>` in the frontmatter. If nothing changed since the last
     recorded commit, say so and stop.
   - Run `npm run check && npm run build`. If either fails, fix the page, not the site.

6. **Reply in Korean**, in a few lines:
   - the file path and the mode (new or update)
   - one line per section, in Korean, so I know what the page says
   - "please check" (확인해줘): up to three things you inferred instead of finding them stated
   - five useful English expressions from the page, each with a short Korean meaning, for my English study
   - next: read it, then `/publish drafts/projects/<slug>.md` (new) or `/publish src/content/projects/<slug>.md` (update)
