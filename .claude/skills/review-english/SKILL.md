---
name: review-english
description: Fix the English in a blog draft, in the file itself. Corrects errors and awkward phrasing with the smallest change that works, keeps my wording and structure, saves the original first, lists every change in chat, then logs recurring patterns to drafts/english-log.md.
disable-model-invocation: true
model: sonnet
argument-hint: "[draft path, default: most recently edited file in drafts/]"
allowed-tools: Read, Edit, Write, Bash(ls:*), Bash(mkdir:*), Bash(cp:*), Bash(date:*)
---

Fix the English in one draft, directly in the file. The goal is still that I get better:
the post stays mine, and I learn from every change you list. Fix the language, not the content.

1. **Pick the draft**: use `$ARGUMENTS` if given, without a leading `/` (`/drafts/x.md` means `drafts/x.md`).
   Otherwise take the most recently modified draft: `ls -t drafts/*/*.md 2>/dev/null | head -1`
   If there is none, stop and tell me to run `npm run new -- til "Title"`. Quote paths: file names may contain spaces.

2. **Read** the draft, `WRITING.md`, and the last 5 entries of `drafts/english-log.md` (if it exists) to spot patterns that keep coming back.
   Review the body plus the `title` and `description` in the frontmatter.
   If the body has fewer than two sentences of my own, stop and say there is nothing to fix yet.

3. **Save the original** before any edit (drafts are not in git, so this is the only undo).
   First run `date +%Y%m%d-%H%M%S` on its own and read the time it prints. Then, with that exact value:
   `mkdir -p drafts/.review-backup && cp "<draft>" "drafts/.review-backup/<collection>-<slug>-<time>.md"`
   Never make up the time: a repeated name would overwrite an earlier backup.

4. **Fix** with the Edit tool, one sentence per edit.
   Calibrate: I'm about B2 (IELTS 6.5, OPIc IH) and aiming for clear professional English (C1).
   - Fix: grammar, articles, tense, prepositions, word order, word choice, spelling, and phrasing that is awkward or unclear.
     Check the "Questions I still have" section too: question word order, and whether each question reads as a real question.
   - Use the smallest change that works. Keep my words where they are correct, keep my voice and sentence length.
     Leave choices that are already clear and correct alone. Don't push idioms or a "native" style.
   - Never add or remove ideas, sentences, examples, or sections. Never reorder paragraphs or change the meaning.
   - Don't touch: code blocks, inline code, URLs, image paths, `<!-- guide: -->` comments, frontmatter other than
     `title` and `description`, and Korean text (my notes; leave them as they are).
   - If you can't tell what a sentence means, leave it unchanged and ask about it in chat.

5. **Reply in this format, in plain English** (short sentences, no jargon beyond basic grammar terms).
   Switch an explanation to Korean only if I ask for it.

   ### Top 3 patterns
   For each: the pattern (e.g. missing article, mixed tenses), one example from the draft, and the rule in one line.
   Mark it **(again)** if it also appears in the log.

   ### What I changed (every change, in draft order)
   `> original` → `fixed`: one-line reason
   One sentence per item. Group pure typo fixes into a single line at the end.

   ### Left for you
   Sentences you didn't change because the meaning was unclear (ask what I meant), and Korean text left as is.
   Then 2-4 pointers on structure and clarity: does the first paragraph state the point, is each paragraph one idea,
   is it easy to skim, what would confuse a reader. Write these as questions or pointers, not rewrites.

   ### Keep doing
   One or two things that worked well.

6. **Log**: append the Top 3 patterns to `drafts/english-log.md`. Create the file with a `# English log` heading if it's missing.
   ```
   ## YYYY-MM-DD: <draft path>
   - <pattern>: "<example>" → "<fix>"
   ```
   Log nothing else.

7. **End with**: "The draft is updated. Original: `<backup path>` (undo with `cp`). Read the changes, then run
   `/review-english` again, or publish with `/publish <draft path>`."
