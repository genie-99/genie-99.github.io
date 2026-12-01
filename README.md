# genie-99.github.io

Source for my personal site and dev blog: **https://genie-99.github.io**

Blog posts, short TIL (Today I Learned) notes, and projects, written in English as part of learning in public.

## Stack

[Astro](https://astro.build) content collections, static output, deployed to GitHub Pages with GitHub Actions on every push to `main`.

## Writing flow

```sh
npm run new -- til "What I learned today"         # draft from a template in drafts/ (not committed)
# write it, then get feedback with /review-english in Claude Code
npm run publish -- drafts/til/what-i-learned-today.md  # move into src/content/til/
git add src/content && git commit -m "Add TIL: ..." && git push  # push = deploy
```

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
