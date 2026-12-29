---
name: Sangjin Lee
description: A quiet reading site with one sky color, for a developer who shows the work.
colors:
  sky-ink: "#1a6189"
  sky-ink-dark: "#a3dcfa"
  sky-line: "#3d92bd"
  sky-line-dark: "#4f86a4"
  sky-frame: "#c3eafd"
  sky-frame-dark: "#1f3a4b"
  sky-soft: "#e4f5fe"
  sky-soft-dark: "#2c353c"
  page: "#fdfcfb"
  page-dark: "#151518"
  surface: "#ffffff"
  surface-dark: "#1c1c21"
  text: "#1f2329"
  text-dark: "#e7e7ea"
  muted: "#5f6672"
  muted-dark: "#a0a4ad"
  border: "#ececef"
  border-dark: "#2a2a31"
  code-bg: "#f3f3f5"
  code-bg-dark: "#23232a"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "2.6em"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "1.6em"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "1.3em"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.7
  body-phone:
    fontFamily: "Inter, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.7
  meta:
    fontFamily: "Inter, sans-serif"
    fontSize: "0.8em"
    fontWeight: 400
    fontFeature: "tnum"
  code:
    fontFamily: "Fira Code, monospace"
    fontSize: "0.85em"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  code: "4px"
  small: "8px"
  default: "12px"
  pill: "999px"
components:
  tag:
    backgroundColor: "{colors.sky-soft}"
    textColor: "{colors.sky-ink}"
    rounded: "{rounded.pill}"
    padding: "0.15em 0.65em"
  project-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.default}"
    padding: "1.4em 1.5em"
  code-block:
    typography: "{typography.code}"
    rounded: "{rounded.default}"
    padding: "1.1em 1.25em"
---

# Design System: Sangjin Lee

## Overview

**Creative North Star: "Reading first, one sky color"**

A single column of text on a near-white or near-black page. The words, screenshots, and code carry the page, and
the interface around them stays quiet. The one color comes from the background of the avatar illustration.

What makes the site personal is small and fixed: the avatar, the sky frame around the viewport, and the cursors
drawn for this site. They stay the same on every page.

**Key Characteristics:**

- One 680px column, with only photos and project screenshots allowed to be wider
- One accent hue, in a light and a dark version
- Serif headings, sans-serif body
- Flat: thin borders and space, no shadows
- Light and dark themes with the same layout

## Colors

Neutral pages with one sky hue. Each token is a CSS variable in `src/styles/global.css`, written as
`light-dark(light, dark)`. The `-dark` entries above are the second value.

### Primary

- **Sky ink** (`--accent`): the name in the home title, tag text, link hover, and the focus ring.
- **Sky line** (`--link-line`): link underlines and the current menu item. 3:1 or more against the page.
- **Sky frame** (`--frame`): the frame around the viewport, the avatar ring, quote borders, and card borders on hover.
- **Sky soft** (`--accent-soft`): tag background, text selection, and the theme button on hover.

### Neutral

- **Page** (`--bg`) and **Surface** (`--surface`): the page, and the project cards on it.
- **Text** (`--text`) and **Muted** (`--muted`): body text, and dates, reading time, and menu links.
- **Border** (`--border`): every dividing line and card edge.
- **Code background** (`--code-bg`): inline code.

### Named Rules

**The One Hue Rule.** Sky is the only accent hue. Screenshots, photos, and code highlighting bring their own colors.

**The Frame Is Not Text Rule.** `--frame` is too light for text or underlines. Use `--accent` for text and
`--link-line` for underlines.

**The Sky Field Rule.** On the sky field, `--muted` becomes `--text` and `--link-line` becomes `--accent`, because the
usual values are too weak there.

**The Token Rule.** Components use the variables, never raw hex. Accent text keeps 4.5:1 contrast in both themes.

## Typography

**Display Font:** Fraunces (Georgia, serif)
**Body Font:** Inter (sans-serif)
**Code Font:** Fira Code (monospace)

All three are self-hosted at build time. Sizes are relative to the body size: 18px, or 17px at 720px and below, set in
`rem` so they follow the text size a visitor picked in the browser.

### Hierarchy

- **Display** (600, 2.6em, 1.2): the one `h1` on each page. 2.1em at 720px and below.
  The home title is larger: 3.6em, or 2.8em on phones, with -0.02em letter spacing.
- **Headline** (600, 1.6em, 1.2): `h2` in an entry, and section headings on the home page.
- **Title** (600, 1.3em, 1.3): `h3`, and entry titles in lists. `h4` and small rows use 1.1em.
- **Body** (400, 18px, 1.7): text in the 680px column.
- **Small** (400, 0.9em): descriptions in lists, menus, link rows, and tables (line height 1.55).
- **Meta** (400, 0.8em): dates, reading time, captions, and tags. Dates are in the muted color with equal-width digits.
- **Code** (400, 0.85em, 1.6): code, logs, and text diagrams only.

**The Role Rule.** Each size is a `--type-*` variable in `global.css`. Use a role, never a new number.

**The Curly Rule.** Quotes and apostrophes are curly everywhere. Markdown does it for posts; `curly()` in
`src/utils.ts` does it for titles, descriptions, and the intro.

Italics use the real Inter italic, for captions and foreign words.

Headings use `text-wrap: balance`; paragraphs and list items use `text-wrap: pretty`.

## Layout

- **Column:** 680px (`--content`), with at least 1em on each side.
- **Wider than the column:** framed project screenshots (up to 880px, the same as the header content) and
  blog cover photos (edge to edge inside the frame).
- **Breakpoint:** one, at 720px.
- **Sky field:** on the home page only, the frame opens into a full-width sky field behind the header and the intro.
  The avatar, cut out of its circle, stands on the field's lower edge. The intro is as wide as the header (880px).
- **Rhythm:** home sections are 3.75em apart. Rows inside a section are tight and separated by a 1px line.
- **Wide content:** tables and code on phones scroll sideways by themselves. The page never does.
- **Home order:** intro, projects (the first one large), latest posts, TILs.

- **Long words:** they break inside the column instead of widening the page, except in tables, which scroll.
- **Print and high contrast:** paper always gets the light theme without the frame; both drop the sky field.

## Elevation & Depth

No shadows for depth. A 1px border, a slightly different surface color, and space separate things. The one
`box-shadow` is the solid 2px ring around the avatar.

## Shapes

- **12px** (`--radius`): cards, images, and code blocks.
- **8px** (`--radius-small`): thumbnails and images inside cards.
- **4px:** inline code.
- **Pill:** tags.
- **Circle:** the avatar and the theme button.
- **Square:** full-width blog cover photos.

## Components

### Links

Body-colored text with a sky line underline (0.1em thick, 0.2em below). Hover turns both to sky ink. Titles in lists
show the underline only on hover. Short standalone links use the `tap` class: a 44px tap area that doesn't move the
layout.

### Navigation

The avatar and name on the left; Projects, Blog, TIL, and the theme button on the right. Links are muted. The current
section uses the text color and an underline. The Tab key reaches "Skip to content" first.

### Tags

Small sky pills for post tags and a project's stack. They are labels, not links.

### Project cards

Used on `/projects/`: title, screenshot (13:7, bottom edge kept), description, stack, then the links "How it was
built", "Demo", and "Code". The border turns to the frame color on hover.

### Rows

`CompactList` on the home page: title, meta, and description, with a 160px thumbnail on the right (96px on phones).
The one-line version shows only the title and date.

### Code blocks

Shiki with `github-light-default` and `github-dark-default`, a 1px border, and 12px corners. Lines wrap on wide
screens. At 720px and below they keep their columns and scroll.

### Focus

One ring everywhere: 2px sky ink, 2px away from the element.

## Do's and Don'ts

### Do:

- **Do** keep the avatar, sky frame, and custom cursors on every page.
- **Do** use `--cursor-pointer`, `--cursor-text`, and `--cursor-default` instead of the system cursor names.
- **Do** check every change in both themes, and at 1440px, 390px, and 320px.
- **Do** put a title above its picture.

### Don't:

- **Don't** add a second accent hue, gradient text, or decorative shadows.
- **Don't** use `--frame` for text or link underlines.
- **Don't** use the code font for anything but code.
- **Don't** add client-side JavaScript for a visual effect.
