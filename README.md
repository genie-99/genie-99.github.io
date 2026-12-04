# stillgrow.ing

Source for my personal site and dev blog: **https://stillgrow.ing**

Blog posts, short TIL (Today I Learned) notes, and projects, written in English as part of learning in public.

## Stack

[Astro](https://astro.build) content collections, static output, deployed to GitHub Pages with GitHub Actions on every push to `main`.

## Writing flow

```sh
npm run new -- til "What I learned today"         # draft from a template in drafts/ (not committed)
# write it, then fix the English with /review-english in Claude Code
npm run publish -- drafts/til/what-i-learned-today.md  # move into src/content/til/
git add src/content src/assets && git commit -m "Add TIL: ..." && git push  # push = deploy
```

Images: save them in `drafts/images/` and link them as `![alt](../images/file.png)`.
`npm run publish` copies them into `src/assets/<collection>/<slug>/` and fixes the links.
A blog post's cover photo goes in the frontmatter as `heroImage: ../images/file.jpg` (see `templates/blog.md`).
A project page takes a screenshot the same way (see `templates/project.md`).

In Claude Code, `/publish drafts/til/what-i-learned-today.md` runs the last two steps, plus check and build.

Two more Claude Code skills:

- `/blog-outline <notes>`: a blog draft skeleton modeled on how [Lauren Tan](https://no.lol) structures her posts.
  It builds the headings and a keyword outline; I write the sentences.
- `/write-project <project folder>`: writes a project page from the project's code, commits, and notes
  (what I built, what I wanted to learn, bottlenecks and fixes, what I learned, progress). Projects are
  weekly experiments, and these pages are the one part of the site I don't write myself.

## Commands

| Command | Action |
| :-- | :-- |
| `npm run dev` | Local dev server at `localhost:4321` |
| `npm run check` | Type-check `.astro` and `.ts` files |
| `npm run build` | Build to `./dist/` and validate frontmatter |
| `npm run new -- <blog\|til\|project> "Title"` | Create a draft from `templates/` |
| `npm run publish -- <draft>` | Publish a draft into `src/content/` |

## Credit

Based on the Astro blog starter, which is based on [Bear Blog](https://github.com/HermanMartinus/bearblog/).
