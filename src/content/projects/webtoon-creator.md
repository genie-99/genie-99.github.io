---
title: "Webtoon Creator"
description: "An experiment with a skill that builds a Claude Code agent team by itself, tested on turning a one-line idea into a vertical-scroll webtoon episode."
pubDate: 2026-12-05
stack: ["Claude Code", "OpenAI API"]
repo: https://github.com/genie-99/webtoon-creator
heroImage: ../../assets/projects/webtoon-creator/webtoon-creator.png
heroAlt: "The test episode in its HTML viewer: the title, then the first panel, where a high school girl without an umbrella waits at a rainy bus stop next to an elderly woman. The captions are in Korean."
featured: false
---

Webtoon Creator is an experiment with a meta-harness: a Claude Code skill that builds a team of agents for you.
I asked the `harness` skill for a webtoon production team, and it designed the agents, the skills, and the workflow.
Then I ran the team and fed its problems back into the harness.
The result: from one request, the skill built a team that finished a four-panel test episode.
But real runs found problems it hadn't foreseen. A second story, with AI-generated art, is in progress.

## What I built

From one request, the `harness` skill built four specialist agents and six skills.
The main Claude Code session acts as the editor and coordinates the agents:

- **Writer**: turns the idea into a story, characters, and a panel-by-panel storyboard in JSON.
- **Character designer**: builds a reusable SVG character kit (a head for each expression, a body for each pose) and a character sheet.
- **Panel artist**: draws each panel in SVG from the kit parts. With an OpenAI API key, it uses that SVG as a layout and asks an image model for the finished art.
- **Reviewer**: checks each rendered panel against the storyboard and the character sheet, and gives PASS, FIX, or REDO.

At my request, a seventh skill for OpenAI image generation was added later.
Three Node.js scripts handle the steps that must give the same result every time: checks, rendering, lettering, assembly, and image calls.
The final output is an HTML viewer for the episode.

## What I wanted to learn

I wanted to see whether a skill can build a working agent team by itself.
The `harness` skill (open source, Apache 2.0, by robin) designs agents and skills for a project.
Its partner skill, `evolve`, feeds the results of real runs back into them.
Webtoon production was my test case. I also wanted to understand three design choices the skill made:

- **Execution mode**: The writer and the designer are persistent agents, because they get feedback several times in the same context.
  Drawing and review run as a workflow script, because the batches and retry limits can be written as code.
- **Model choice**: Opus for the writer, the designer, and the reviewer, where one mistake can spread to every panel.
  Sonnet for the panel artist, which runs once per panel, so speed and cost matter more.
- **A freeze step**: The story and the characters are locked before drawing, because drawing is the most expensive step.

## Bottlenecks and fixes

The first build worked, but test runs on Dec 3, 2026 found problems the skill hadn't foreseen.
Each fix is recorded in the change log in [CLAUDE.md](https://github.com/genie-99/webtoon-creator/blob/main/CLAUDE.md).

### Freezing too early

The orchestrator froze the storyboard and the kit when the files looked finished: the checks passed, and the sheet existed.
But the designer was still fixing the sheet, and its last change landed after the freeze.
I changed the rule: freeze only after both the writer and the designer report that they are done.
`verify-freeze` now also compares the kit's change time with the render time.

### Numbers without a goal

In the test episode, the reviewer asked for larger footprints, with exact sizes.
The artist used those numbers exactly, but the footprints were still too small.
In the final read-through at phone width (390 points), they looked like dots on the road, and the ending felt weaker.
Now the reviewer writes the goal next to the numbers, and the artist checks after the change whether the goal is met.

### Agent definitions that didn't match the environment

The generated agents listed Glob and Grep as tools, but this environment has no such tools.
The reviewer also wrote its reports in English instead of Korean.
I removed Glob and Grep, told the agents to use `find` and `grep` through Bash, and set the reports to Korean.

## What I learned

- A meta-harness gives a working first version fast: four agents, six skills, and an execution plan from one request.
  But it can't foresee everything. Test runs on the first day led to five rounds of fixes.
- A file that looks finished is not a finished task. In a multi-agent flow, I wait for the agent's report before I lock its work.
- A number alone is a weak instruction. I give the goal with it and ask the worker to check the goal.
- Repeatable steps belong in code. Batches, retry limits, and assembly run as scripts, so each run is predictable. Agents handle the creative parts.

## Progress

In progress.

- **Done**: the harness (4 agents, 9 skills, 3 scripts) and `smoke-test`, a four-panel story about a rainy bus stop.
  It was drawn in SVG only, before the OpenAI path was added.
  All four panels passed review, and the read-through graded the episode B, with one panel fix recommended.
- **In progress**: `jobseeker-alone`, a story about a lonely job seeker. The 12-panel storyboard, the character kit, and two AI reference images are ready. No panels are drawn yet.
- **Next**: draw and review the 12 panels with OpenAI art, then assemble the episode.

Last updated: Dec 5, 2026 (commit 9d920c3).
