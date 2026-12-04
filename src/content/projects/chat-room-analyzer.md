---
title: "Chat Room Analyzer"
description: "A Next.js app that reads a group chat export and lists what the room owner should do next. A working MVP, built to study agentic engineering, Bash, and TDD with Claude Code."
pubDate: 2026-12-04
heroImage: ../../assets/projects/chat-room-analyzer/chat-room-analyzer.png
heroAlt: "Chat Room Analyzer after reading the sample chat: 42 messages from 7 people, and a summary card in Korean."
stack: ["Claude Code"]
repo: "https://github.com/genie-99/demo-project"
featured: true
---

Chat Room Analyzer reads a group chat export and tells the room owner what needs attention: unanswered questions,
complaints, conflicts, and tasks. I built it to study agentic engineering with Claude Code, and on the way I
practiced shell scripting and test-driven development (TDD). The minimum viable product (MVP) works, and all four
commits are from the evening of November 30, 2026.

## What I built

I upload a chat as a CSV file with three columns: time, sender, and message. The browser parses it with Papa Parse
and turns it into a plain transcript. Then `POST /api/analyze` sends the transcript to the OpenAI Responses API
with a Zod schema, so the model must return JSON in a fixed shape. The page shows a summary, action items with
a priority, the main topics, and notable members.

Around the app, I set up Claude Code with two `CLAUDE.md` files, two hooks, three shell scripts, and a skill.
The skill, `/smoke-analyze`, sends the sample chat to the real API and checks the answer against the schema.

## What I wanted to learn

The commit messages show the plan: three layers of agentic engineering, one commit each.

1. **Context engineering**: `CLAUDE.md` files with the rules and traps of this project.
2. **Agentic validation**: tests and a TDD guard hook, so the agent can check its own work.
3. **Agentic tooling**: shell scripts that make each session easier to start and check.

Under these layers, I studied two basic skills: Bash scripting and working test-first. I also wanted to try
structured output: asking a large language model (LLM) for JSON that a schema checks.

## Bottlenecks and fixes

### No tests, and the CSV logic in two places

The first version had no test framework. It parsed the CSV inside the React page, and the smoke test skill kept a
copy of the same logic for Node.js. Two copies can drift apart, and neither had a test.

In [commit 1636d94](https://github.com/genie-99/demo-project/commit/1636d94), I moved the logic into pure functions
in `lib/chat.ts` and added Vitest with seven tests. One reads the sample chat and expects 42 messages from 7
people. The page and the skill now import the same functions.

The same commit added a TDD guard: a Bash hook that runs before Claude writes or edits a file. It skips tests,
config files, types, and Next.js framework files. For other source files, it looks for a matching test in three
places. If it finds none, it blocks the edit (message translated from Korean):

```bash
if [ "$TEST_FOUND" = false ]; then
  cat << EOF
{
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "deny",
    "permissionDecisionReason": "TDD GUARD: no test file for '${BASENAME}'. Write the test first."
  }
}
EOF
fi
```

### Starting the dev server by hand

The smoke test skill first told Claude to start the server step by step. It checked port 3000 with `curl`, ran
`npm run dev` in the background, read the real port from the output, and waited. On every run, Claude repeated
these steps and judged each output again.

In [commit 6f3a79d](https://github.com/genie-99/demo-project/commit/6f3a79d), I moved them into `scripts/dev.sh`,
with four commands: `start`, `mock`, `status`, and `stop`. It reuses a running server, but refuses one in the other
mode, so a mock server never answers a real test. It also saves the mode and process ID to a state file
(shortened, messages translated):

```bash
if is_up; then
  cur=$(current_mode)
  if [ "$cur" = "$mode" ]; then echo "Reusing $URL (mode=$mode)"; return 0; fi
  echo "A server in mode=$cur is running. Run scripts/dev.sh stop first." >&2
  return 1
fi
nohup node_modules/.bin/next dev -p "$PORT" >"$LOG" 2>&1 &
echo "$mode $!" >"$STATE"
curl -s -o /dev/null --retry 60 --retry-delay 1 --retry-connrefused "$URL/"
```

The same commit added two more scripts. `doctor.sh` checks the `.env` keys without printing their values.
`verify.sh` runs lint, type check, and tests, and shows only the failed step.

### Every real check cost API credits

Each analysis calls the gpt-5.5 model and uses OpenAI credits. I wanted to check the upload and the result cards
without paying each time.

I saved one real gpt-5.5 response for the sample chat as `sample/analysis.json`. With `ANALYZE_MOCK=1`, the route
returns it with an `x-analyze-mock` header, and production ignores this setting. The route tests and
a schema test use the same file. The smoke test skill fails if it sees the mock header, so a mock answer cannot
pass as a real call.

## What I learned

- When the model's judgment is the bottleneck, I can move that step into a shell script. A script does the same
  thing every time and gives one clear answer.
- A rule that must always hold can become a hook, like the TDD guard. An instruction in `CLAUDE.md` only asks.
  The hook blocks the edit, so the agent cannot write code before its test file exists.
- Bash patterns I practiced: `case` for file paths, `jq` for the hook's JSON input, and `curl --retry` to wait for a
  server. A state file lets a script remember what it started.
- Logic that two places need belongs in a plain module, where tests can reach it.

## Progress

The MVP works and has produced a real analysis of the sample chat. It is not deployed, so there is no demo.

On December 3, I scored the repository with an AI-readiness rubric: 17 out of 100. Next, from that report:

- Add context files for the `app` and `lib` folders.
- Add an architecture note or a dependency diagram.
- Record the reasons behind decisions, for example in `docs/adr/`.

Last updated: Dec 4, 2026 (commit 6f3a79d).
