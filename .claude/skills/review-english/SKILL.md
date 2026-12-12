---
name: review-english
description: Rewrite a draft into clear English, in the file itself. Fixes errors, rewrites unclear or wrong sentences into what I meant (read from the context), keeps my ideas and paragraph order, saves the original first, lists every change in chat, then logs recurring patterns to drafts/english-log.md.
disable-model-invocation: true
model: sonnet
argument-hint: "[draft path, default: most recently edited file in drafts/]"
allowed-tools: Read, Edit, Write, Bash(ls:*), Bash(mkdir:*), Bash(cp:*), Bash(date:*)
---

Rewrite one draft into clear English, directly in the file, so that every sentence says what I meant.
Think like the writer: read the whole draft, work out what I was trying to say, and write that.
The ideas stay mine, and I learn from every change you list.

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

4. **Rewrite** with the Edit tool, one sentence or one group of sentences per edit.
   Calibrate: I'm about B2 (IELTS 6.5, OPIc IH) and aiming for clear professional English (C1).
   - First read the whole draft and work out what each sentence is trying to say, from the context, the title,
     and the topic. Then write it so a developer gets it on the first read.
   - Fix: grammar, articles, tense, prepositions, word order, word choice, spelling, and phrasing that is awkward or unclear.
   - Rewrite a sentence whose meaning is unclear, confused, or wrong, so it says what I most likely meant.
     A word that looks misheard or mistyped (for example "math note" for "method") becomes the word the context calls for.
   - Fix wrong technical statements (a wrong class name, a wrong order of steps) when the context shows what I meant.
   - You may split, merge, or reorder sentences inside a paragraph and add linking words, so each paragraph reads clearly.
     Cut filler that says nothing ("That's that.").
   - Check the "Questions I still have" section too: rewrite each into a real, specific question that keeps my question.
   - Write clear professional English at my level: plain words, sentences under 25 words, no idioms or "native" flourish.
     Keep my words where they already work.
   - Don't add ideas, examples, or claims that aren't in the draft, and don't drop any of mine.
     Keep the paragraph order and the sections.
   - Don't touch: code blocks, inline code, URLs, image paths, `<!-- guide: -->` comments, frontmatter other than
     `title` and `description`, and Korean text (my notes; leave them as they are).
   - If a sentence has two very different readings and the context doesn't decide, leave it unchanged and ask in chat.

5. **Reply in this format, in plain English** (short sentences, no jargon beyond basic grammar terms).
   Switch an explanation to Korean only if I ask for it.

   ### Top 3 patterns
   For each: the pattern (e.g. missing article, mixed tenses), one example from the draft, and the rule in one line.
   Mark it **(again)** if it also appears in the log.

   ### What I changed (every change, in draft order)
   `> original` → `fixed`: one-line reason
   One item per edit. Add **(guess)** when you read the meaning from the context, and **(fact)** when you
   corrected a technical statement, so I can check both. Group pure typo fixes into a single line at the end.

   ### Left for you
   Sentences you left because they had two readings (ask which one I meant), and Korean text left as is.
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
