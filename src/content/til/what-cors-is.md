---
title: "What CORS is"
pubDate: 2026-12-11
tags: [cs]
---

CORS stands for Cross-Origin Resource Sharing. It is a way to work around the Same-Origin Policy (SOP). In short, CORS is a setting that decides who is allowed to read my resources.

## Why it matters

In a modern web app, the frontend and the backend API server often end up on different origins. For example:

- `https://www.stillgrow.ing` (frontend)
- `https://api.stillgrow.ing` (API server)

## How it works

The API server adds the `Access-Control-Allow-Origin` header to its response. When the frontend's origin is allowed in this header, a call like this works:

```js
fetch('https://api.stillgrow.ing/api/users')
```

The browser checks `Access-Control-Allow-Origin` in the response. If the page's origin is not on the allowed list, the browser throws the response away.

However, the server code still runs, whatever the CORS setting is. CORS only decides whether the page can read the response.

## Questions I still have

- What are the limits of SOP?
