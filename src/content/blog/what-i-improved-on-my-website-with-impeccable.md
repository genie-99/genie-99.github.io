---
title: "What I improved on my website with Impeccable"
description: "I ran 11 commands of a design skill for Claude Code on this site. Here is what each one does, what it found, and what changed."
pubDate: 2026-12-29
tags: [claude-code]
heroImage: ../../assets/blog/what-i-improved-on-my-website-with-impeccable/jet-dela-cruz-Gf6puSx3h6Y-unsplash-wide.jpg
heroAlt: "A traditional Korean pavilion and a small wooden boat by a still pond, with autumn trees and a misty mountain behind them"
heroCredit: "jet dela cruz"
heroCreditUrl: "https://unsplash.com/@jetjetdelacruz?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText"
heroSource: "Unsplash"
heroSourceUrl: "https://unsplash.com/photos/Gf6puSx3h6Y?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText"
---

My home page didn't show a single project. I am looking for a job, and projects are my main proof of skill. A design skill for Claude Code called [Impeccable](https://github.com/pbakaus/impeccable) put that problem first on its list.

I used 11 of its commands on this site. This is the home page before and after:

![The home page before, with a large post photo under the intro, and after, with a sky-blue intro, a large avatar, and the Kift project below](../../assets/blog/what-i-improved-on-my-website-with-impeccable/impeccable-home-before-after.png)

In this post, I explain what each command does, what it found, and what changed. I gave the commands and made the decisions. Claude Code measured the pages and edited the code.

## Why I tried it

I built this site with AI. It worked, but I wondered if a page made by AI could fit its purpose better. I searched on Google and found Impeccable.

Its own description names the same problem: "catch AI slop before it ships". Slop here means design that looks generic because an AI tool made it without a clear reason.

## What Impeccable is

A skill is a folder of instructions that Claude Code reads when it needs them. I wrote about how that works in [How does Claude Code work on my computer?](/blog/how-does-claude-code-work-on-my-computer/) Impeccable is an open-source skill for designing user interfaces.

I opened the installed folder (version 4.13.21) to see what is inside:

```text
~/.claude/skills/impeccable/
├── SKILL.md       main rules and the list of commands
├── reference/     44 guides: audit.md, bolder.md, harden.md, ...
└── scripts/       the impeccable program and its detector
```

It also added five helper agents to `~/.claude/agents` and a hook to my Claude Code settings.

### Commands load one guide at a time

`SKILL.md` has about 1,000 words. The guides have more than 50,000 words together. Claude Code doesn't read them all. When I type `/impeccable bolder`, it reads the main rules, the guide for `bolder`, and a short list of basic checks:

```text
/impeccable bolder
      │
      ▼
SKILL.md ──▶ PRODUCT.md, DESIGN.md   visitors and design rules
      │
      ▼
reference/bolder.md                  how to do this one job
      │
      ▼
edit the code ──▶ look at the page ──▶ fix
```

This is why the order of commands matters. `init` and `document` write files that the later commands read.

### The detector uses rules, not AI

The detector is a normal program. It has 63 rules in two groups:

- **Quality (32 rules):** problems for any site, such as low contrast.
- **Slop (31 rules):** signs of AI-made design. Examples are gradient text, purple gradients, and a colored bar on one side of a rounded box.

I tested it on a small page with bad design. This is part of the result, slightly shortened:

```text
side-tab       border-left: 4px + border-radius: 12px
gradient-text  background-clip: text + gradient
low-contrast   1.9:1 (need 4.5:1), text #bbbbbb on #ffffff
overused-font  Primary font: inter
```

The last line is about me too. The rule says that Inter and Fraunces are on so many sites that they no longer feel distinctive. This site uses both. The detector didn't report them here, and I kept them.

### A critique has two separate reviewers

`critique` starts two agents that can't see each other's work. One looks at the page like a designer. The other runs the detector and checks the page in a browser. Their results are combined only at the end, so the program's findings don't influence the designer's opinion.

## The commands I used

| Command | What it does | What I got |
|---|---|---|
| `init` | Asks who the site is for and records it | `PRODUCT.md` |
| `hooks on` | Turns on the automatic check | A check after each UI edit |
| `critique` | Reviews the design and gives a score | A ranked list of problems |
| `audit` | Measures accessibility, speed, and phone layout | 11 findings |
| `layout` | Fixes order, spacing, and hierarchy | Projects at the top |
| `polish` | Checks the details before release | A skip link and one focus style |
| `document` | Records the design rules from the code | `DESIGN.md` |
| `bolder` | Makes a safe design stronger | The new first screen |
| `harden` | Tests extreme content and settings | Better printing and long words |
| `typeset` | Fixes fonts and text sizes | One size for each role |
| `optimize` | Measures and improves speed | Lighter photos and fonts |

There are more commands that I didn't run by name, such as `animate`, `colorize`, and `live`.

## Critique: what does a visitor remember?

`init` asked me who matters most. I chose recruiters and engineering leads. That answer changed the review, because `critique` then judged the page from their side.

The first score was 16 out of 28. The top two problems were about content, not decoration:

1. The home page showed no projects.
2. The intro said what I want to become, not what I have built.

There was more. Three large photos took 39% of the page on desktop, so a visitor might remember a snowy street instead of my work.

I chose how to fix it. [Kift](/projects/kift/), our team project, is now large and comes first. Two other projects are small rows below it. The post photos are thumbnails, and the intro links to work I have done.

I ran `critique` three times:

| Run | Score | Percent |
|---|---|---|
| First | 16/28 | 57% |
| After the audit fixes | 22/32 | 69% |
| After the new home page | 20/28 | 71% |

The maximum changes because the review skips questions that don't fit the page. An AI model gives these scores, so I treat them as opinions. The list of problems helped me more than the number.

The third review also found a false claim. The page called Kift "live", but its server was already off. I removed the word and the demo link.

## Audit: what can be measured?

`audit` measured all 44 pages in Chrome, on desktop and phone sizes. The score was 14 out of 20, with 11 findings.

The worst one was on phones. A wide table made the whole page wider than the screen. On a 390px screen, my JDK post was 469px wide, so the page moved sideways:

![A table in the JDK post on a phone. Before, the table pushes the whole page past the screen. After, the page keeps its width and only the table scrolls.](../../assets/blog/what-i-improved-on-my-website-with-impeccable/impeccable-table-before-after.png)

The fix is a small plugin that puts every Markdown table in its own scrolling box. I didn't change the tables in my posts, and future tables get the same box.

The audit also found these problems:

- **Contrast.** Two colors in code blocks were too weak. The lowest contrast was 3.05:1, and the accessibility guideline (WCAG AA) asks for 4.5:1.
- **Links.** The underlines were almost invisible, at 1.24:1. They are now 3.39:1 in the light theme.
- **Missing page.** The site had no 404 page of its own, so I added one with links back.

## Bolder: one strong change

After those fixes, the page was clear but looked like many other developer sites. `bolder` has a clear rule: make one decisive change, and use only what the design already has.

My site already had a thin sky-blue frame and a small avatar. The frame now opens into a wide sky area, and the avatar stands on its edge without its circle. There are no new colors or fonts.

## Harden: what if the content is extreme?

`harden` tests content and settings that normal use rarely shows. Claude Code made a temporary copy of the site and filled it with an 80-letter word, long URLs, emoji, Arabic text, and empty lists.

These things broke:

- A long word and a long URL made the projects page about 1,400px too wide on a phone.
- The site ignored the text size that a visitor sets in the browser.
- In the dark theme, printing gave pale gray text on white paper.

The last one matters on this site, because a recruiter may save a page as a PDF. Print now always uses the light theme.

One bug came from a tool, not from the design. I had a rule that removes the sky background on paper, but it did nothing. The build step had shortened `border-image: none` to an empty value. This line does the same job and survives the build:

```css
border-image-source: none;
```

We found it only by looking at the result. The type check and the build had both passed.

## Typeset and optimize: details and speed

`typeset` found sizes that were almost the same, such as 27.9px and 28.8px for similar headings. Now each role has one size, and the sizes are variables in one CSS file.

`optimize` measured first and changed only what was slow. On a simulated slow phone, the problem was the cover photos. This table shows the time until the largest element appears, called Largest Contentful Paint (LCP):

| Page | LCP before | LCP after | Download before | Download after |
|---|---|---|---|---|
| Blog list | 4.0 s | 2.2 s | 885 KB | 433 KB |
| JDK post | 3.2 s | 2.5 s | 558 KB | 420 KB |
| Home | 0.6 s | 0.6 s | 305 KB | 253 KB |

Two changes made the difference. Cover photos now use AVIF, an image format that is smaller than WebP. The heading font went from 121 KB to 67 KB, because the old file included variations that I never used.

## What I'd do differently

I would start with `init` and `critique` again, because they showed me what to work on. The small details could wait. A perfect font size doesn't help if the page hides my projects.

I would also test on real devices earlier. All these numbers come from Chrome on my Mac on December 29, 2026. I haven't measured a real phone or Safari.

## Questions I still have

- If I run `critique` twice on the same page, how much does the score change?
- Do recruiters now open the Kift page more often than before?
- How close is a simulated slow phone to a real one?

If you have a site of your own, ask one question first: what will a visitor remember? On my old home page, it was probably a photo of a snowy street, not my projects.
