---
title: "First time organizing a harness in a frontend project"
description: "How I set up shared docs, one rules file, and five hooks so that Claude Code and Codex follow the same team rules."
pubDate: 2026-12-13
tags: [ai]
heroImage: ../../assets/blog/first-time-organize-harness-in-frontend-project/insung-yoon-LWhdzPZ1RGM-unsplash.jpg
heroAlt: "A large blue sign with the Korean word for \"dream\" in white, with birds, mountains, and wind turbines behind it"
heroCredit: "insung yoon"
heroCreditUrl: "https://unsplash.com/@insungpandora?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText"
heroSource: "Unsplash"
heroSourceUrl: "https://unsplash.com/photos/LWhdzPZ1RGM?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText"
---

Nobody on our team knew frontend, so we decided to build the Kift frontend with AI coding tools. I took charge of the harness: shared docs, one rules file, and five hooks that check the AI at fixed points in every session. In our repository, a harness is the set of files and tools that makes AI coding tools and people work by the same rules. This was my first time building one.

The work up to December 11 is merged into our `develop` branch. The changes from December 13, including the shared hooks and a name check, are still on a branch. In this post, I walk through the steps in the order I built them.

## Nobody knew frontend

Kift is a service that sells gifticons, which are mobile gift vouchers, for 1,000 won each. They go on sale in limited numbers at events that open at a set time. The backend is a separate Spring project, and everyone on the team had worked on it. When we got to the frontend, nobody knew how to build one.

So we decided to use AI for the frontend. Each member builds a different part of it: `event`, `order`, `payment`, `product`, `auth`, or `chat`.

I thought everyone should share the same files and give their AI the same rules. What if every AI on the team read the same documents and followed the same rules, no matter who was using it? So we decided to build a separate harness just for the frontend, and I was in charge of it.

Our team has three members.

## The shared files

I started with documents. On December 3, the first commit after the README added these files to `docs/`, among others:

- `PRD.md` (product requirements document): the purpose of the service, the user flows, and a list of undecided items. The AI must ask a person about an undecided item instead of guessing.
- `ARCHITECTURE.md`: where each file goes, and the shape of the values that parts pass to each other.
- `HARNESS.md`: how the harness works, written for people.
- `FOUNDATION.md`: a to-do list for the shared base code. We delete it when the work is done.
- `ADR.md` and `API.md`: our architecture decision records (ADRs) with their reasons, and the contract with the backend.

On the same day, I set up the folder structure. `AGENTS.md` shows it like this:

```text
src/
  app/        # entry point, router, global providers
  pages/      # route screens; they only combine features
  features/   # domain features: event, order, payment, product, auth, chat
    <name>/   # api/<name>.schema.js .api.js .queries.js, model/, composables/, components/, index.js
  shared/     # api/ (HTTP client) ui/ (design system) lib/ (pure functions) config/ (env)
  styles/     # tokens.css (generated) main.css
```

Imports go in one direction only: `app → pages → features → shared`. Every feature folder uses the same template, and one feature can import another only through its `index.js`. This keeps the folder structure the same, even when each person builds a different screen.

We also switched from TypeScript to JavaScript that day, because the team was not familiar with TypeScript. Zod schemas and Vue props checks now protect the shape of the values instead. We recorded this decision in `ADR.md`.

On December 4, I added `DESIGN.md`. I exported it from a Google Stitch project. It follows the [DESIGN.md format](https://github.com/google-labs-code/design.md), which puts design tokens in YAML at the top and the reasons for them in Markdown below. The format is still in alpha, so our CI (continuous integration) pins its linter to version 0.4.0.

From Stitch, the file got 47 colors, 11 type styles, 6 corner radii, and 9 spacing values. I added components, a Korean font, and copy rules for Kift. `npm run design:tokens` turns the file into `src/styles/tokens.css` for Tailwind CSS v4. In CI, `npm run design:check` checks two things: that `tokens.css` matches `DESIGN.md`, and that screen code has no arbitrary values, raw colors, or inline styles.

I chose Stitch because it is a useful tool.

## One source for every AI tool

At the start, we did not know which AI tool each person would use: Claude Code, Cursor, or Codex. The usual way is to give each tool its own copy of the rules. Claude Code reads `CLAUDE.md` and finds skills in `.claude/skills`. Codex reads `AGENTS.md` and finds skills in `.agents/skills`.

Copies like these drift apart. `HARNESS.md` explains why: when the same fact lives in several places, only one copy gets fixed, and each teammate's AI trusts a different file.

So `AGENTS.md` is our single source of team rules. `CLAUDE.md` starts with one import line and adds only what is specific to Claude Code (slightly shortened):

```markdown
@AGENTS.md

# Claude Code only

The source of the team rules is `AGENTS.md`, imported above.
This file holds only what applies to Claude Code. Do not copy rules here.
```

The import line matters. When a repository has both an `AGENTS.md` and a `CLAUDE.md`, Claude Code reads only the `CLAUDE.md` ([Claude Code docs](https://code.claude.com/docs/en/memory)). The `@AGENTS.md` line pulls the shared rules into it.

Skills follow the same idea. A skill is a step-by-step procedure that the AI loads when a task needs it. Ours are `new-feature`, `sync-api`, and `kift-review`. I wrote about why routines belong in skills in [an earlier TIL](/til/routines-belong-in-skills-not-in-claudemd/).

On December 13, I moved the skills into `.agents/skills`, where Codex finds them. Then I made `.claude/skills` a symbolic link to that folder (slightly shortened):

```text
$ ls -l .claude/skills
lrwxr-xr-x  .claude/skills -> ../.agents/skills
```

Now there is one copy of each skill, and both tools read it. The `harness.yml` workflow in CI checks that the link is still correct.

Later, the tool question settled. One teammate works in Codex, and nobody uses Cursor, so I dropped Cursor from the docs.

## Why I added hooks

One rule shows why I added hooks: in feature work, edit only your own part. Teammates build different parts at the same time. If someone also edits another part or a shared file, our changes conflict and the pull requests (PRs) get mixed.

This rule got stronger step by step:

- December 4: `AGENTS.md` told the AI to ask "Which part are you building now?" before it changes any file.
- December 4: it became a CRITICAL rule, and each feature folder got a list of the files it may edit.
- December 11: a consistency check started to warn about files outside your part, right after an edit.

Nothing has gone wrong yet. I added hooks to prevent a problem, not to fix one. There were two risks. First, a warning comes after the edit, so the change stays in the file. Second, an AI can skip a rule that is only written down. In an earlier TIL, I asked whether Claude follows every rule every time ([CLAUDE.md keeps every session on the same rules](/til/claudemd-keeps-every-session-on-the-same-rules/)).

`HARNESS.md` sums up the idea:

> Rules that a machine can check are enforced by tools. Documents explain the reason, and hooks give feedback during the work.

So I moved the rule from the documents into hooks. A hook is a command that the AI tool runs on its own at a fixed point, for example right before it edits a file.

## One session, five hooks

On December 3, I added two hooks for Claude Code only. One blocked dangerous shell commands, and the other ran checks before Claude finished. On December 13, I moved all the checks into one shared script, `scripts/hooks/run.mjs`, because a teammate works in Codex.

Both tools now call the same entry point. Here are the two commands, from `.claude/settings.json` and `.codex/hooks.json`:

```text
Claude Code: node "${CLAUDE_PROJECT_DIR}/scripts/hooks/run.mjs" claude
Codex:       node "$(git rev-parse --show-toplevel)/scripts/hooks/run.mjs" codex
```

The rules live in shared code. Each settings file only says when to run the script and which tool is calling it.

Each moment in a session has its own job, so I used a different hook for each one. Claude Code and Codex both support these five events ([Claude Code hooks](https://code.claude.com/docs/en/hooks)). Here is what happens when a teammate opens Codex and asks for the chat feature:

```text
open a session
└─ SessionStart        ask for a name, send the team context map
type your name
└─ UserPromptSubmit    find your part in the HARNESS.md table
"Build the chat feature."
├─ PreToolUse          before each edit: check name, branch, and path
├─ (the AI edits a file)
├─ PostToolUse         after each edit: check consistency and design rules
│  ...repeats for every edit...
└─ Stop                before "done": recheck changes, run the tests
```

**SessionStart.** When the session opens, the hook asks for your name. It also sends the AI a team context map. The map lists the current branch, the shared functions, each part's public application programming interface (API), and the design rules. Its job is to make the AI reuse what other parts already built. For example, an AI that builds a countdown can find the shared `useServerNow` instead of writing its own clock.

**UserPromptSubmit.** This runs when you send a message. `member.mjs` looks up your name in the table in section 5 of `HARNESS.md`. Its job is to tie the session to your part.

**PreToolUse.** This runs right before the AI edits a file or runs a shell command. `edit-scope.mjs` checks your name, the branch, and the file path. `block-dangerous.mjs` blocks commands such as `rm -rf`, `git reset --hard`, `git clean -f`, and force pushes. Its job is to stop an edit outside your part before it happens, so PRs do not get mixed.

**PostToolUse.** This runs right after each edit and checks consistency and design rules. Its job is to catch a mistake right where the AI works. The edit has already happened at this point, so the hook cannot undo it ([Claude Code hooks](https://code.claude.com/docs/en/hooks)). The AI gets the error and fixes the file itself.

For example, our time rule says that screen code must not read the device clock. This is what the check catches, and what a fixed version looks like:

```js
// Reading the device clock directly breaks the server-time rule
const left = openAt - Date.now()

// Take the current time as an argument and only compute what to show
function remainingTime(openAt, now) {
  return Math.max(0, openAt - now)
}
```

A user's device clock can be wrong. If the opening time is off by a few seconds, the buy button opens too early or too late. So the caller passes in the server-based time from `shared/lib/server-time.js`.

**Stop.** This runs when the AI is about to end its answer. It collects every uncommitted change and checks it again. If files in `src/` changed, `verify.mjs` runs the `lint` and `test` scripts that exist in `package.json`. Right now, only `test` exists. Its job is the last check before the AI says "done". If something fails, the hook asks for one more round of fixes. It asks only once, so the AI does not loop forever.

## Blocking before the edit

The newest part, still on a branch, is the name check. A new session starts with this question:

> What is your name? Type your own name on one line. For harness work, type `harness` instead.

Until you answer with a name from the table, the AI can only read and explain. The hooks do not take a name from a normal sentence or from a Git account. They keep only a hash of the name, per repository, tool, and session, in a temporary folder. They never save the chat itself.

Then `edit-scope.mjs` applies a few rules:

- You can edit only on a `feature-<part>-*`, `fix-<part>-*`, or `feature-shared-*` branch. `develop` and `main` are off limits.
- One branch, one part. If you own two parts, you still edit only one of them on a given branch. This way, each branch shows what it changes.
- A feature branch cannot touch shared files.
- On a `feature-shared-*` branch, a person who typed their name can edit general shared files, such as `src/shared/`. Only the `harness` role can edit harness files, such as `AGENTS.md`, `docs/`, and the hook scripts.
- If one file in an edit is out of scope, the whole edit is blocked.
- You cannot switch your name or role in the middle of a session. To switch, you open a new one.

I made `harness` a separate role because the harness should not change casually. When you type `harness`, you know you are editing it.

I work on `order`, together with a teammate, and on `payment`. Here is what happens when I type my name and work on the `feature-order-timer` branch:

| Edit | Result | Reason |
|---|---|---|
| `src/features/order/` | Allowed | My part |
| `src/pages/OrderDevPage.vue` | Allowed | A page of my part |
| `src/mocks/handlers/order.js` | Allowed | The fake API responses for my part |
| `src/features/payment/` | Blocked | My part, but a different branch |
| `src/features/chat/` | Blocked | Someone else's part |
| `src/shared/` | Blocked | Needs a shared branch |
| `AGENTS.md` | Blocked | Needs the `harness` role |

## What the hooks can't do

The hooks reduce mistakes, but they have clear limits:

- A name is not an identity. Anyone can type another person's name, or `harness`.
- Hooks run only inside the AI tools. A person who edits files in their own editor or terminal skips them, and so does a tool we did not connect.
- For those cases, CI checks every PR again. `ci.yml` runs the tests, `design:check`, the consistency check, and the build. `harness.yml` lints `DESIGN.md` and checks the harness docs.
- The `new-feature` skill tells the AI to review its own work with our `kift-review` skill. But no hook checks that the review happened, so the AI can skip it.
- Claude Code also has a built-in `/review` command, an alias of `/code-review` ([Claude Code commands](https://code.claude.com/docs/en/commands)). Our skill had the same name, which was confusing.
- ESLint and lefthook are not set up yet. `FOUNDATION.md` plans them as checks that run at commit time for everyone, whatever AI tool they use.

I renamed the `review` skill to `kift-review`.

Thanks for reading. If you have built a harness for a team, I would like to hear how you did it.

## Questions I still have

- How can a hook check that the AI really ran the `review` skill before it says "done"?
- Can the name check use real accounts, such as GitHub accounts, instead of a typed name?
- When ESLint arrives, which consistency rules should move into it, and which should stay in the hooks?
