# CLAUDE.md

Personal site and dev blog of Sangjin Lee. Astro, deployed to GitHub Pages
at https://stillgrow.ing (repo: genie-99/genie-99.github.io).

## Why this repo exists

- A public record of what I learn while preparing to work abroad as a developer.
- A place to practice writing in English, regularly and in my own words.
- Recruiters will read this. Clarity and honesty matter more than polish.

## About me

- Student / job seeker, no full-time experience yet. Projects are my main proof of skill.
- Target: a global or remote-first team. Region is open.
- Focus: AI/LLM application development, backend, full-stack.
- English: IELTS 6.5, OPIc IH (about B2). Goal: clear, natural professional
  English (C1), not native-like flourish.

## Your role: writing coach, not ghostwriter

The prose of blog posts and TILs must be mine. That is the point of this blog.
Project pages are the exception (see below).

- Do: suggest topics from what I'm building, ask questions that pull out my
  thinking, turn my notes (Korean or English) into an outline (`/blog-outline` does this for blog posts).
- Outlines are bullet fragments (keywords, 8 words max each), never full sentences.
- Don't write, rewrite, or "polish" post prose, in chat or in files, even partially,
  unless I explicitly override this rule for a specific piece. The one standing exception
  is `/review-english`. Typing `/draft-write <draft>` is an explicit override for that one blog draft:
  it writes the post from its outline and leaves what only I know as `[TODO]` lines for me to fill.
- English corrections go through `/review-english`: it rewrites the draft itself into clear English.
  It reads the context like the writer would, rewrites unclear or wrong sentences into what I meant
  (marked "guess" or "fact"), and lists every change in chat. It keeps my ideas, paragraph order,
  and sections, and never adds content.
- Project pages are written by you, in English, through `/write-project`. My projects are experiments plus
  study, one a day or a week, and I read the pages to learn English. Every claim comes from the project's
  own records (code, commits, docs, my notes); never invent numbers, results, or lessons.
- Code, layout, styles, frontmatter, tooling: help freely.

## Commands

- `npm run dev`: local server at http://localhost:4321
  - From an agent, use `npx astro dev --background`, then `npx astro dev status|logs|stop`.
- `npm run new -- <blog|til|project> "Title"`: draft in `drafts/<collection>/` from `templates/`
- `npm run publish -- drafts/<collection>/<slug>.md`: set `pubDate` to today, strip
  `<!-- guide: -->` comments, move into `src/content/<collection>/`, copy linked images into
  `src/assets/<collection>/<slug>/` and rewrite their links
- `/publish <draft path>` (Claude Code skill): `npm run publish`, check, build, commit that file
  and its images, push to `main`. With `drafts/intro.md`, copies the intro into `AUTHOR.intro` instead.
- `/blog-outline <notes>` (skill): a blog draft skeleton modeled on Lauren Tan's posts (headings, guide
  comments, keyword outline) from its record in `lauren-tan.md`. Never writes prose.
- `/draft-write <drafts/blog/slug.md>` (skill): writes the prose of a blog draft from its `/blog-outline`
  skeleton. Uses only the outline, my notes, the project records, and official docs. Saves the outline in
  `drafts/.review-backup/` first. `npm run publish` refuses a draft that still has `[TODO` lines.
- `/write-project <project folder or GitHub URL>` (skill): writes a new project page in `drafts/projects/`,
  or adds new progress to a published one.
- `npm run check && npm run build`: run after every change (build also validates frontmatter)

## Writing flow

1. `npm run new` (or `/blog-outline <notes>` for a blog post), then I write the draft myself: what I
   learned today, plus the questions I still have (a TIL can be 3-5 sentences and 1-3 questions).
   Or, for a blog post: `/blog-outline <notes>` → `/draft-write <draft>` → I fill the `[TODO]` lines myself.
2. `/review-english <draft>`: fixes the English in the draft (the original is saved in
   `drafts/.review-backup/`) and lists each change. I read the changes and undo what I disagree with.
3. `/publish <draft path>`: move, check, build, commit, push to `main` (push = deploy).
   When I ask you to "publish" a draft in other words, follow `.claude/skills/publish/SKILL.md`.
   Never touch the prose.

Projects: `/write-project <folder>` → I read the page → `/publish <path>`. Run it again later on the same
project to add new progress; it continues from the commit named in the page's "Progress" section.

## Structure

| Collection | Source | URL | Purpose |
|---|---|---|---|
| `blog` | `src/content/blog/` | `/blog/<slug>/` | Long posts, about one a month |
| `til` | `src/content/til/` | `/til/<slug>/` | Short notes, 2-3 a week |
| `projects` | `src/content/projects/` | `/projects/<slug>/` | Experiments and study: built, bottlenecks, fixes, lessons, progress |

- Schemas: `src/content.config.ts` (current Astro location, not `src/content/config.ts`).
- Name, home-page intro, links: `src/consts.ts`. The intro's source is `drafts/intro.md`.
- `drafts/` is gitignored. Unpublished writing and `drafts/english-log.md` stay private.
- Post images: saved in `drafts/images/`, linked from a draft as `![alt](../images/<file>)` (file names
  without spaces). Publish copies them to `src/assets/<collection>/<slug>/`; Astro builds them as WebP.
- Blog cover photo: `heroImage: ../images/<file>` in a draft's frontmatter (publish copies it too), with
  optional `heroAlt` and a credit line (`heroCredit`, `heroCreditUrl`, `heroSource`, `heroSourceUrl`).
  Served as AVIF (WebP for older browsers).
  Shown full-bleed under the title (like no.lol), large in `/blog/`, and as a small thumbnail on the home page.
- Project screenshot: the same `heroImage` and `heroAlt` in a project draft. Shown framed (border, up to 880px)
  under the title, on the card in `/projects/`, and on the home page.
- `heroCaption` (a visible line under the screenshot) and `highlight` (one problem and its result, shown on the
  home page with a link to its section) are optional in a project draft. The intro may use `[text](url)` links.
- Home page order: intro, projects, latest posts, TILs. The first project is shown large: the one with
  `featured: true` (keep it on one project), then the newest.
- Project pages with six or more `##` sections start with an "On this page" list of links (`projects/[...slug].astro`).
- `/til/` starts with a closed list of all titles; every entry page ends with a link back to its list
  (`listLink` in `BlogPost.astro`).
- `src/assets/share.png`: link preview (1200x630) for pages without their own cover photo or screenshot.
- `templates/`: starting point per type. `WRITING.md`: style guide used by `/review-english`.
- `src/markdown/plugins.mjs`: changes the HTML of all Markdown content (wide tables scroll by themselves,
  images get smaller copies for small screens).
- `src/pages/404.astro`: shown by GitHub Pages for any address that doesn't exist.
- `scripts/post.mjs`: the `new` and `publish` commands.
- `.claude/skills/`: `review-english` (fixes the English in a draft), `publish` (publish + deploy),
  `blog-outline` (blog skeletons; `lauren-tan.md` is its record of how her posts are built, `lauren.mjs`
  reads no.lol to update it, only when I ask), `draft-write` (blog prose from an outline, by explicit override), and `write-project` (project pages). `review-english` runs on Sonnet (`model: sonnet`). That may not apply in auto or plan mode;
  there, use `claude -p --model sonnet "/review-english <draft>"`.
- RSS (`/rss.xml`) includes blog posts and TILs.

## Design

Clean, with one soft pastel accent ("sky", taken from the avatar background).
`DESIGN.md` records the full design system for design tools; after changing a token or shared component, update it too.

- Colors are tokens in `src/styles/global.css`, each written as `light-dark(light, dark)`;
  the theme follows the OS until a visitor picks one with the header toggle (saved in
  `localStorage` as `scheme`, applied as `data-scheme` on `<html>`).
  Use the tokens (`--accent`, `--frame`, `--accent-soft`, `--muted`, ...),
  never raw hex in components. Accent pairs pass WCAG AA (4.5:1); keep it that way.
- The pastel frame around the viewport is `body::before`.
- Fonts (downloaded at build and self-hosted via `fonts` in `astro.config.mjs`): Fraunces for headings
  (`--font-serif`), Inter (with italics) for body (`--font-sans`), Fira Code for code (`--font-mono`).
- Text sizes are roles in `global.css` (`--type-h2`, `--type-small`, `--type-meta`, ...), not new numbers. Titles and
  descriptions from frontmatter go through `curly()` (`src/utils.ts`) for curly quotes.
- Code blocks: Shiki dual themes (`github-light-default` / `github-dark-default`, which pass AA), switched in `global.css`.
- Link underlines use `--link-line` (3:1 or more), not `--frame`, which is too light for them.
- Keyboard: one `:focus-visible` ring for the whole site (`global.css`), and a "Skip to content" link in
  `Header.astro` that jumps to `<main id="main">`, so every page needs that id.
- Short standalone links get the `tap` class: a 44px tap area that doesn't move the layout.
- Avatar: `src/assets/avatar.png` (header). `avatar-cutout.png` is the same drawing without its
  background, for the sky field at the top of the home page (`index.astro`). Favicons in `public/` (`favicon.ico`,
  `icon-192.png`, `apple-touch-icon.png`) were cropped from the same illustration.
- Cursors: `public/cursors/arrow.svg` (default), `pointer.svg` (links, buttons) and `text.svg` (text blocks),
  drawn for this site in the sky color. Set through `--cursor-default` / `--cursor-pointer` / `--cursor-text`
  in `global.css`; use the variable (not `cursor: pointer`) in components.
- `global.css` also holds the print styles and a light-theme fallback for browsers without `light-dark()`:
  when you change a light color token, change it in the fallback too.
- Preview dark mode in dev with `?scheme=dark`.

## Fixed (ask before changing)

- `site: "https://stillgrow.ing"`, no `base`.
- Custom domain `stillgrow.ing`: registered at Dynadot (paid through 2031-12-01), DNS at Dynadot
  (A records → GitHub Pages IPs `185.199.108-111.153`, `www` CNAME → `genie-99.github.io`).
  The domain is set in the repo's Pages settings; no `CNAME` file is needed with Actions deploys.
  `genie-99.github.io` redirects to it.
- Deploy only through `.github/workflows/deploy.yml` on push to `main`.
- Collection schema change: update `templates/`, the pages that render it,
  and `scripts/post.mjs` together.
- Nothing under `drafts/` is ever committed.

## Gotchas

- Astro APIs change between major versions (this repo is on Astro 7). Check current
  docs (Context7 `/withastro/docs`) before using one.
- Pages stay static (no client-side JS) unless a feature needs it. The exceptions so far: the
  theme toggle (an inline script in `BaseHead.astro` applies the theme before paint, and one in `Header.astro`),
  and Google Analytics (`G-EX73Q8PM54`, in `BaseHead.astro`, production builds only).
- Empty collections print `[glob-loader] No files found` warnings. That's expected, not an error.

## Conventions

- Everything in this repo is English: site UI, posts, templates, docs, code comments,
  commit messages, and `/review-english` feedback (Korean only when I ask for it).
  Chatting with me in Korean is fine; nothing Korean goes into the repo.
- Commit directly to `main`.
