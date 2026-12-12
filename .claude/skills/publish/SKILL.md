---
name: publish
description: Publish one draft and deploy it. Moves a blog/TIL/project draft into src/content/ with npm run publish (or copies drafts/intro.md into AUTHOR.intro), runs check and build, then commits only that file and pushes to main. Never edits the prose.
disable-model-invocation: true
argument-hint: "<draft path: drafts/<blog|til|projects>/<slug>.md or drafts/intro.md>"
---

Publish one draft and deploy it. A push to `main` deploys the site, so follow these steps in order and stop at the first failure.
Follow the "Your role" rules in CLAUDE.md: never write or change the prose (the body, `title`, or `description`).

1. **Pick the draft**: use `$ARGUMENTS`, without a leading `/` (`/drafts/x.md` means `drafts/x.md`).
   If it's empty, list the drafts (`ls -t drafts/*/*.md drafts/intro.md 2>/dev/null`) and ask me which one. Never pick one yourself.
   - `drafts/<blog|til|projects>/<slug>.md`: a post.
   - `src/content/<blog|til|projects>/<slug>.md`: a post an earlier run already moved, then stopped, or a published
     page that was edited (for example a project updated by `/write-project`). Skip step 3.
   - `drafts/intro.md`: the home page intro. Skip step 3, do step 4.
   - Anything else: stop and say which paths are accepted.

2. **Sync**: check that the branch is `main`, then `git pull --ff-only`. If either fails, stop and show me why.

3. **Post: move it**: `npm run publish -- <path>`.
   It sets `pubDate` to today, strips `<!-- guide: -->` comments, drops an empty "Questions I still have" section,
   moves the file into `src/content/<collection>/`, and copies the images it links to
   (`![alt](../images/<file>)`, and `heroImage:` in the frontmatter) into `src/assets/<collection>/<slug>/`,
   rewriting the links.
   If it fails (missing title or description, no text yet, `[TODO]` lines left, image not found, ...), stop and show the message.
   Don't fill anything in for me, alt text included.

4. **Intro: copy it**: take the text of `drafts/intro.md` without the guide comment.
   Each paragraph (split on blank lines) becomes one string in `AUTHOR.intro` in `src/consts.ts`, copied character for character.
   Use double-quoted strings and escape `"` and `\`.
   If it already matches `AUTHOR.intro`, stop: there is nothing to publish.
   Keep `drafts/intro.md`; it stays the source for the next edit.

5. **Verify**: `npm run check && npm run build`. If either fails, stop, show the error, and commit nothing.
   For a post, tell me it's now in `src/content/...` and that `/publish <that path>` finishes the job after the fix.

6. **Commit and push only this change**:
   - Stage by exact path: the published file plus its images folder `src/assets/<collection>/<slug>/` if it exists,
     or `src/consts.ts`. Never `git add -A`, `git add .`, or anything under `drafts/`.
   - Message by type, with `<title>` from the frontmatter:
     `Add TIL: <title>`, `Add post: <title>`, `Add project: <title>`, or `Update home page intro`.
     If the file was already in git before this run (an edit, not a new page), use `Update` instead of `Add`,
     for example `Update project: <title>`.
   - `git push origin main`.

7. **Report**, in a few lines:
   - the commit hash and message
   - the live URL: `https://stillgrow.ing/<blog|til|projects>/<slug>/` (intro: `https://stillgrow.ing/`)
   - the deploy run: `gh run list --limit 1 --json url --jq '.[0].url'`; it goes live in about 1-2 minutes
   - any warnings `npm run publish` printed (for example, empty sections or images without alt text)
