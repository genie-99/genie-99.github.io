---
name: draft-write
description: Write the prose of one blog draft from its /blog-outline skeleton. Running it is my explicit permission to write that one post. Uses only my sentences, the outline's fragments, the project records they point to, and official docs; leaves what only I know as [TODO] lines; saves the outline first.
disable-model-invocation: true
argument-hint: "<draft path: drafts/blog/<slug>.md>"
allowed-tools: Read, Edit, Write, Grep, Glob, Bash(ls:*), Bash(mkdir:*), Bash(cp:*), Bash(date:*), Bash(git log:*), Bash(git show:*), Bash(git -C:*), mcp__claude_ai_Context7__resolve-library-id, mcp__claude_ai_Context7__query-docs
---

Turn one finished outline from `/blog-outline` into a full English post, in the draft file itself.

Running `/draft-write <draft>` is my explicit override of the "Your role" rule in CLAUDE.md, for that one draft only.
It doesn't carry over to other drafts, to TILs, or to later edits of this post.

1. **Pick the draft**: use `$ARGUMENTS`, without a leading `/`. It must be `drafts/blog/<slug>.md`.
   - If it's empty, list `ls -t drafts/blog/*.md` and ask me which one. Never pick one yourself.
   - If it's a TIL, a project, or anything under `src/content/`, stop and say which paths are accepted.
   - If it has no `<!-- guide: -->` comments, it isn't an outline: stop and tell me to run `/blog-outline` first.

2. **Read**:
   - the whole draft
   - `WRITING.md` and the "About me" section of `CLAUDE.md`, for my level (B2, aiming for clear C1)
   - the notes in `.claude/skills/blog-outline/lauren-tan.md` for the model posts named in the top guide comment,
     plus its "What fits this site" patterns
   - every source the fragments point to: files, commits (`git show`), folders, notes, and linked posts in `src/content/`

3. **Collect the facts**. Every claim in the post comes from one of these:
   - my own sentences in the draft
   - the outline's fragments
   - the records they point to (code, commits, docs, my notes)
   - official docs

   Also follow these rules:
   - Check every library, framework, or protocol fact with Context7 (or the official docs) before you write it.
     Link the doc page when the post depends on it.
   - A fragment marked "(look up)" or "(check)": look it up. Write it if you can confirm it.
     Otherwise turn it into a `[TODO: ...]` line.
   - Never invent anything only I know: why I chose something, what I saw, how I felt, why a number is what it is,
     or a lesson. Write those as `[TODO: <a specific question in English>]` on their own line.
     If the post works without one, write `[TODO (optional): ... Add it here, or delete this line.]`.
   - Team project: check `git log --format=%an` on the files before writing "I built". Write "we" or "our team"
     for others' work.
   - Quote dates, commit hashes, numbers, and names exactly as the records show them.

4. **Save the outline**. Drafts are not in git, so this backup is the only undo.
   First run `date +%Y%m%d-%H%M%S` on its own, then use that exact value:
   `mkdir -p drafts/.review-backup && cp "<draft>" "drafts/.review-backup/blog-<slug>-<time>.md"`.

5. **Write the post** in the draft file:
   - **Frontmatter**: keep `pubDate`, the one tag, and the `# heroImage` comment lines.
     - `title`: keep my working title's meaning. Fix it only to follow WRITING.md (sentence case, grammar).
     - `description`: one sentence.
   - **My sentences**: keep every sentence I already wrote, unchanged, in its section. `/review-english` fixes them later.
   - **Structure**:
     - Follow the outline: same headings, same order, and the move each guide comment names.
     - Put the point in the first paragraph.
     - End short and warm, with no summary.
     - Delete the guide comments once their section is written.
   - **Style** (WRITING.md):
     - plain words, sentences under 25 words, one idea per paragraph
     - active voice with "I"
     - spell out an acronym the first time
     - no idioms or flourish
   - **Code**: keep blocks short ("blog level").
     - Quote the real source and translate its comments into English.
     - Don't tell the reader that something was translated (no "translated from Korean").
     - Say "slightly shortened" when you cut lines.
     - Put a lead-in sentence that ends with a colon before each block, and 1-3 sentences on why after it.
   - **Diagrams**: draw them as a small `text` code block. A screenshot you can't make becomes a `[TODO: ...]` line.
   - **Links**:
     - Link only to posts that exist in `src/content/`, written as `/til/<slug>/` or `/blog/<slug>/`.
     - Link to a heading in the same post as `#<heading-slug>`.
   - **"Questions I still have"**: 1-3 real questions. Use questions from my notes and the outline, plus open points
     you found while checking the sources.

6. **Check before replying**:
   - No `<!-- guide:` comments are left.
   - Every internal link points to a file that exists.
   - Every `[TODO` line is listed in the reply.
   - `npm run publish` refuses a draft that still has a `[TODO` line, so I can't publish one by mistake.

7. **Reply in Korean**, in a few lines:
   - the draft path and the backup path
   - the title and description, and whether you changed my working title
   - every TODO, with its section: what only I can fill in
   - **(guess)** items: explanations you reasoned out from the code that the records don't state directly,
     so I can confirm them
   - the sources you checked: files, commits, doc pages
   - next: read the draft, fill the TODOs in my own English, then `/review-english <draft>`, then `/publish <draft>`
