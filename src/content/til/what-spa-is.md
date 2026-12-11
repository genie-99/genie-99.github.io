---
title: "What SPA is"
pubDate: 2026-12-11
tags: [cs]
---

SPA stands for Single Page Application. The browser loads one HTML page only once, and after that, JavaScript changes the screen. When I click a link, the app does not ask the server for a new HTML page. Instead, it fetches only the data it needs, usually as JSON, and redraws part of the page.

The opposite is an MPA (Multi Page Application). In an MPA, the server sends a whole new HTML page for every link, so the page reloads each time. This blog is closer to an MPA: Astro builds a separate HTML file for each page and uses almost no JavaScript.

## Pros and cons

### SPA

- **Pro:** Moving between pages is fast and smooth, like an app.
- **Pro:** The browser draws the screen, and the server only sends data through an API. This makes it easy to split the frontend and the backend.
- **Con:** The first load can be slow, because the browser has to download a lot of JavaScript.
- **Con:** The page stays empty until JavaScript runs. As a result, search engines may not see the content, which hurts search engine optimization (SEO).

### MPA

- **Pro:** The first page shows up fast, because the server sends ready-made HTML.
- **Pro:** Search engines can read the content easily.
- **Con:** Every link reloads the whole page, so moving between pages is slower and the screen flickers.
- **Con:** The server sends the whole page every time, even when only a small part changes.

Frameworks like Next.js use server-side rendering (SSR) to get the best of both. The server sends ready-made HTML first, and then the page works like an SPA.

## Example

An SPA usually gets its data with `fetch()`. However, when the API is on another origin, the Same-Origin Policy (SOP) blocks the page from reading the response.

```js
// This page runs on https://my-app.com, not on https://bank.com.
fetch('https://bank.com/api/account')
  .then((res) => res.json())
  .then((data) => {
    // Never runs: SOP blocks the page from reading the response.
  });
```

## Questions I still have

- If SOP blocks this response, what is CORS, then?
- How do CORS and SOP work together?
