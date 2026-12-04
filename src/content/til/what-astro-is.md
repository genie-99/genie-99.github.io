---
title: "What Astro is"
pubDate: 2026-12-05
tags: [astro]
---

Today I studied what Astro is.
It is a web framework for building content-driven websites, like blogs.
It also uses server-side rendering (SSR), which is often considered worse than client-side rendering (CSR).
But its biggest strength is that the server does not send JavaScript to the client.
Astro was made in 2021.

```astro
---
// An example Astro component
const title = "Welcome to Astro";
const items = ["React", "Vue", "Svelte", "Solid"];
---
<html>
  <head>
    <title>{title}</title>
  </head>
  <body>
    <h1>{title}</h1>
    <ul>
      {items.map(item => <li>{item}</li>)}
    </ul>
  </body>
</html>
```

## Questions I still have
What is JavaScript grammar?
