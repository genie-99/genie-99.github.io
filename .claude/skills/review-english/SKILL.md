---
name: review-english
description: Review the English in a blog draft without rewriting it. Reports recurring error patterns, sentence-level suggestions, and structure feedback, then logs the patterns to drafts/english-log.md.
disable-model-invocation: true
model: sonnet
argument-hint: "[draft path, default: most recently edited file in drafts/]"
---

Review the English in one draft. The goal is that I get better, not that this post gets polished. Follow the "Your role" rules in CLAUDE.md: never rewrite the post and never edit the draft file.

1. **Pick the draft**: use `$ARGUMENTS` if given. Otherwise take the most recently modified draft:
   `ls -t drafts/*/*.md 2>/dev/null | head -1`
   If there is none, stop and tell me to run `npm run new -- til "Title"`.

2. **Read** the draft, `WRITING.md`, and the last 5 entries of `drafts/english-log.md` (if it exists) to spot patterns that keep coming back.
   Ignore frontmatter, code blocks, and `<!-- guide: -->` comments.
   If the body has fewer than two sentences of my own, stop and say there is nothing to review yet.

3. **Calibrate**: I'm about B2 (IELTS 6.5, OPIc IH) and aiming for clear professional English (C1).
   Flag real errors and awkward phrasing. Leave choices that are already clear and correct alone. Don't push idioms or a "native" style.
   Check the "Questions I still have" section too: question word order, and whether each question is specific enough to answer.

4. **Reply in this format, in plain English** (short sentences, no jargon beyond basic grammar terms).
   Switch an explanation to Korean only if I ask for it.

   ### Top 3 patterns
   For each: the pattern (e.g. missing article, mixed tenses), one example from the draft, and the rule in one line.
   Mark it **(again)** if it also appears in the log.

   ### Sentence suggestions (max 15, in draft order)
   `> original` → `suggestion`: one-line reason
   Change only what's needed and keep my wording where possible. One sentence per item.

   ### Structure and clarity
   2-4 bullets: does the first paragraph state the point, is each paragraph one idea, is it easy to skim, what would confuse a reader.
   Write these as questions or pointers, not rewrites.

   ### Keep doing
   One or two things that worked well.

5. **Log**: append the Top 3 patterns to `drafts/english-log.md`. Create the file with a `# English log` heading if it's missing.
   ```
   ## YYYY-MM-DD: <draft path>
   - <pattern>: "<example>" → "<fix>"
   ```
   Log nothing else.

6. **End with**: "Fix it yourself, then run `/review-english` again, or publish with `npm run publish -- <draft path>`."
