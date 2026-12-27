---
title: "How does Claude Code work on my computer?"
description: "I opened every folder in ~/.claude to see what Claude Code saves when I start a session, send a prompt, or use a skill."
pubDate: 2026-12-27
tags: [claude-code]
heroImage: ../../assets/blog/how-does-claude-code-work-on-my-computer/ethan-brooke-HeidHn3TmKU-unsplash-wide.jpg
heroAlt: "Two people sharing an umbrella on a snowy shopping street in Korea at night, between bright shop signs"
heroCredit: "Ethan Brooke"
heroCreditUrl: "https://unsplash.com/@seoulinspired?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText"
heroSource: "Unsplash"
heroSourceUrl: "https://unsplash.com/photos/HeidHn3TmKU?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText"
---

I wanted to know how Claude Code starts and works on my computer. The answer is in one folder, `~/.claude`. I control only a few files there, such as my settings and skills. Claude Code writes almost everything else while it works: conversations, file copies, logs, and caches.

This is what the folder looks like in Finder:

![The ~/.claude folder in Finder](../../assets/blog/how-does-claude-code-work-on-my-computer/claude-directory-finder.png)

There are many folders and files here, so let's study them one by one. I did this inside a Claude Code session: I asked the questions, and Claude Code ran the commands. The numbers come from my Mac on December 27, 2026.

## A map of the folder

Finder sorts by name, so it doesn't show what each folder is for. I grouped them by role instead:

```text
~/.claude/
│
├── ⚙️ Settings
│   ├── settings.json
│   └── backups/
│
├── 🧠 Memory and conversation history
│   ├── projects/
│   ├── history.jsonl
│   ├── file-history/
│   ├── sessions/
│   └── session-env/
│
├── 📚 Skills and extensions
│   ├── skills/
│   ├── plugins/
│   ├── dev-mods/
│   ├── chrome/
│   └── cc-plugin-buddy/
│
├── 👥 Agent collaboration
│   ├── teams/
│   ├── tasks/
│   └── plans/
│
├── 🤖 Background work
│   ├── jobs/
│   ├── daemon/
│   └── daemon.log
│
├── 🗂️ Runtime and temporary data
│   ├── cache/
│   ├── downloads/
│   ├── paste-cache/
│   ├── shell-snapshots/
│   ├── state/
│   └── rm-guard/
│
└── 📊 Diagnostics and usage
    ├── debug/
    ├── telemetry/
    └── stats-cache.json
```

These groups are mine, not official ones. This folder is also different from the `.claude/` folder inside a project. `~/.claude` applies to every project on my computer. A project's `.claude/` applies only to that project, and a team can share it through Git.

## What each folder stores

I compared my own folder with the [official page about the `.claude` directory](https://code.claude.com/docs/en/claude-directory). When the docs don't explain something, I say so.

### Settings

`settings.json` holds the settings I choose. Claude Code reads it when a session starts, for example when I type `claude` in the terminal. If I edit the file during a session, most changes apply right away.

The terminal, VS Code, JetBrains, and the desktop app [all read the same file](https://code.claude.com/docs/en/settings). Cloud sessions don't, because they run on a different machine.

This is part of my file:

```json
{
  "language": "ko",
  "theme": "auto",
  "enabledPlugins": {
    "vercel@claude-plugins-official": true
  },
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

- `language`: Claude answers me in Korean.
- `theme`: the screen colors are chosen automatically.
- `enabledPlugins`: the Vercel plugin is on.
- `env`: these environment variables apply to every session. Mine turns on agent teams, which explains the [teams folder](#teams) below.

A project can have its own `.claude/settings.json`. If both files set the same key, the project's value wins.

There is another file with a similar name: `~/.claude.json`. It sits next to the `.claude` folder, not inside it. `settings.json` is what I tell Claude Code. `~/.claude.json` is what Claude Code remembers for itself, such as my account, the folders I trust, and the tips it already showed me.

The sizes show the difference. My `settings.json` has 34 lines, and my `~/.claude.json` has 9,397. About 73% of those lines are two cached lists that, judging by their names, turn features on and off.

The `backups/` folder keeps earlier versions of `~/.claude.json`, not of `settings.json`. This diagram shows how the three connect:

![You edit settings.json. Claude Code rewrites .claude.json and copies the earlier version to backups.](../../assets/blog/how-does-claude-code-work-on-my-computer/claude-settings-files.png)

Claude Code keeps the five newest copies. My five were all made within 20 minutes, between 18:57 and 19:17. So I see this folder as a safety net for a broken file, not as a long history.

### Memory and conversation history

`projects/` is where my conversations are saved. It is also the largest folder: 916 MB, with 216 conversations. Its structure looks like this:

```text
projects/
└── -Users-me-Projects-my-blog/
    ├── <session-id>.jsonl
    ├── <session-id>/
    │   ├── subagents/
    │   └── tool-results/
    └── memory/
```

Each folder is one place where I ran Claude Code. Its name is the path, with `-` instead of `/`. Each `.jsonl` file is one session. If I resume a session, new lines go into the same file.

JSONL means one JSON object per line. Claude Code adds lines as things happen. Here is a simplified example:

```json
{"type": "user", "content": "What is in this folder?"}
{"type": "assistant", "content": "run ls"}
{"type": "user", "content": "result: a.txt, b.txt"}
{"type": "assistant", "content": "There are two files."}
```

Look at the third line. Its type is `user`, but I didn't write it. It is the result of a command that Claude ran. When I checked my own session, 35 of its 54 `user` lines were results like this. A conversation file holds more than the words we exchanged. It also holds what Claude read.

I tested this with a small experiment. I renamed my session with `/rename .claude-folder-blog` and searched the file again. A new line had appeared:

```json
{"type":"custom-title","customTitle":".claude-folder-blog","sessionId":"539f80a0-…"}
```

The old automatic title was still there, and the file name was still the session ID. Claude Code didn't edit the old line. It added a new one. Now I can return to this session with `claude --resume .claude-folder-blog`.

#### tool-results/

Some results are too long for the conversation file, so they become separate files, like an email attachment. In my session, Claude read a 47 KB file. The full text went into `tool-results/`, and the conversation kept a short preview and the file path. Very long messages and full-size images from some tools go here too.

#### subagents/

A subagent is a helper Claude that does one small task in its own conversation. While I studied this folder, Claude sent several helpers to read the official docs. Each helper has two files here: the full conversation (`.jsonl`) and a short description of its task (`.meta.json`). My own conversation receives only the final report.

#### memory/

A conversation file records what happened. `memory/` holds what Claude should remember next time. Each note is one Markdown file, and `MEMORY.md` is the list that Claude Code loads when a session starts. This is one of my notes, slightly shortened:

```markdown
---
name: one-tag-per-post
description: Blog posts and TILs get exactly one tag each
---

Give every blog post and TIL exactly one tag: the main topic.
```

I said this once, on December 7. Claude still followed it when it prepared this post. I can also read, edit, or delete these notes myself.

#### history.jsonl

`projects/` has both sides of a conversation. `history.jsonl` has only my side: every prompt I typed and every command I ran, in one file for all projects. Claude Code uses it when I press the up arrow or search with `Ctrl+R`. A simplified line looks like this:

```json
{"display": "What is in this folder?", "project": "/Users/me/my-blog", "timestamp": 1798359681899, "sessionId": "539f80a0-…"}
```

My file has 1,939 entries from 19 projects, but it is only 577 KB.

I also found an entry I didn't remember: `/model`, from my first day with Claude Code. The `sessionId` led me to the conversation file, which had the rest of the story. The model menu was open for eight seconds, and the model didn't change. `history.jsonl` told me what I ran and when. The conversation file told me the result.

#### file-history/

When Claude edits my files, copies go into this folder:

```text
file-history/
└── <session-id>/
    ├── c2713213ee752ff7@v2
    ├── 95bad2f2b6cd222a@v3
    └── 95b49e19eb6097e8@v4
```

They make it possible to go back. I type `/rewind`, or press `Esc` twice when the prompt is empty, and choose an earlier point.

It has a limit, and I saw it in this session. My notes file had nine copies, but the draft of this post had none. Claude had changed the notes with its editing tools, but the draft only with Bash scripts. The docs confirm that [files changed only by Bash commands aren't tracked](https://code.claude.com/docs/en/checkpointing). So this folder is an undo button, not a backup. I still need Git.

#### sessions/

This folder works like an attendance sheet. It has one `.json` file for each session that is running now. The file name is the process ID (PID), the number my computer gives to a running program. When a session ends, its file disappears.

I had five sessions running at the same time, and one had been open since December 24. This diagram opens one of the five files:

![The sessions folder has one file for each running session. The session ID inside points to the conversation in projects.](../../assets/blog/how-does-claude-code-work-on-my-computer/claude-sessions-folder.png)

The session ID connects the two folders. The file in `sessions/` disappears, but the conversation in `projects/` stays.

#### session-env/

This folder keeps environment variables for each session. Hooks, which are commands that run automatically, can save them here. I have 227 folders, and 187 of them are empty. The only variables I found came from the Vercel plugin, the one I turned on in `settings.json`.

### Skills and extensions

#### skills/

A skill is a written procedure for Claude. Each skill is a folder with a `SKILL.md` file. The top of the file has a name and a description, and the instructions come below.

How does Claude know when it needs a skill? It works like reading a table of contents first:

1. When a session starts, Claude sees only the names and descriptions.
2. When I ask for something, Claude compares my request with those descriptions.
3. If one fits, Claude loads the full `SKILL.md` and follows it.

This is [Claude's own judgment](https://code.claude.com/docs/en/skills), not a keyword rule, so it can miss. A clear description helps. I can also start a skill myself by typing `/skill-name`.

Some skills should never start on their own. The line `disable-model-invocation: true` means that only I can start the skill. All five skills in this blog's project use it, including the one that publishes posts.

Skills in `~/.claude/skills/` work in every project. Skills in a project's `.claude/skills/` work only there. I wrote about when to use them in [Routines belong in skills, not in CLAUDE.md](/til/routines-belong-in-skills-not-in-claudemd/).

#### plugins/

A plugin is a package that can contain skills and other extensions. This folder separates the store from the installed plugins:

```text
plugins/
├── marketplaces/            the store
├── cache/                   installed plugins
└── installed_plugins.json   list of installed plugins
```

My copy of the official marketplace lists 43 plugins, but I installed only one, Vercel. The two marketplaces on my computer take 63 MB, and the installed plugin takes 4.7 MB.

#### Other files in this group

- `chrome/` has one small script that connects Chrome to Claude Code. Chrome runs the script, and the script starts `claude`.
- `dev-mods/` stores mods that Claude writes during a session. A mod changes how Claude Code itself looks or behaves. Mine has one empty folder.
- `cc-plugin-buddy/` has one data file. I think a plugin made it, but I couldn't confirm that.

### Agent collaboration

#### teams/

An [agent team](https://code.claude.com/docs/en/agent-teams) is a group of Claude Code sessions that work together. Subagents only report back, but teammates can talk to each other.

I have seven team folders, and each team has one member: the leader. The folders exist because I turned the feature on in `settings.json`. Claude Code then creates a team folder every time a session starts. A folder in `~/.claude` doesn't always mean that I used the feature.

#### tasks/

This folder holds the to-do lists for those teams. I have 223 folders, and all of them are empty. Team folders are removed when a session exits normally, but task folders stay.

#### plans/

In plan mode, Claude writes a plan before it changes any files. Each plan is a Markdown file that I can open and read. I have 13 of them.

### Background work

A normal session is like a phone call: when I close the terminal, it ends. A [background session](https://code.claude.com/docs/en/agent-view) is like leaving clothes at a laundry. I close the terminal, Claude keeps working, and I come back later. I can start one with `/background` or `claude --bg "<prompt>"`.

I can't see that work on my screen, so Claude Code has to record its progress. Three names here belong to this one story:

- `jobs/` has one folder for each background session, with its current state, such as `working`, `blocked`, or `done`. Normal sessions never appear here.
- `daemon/` lists the background sessions that are running now. A daemon is a program that runs behind the scenes, and this one manages the sessions.
- `daemon.log` is the daemon's diary.

These are the last lines of my log, slightly shortened:

```text
[bg] bg settled 28ef95b1 (done)
[supervisor] idle 5s with no clients — exiting
[supervisor] shutting down (cause=idle_exit)
```

The daemon doesn't run all the time. The last job finished, nothing happened for five seconds, and the daemon stopped itself.

### Runtime and temporary data

#### rm-guard/

`rm` deletes files immediately, without the trash. Claude uses this command too, so one mistake could delete something important. `rm-guard/` contains a single script that is also named `rm`, and it stands in front of the real one.

The same command gives two different answers:

```text
$ which rm        (a normal shell)
/bin/rm

$ which rm        (Claude's shell)
~/.claude/rm-guard/…/rm
```

This works because of `PATH`, the list of folders where a shell looks for commands. In Claude's shell, `rm-guard/` comes before `/bin/`, so the shell finds the script first. The script checks what will be deleted. It is made to refuse my home folder, the folders above it, and system folders. Otherwise, it runs the real `rm`.

This is not a hook. A hook runs before Claude uses a tool, and I can write my own. This script runs at the moment the shell calls `rm`, and Claude Code creates it automatically.

I didn't find this folder in the docs. I learned this from the comments in the script, and I didn't test it with a dangerous command. It also doesn't protect every file in my projects, so Git still matters.

#### shell-snapshots/

In my terminal, I can type `gst` instead of `git status`. This folder has a copy of my shell's shortcuts, functions, and options, so Claude's commands can use them too. My snapshot has 244 of these shortcuts.

#### Other files in this group

- `paste-cache/` stores long text that I paste. `history.jsonl` keeps only a pointer to it. Of my 82 pastes, 33 are here, and the short ones are inside `history.jsonl`.
- `cache/` has downloaded information, such as the changelog that `/release-notes` shows. It is safe to delete.
- `downloads/` is empty, but it is the oldest folder. The [install script](https://claude.ai/install.sh) downloads Claude Code here, installs it, and then deletes the download.
- `state/` has one small file about a Model Context Protocol (MCP) server: when it was checked and which protocol version it uses.

### Diagnostics and usage

`stats-cache.json` has the totals that `/usage` shows. Between November 29 and December 14, I had 157 sessions and 37,923 messages. I started the most sessions, 18 of them, in the hour after 9 p.m.

`telemetry/` has 21 usage events. The file names contain `failed_events`, so I think these are events that Claude Code couldn't send to Anthropic. The docs say that usage metrics [never include code, prompts, or file paths](https://code.claude.com/docs/en/data-usage). Setting `DISABLE_TELEMETRY=1` turns them off.

`debug/` is for detailed logs. Claude Code writes them only when I use `--debug` or `/debug`, so mine is empty.

## What is inside a plugin?

To see how a plugin is built, I opened one from the marketplace. This is `skill-creator`, made by Anthropic. I haven't installed it, but its files are in my copy of the store:

![Folder structure of the skill-creator plugin](../../assets/blog/how-does-claude-code-work-on-my-computer/claude-plugin-skill-creator.png)

The plugin is the package, and the skill is what is inside. `.claude-plugin/plugin.json` describes the package: its name, description, and author. `SKILL.md` has the instructions that Claude follows.

The other folders help the skill do its work:

- `agents/`: instructions for analyzing, comparing, and grading results
- `scripts/`: Python files that run tests and make reports
- `references/`: extra documentation
- `assets/` and `eval-viewer/`: pages that show the results

I wrote more about putting several workflows into one package in [Bundling my AI workflows into one plugin](/til/bundling-my-ai-workflows-into-one-plugin/).

## What to be careful about

- **Conversations are plain text.** They aren't encrypted. If Claude reads a `.env` file, the values in it are saved in `projects/`.
- **Old files disappear.** By default, Claude Code deletes conversations, file copies, and plans after about 30 days. The `cleanupPeriodDays` setting changes this.
- **My prompts stay.** `history.jsonl` isn't part of that cleanup, so I shouldn't type a password or an API key into a prompt.
- **Going back can remove my own work.** If I edit a file after Claude does, `/rewind` can discard my edits too.

One discovery surprised me: the `/model` entry in `history.jsonl`. I was sure that I had never typed it, but the file had the exact time. Claude Code had recorded a small action that I had already forgotten.

## What changes when I work

Now I can answer my first question. This is one session, from start to end:

![One session: the sessions file appears at the start and disappears at the end, and the conversation stays in projects.](../../assets/blog/how-does-claude-code-work-on-my-computer/claude-session-flow.png)

Skills and plugins change different files. This diagram shows what happens when I add one, and when I use it:

![Adding a skill creates one folder. Installing a plugin changes three places. Using either one adds to the conversation and the use count.](../../assets/blog/how-does-claude-code-work-on-my-computer/claude-skill-plugin-flow.png)

Adding them is different. A skill is one new folder, but a plugin is copied, listed, and turned on. Using them is almost the same: the text of `SKILL.md` joins the conversation, and `~/.claude.json` counts the use.

If you use Claude Code, open your own `~/.claude` and look around. Just don't share what is inside, because your conversations are there.

## Questions I still have

- When does Claude Code read the file in `state/`, and what does it decide with it?
- Why does `tasks/` keep an empty folder for every session, when `teams/` removes its folders?
