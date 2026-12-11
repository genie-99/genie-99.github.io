---
title: "What SOP is"
pubDate: 2026-12-11
tags: [cs]
---

SOP stands for Same-Origin Policy. It is a browser-level security policy that decides whether a web page can access resources from another origin. An origin is the combination of a protocol, a domain, and a port.

## Examples

Two URLs have the same origin only when all three parts match. The path is not part of the origin.

- `https://example.com/a` and `https://example.com/b`: same origin (only the path is different)
- `http://example.com` and `https://example.com`: different origins (different protocol)
- `https://example.com:3000` and `https://example.com:8080`: different origins (different port)
- `https://example.com` and `https://api.example.com`: different origins (different domain)

## Limits

### It blocks reading, not every request

SOP mainly stops the page from reading the response. Whether the request itself is sent depends on its type.

- **Simple requests**, like a `GET` or a `POST` from an HTML form, are sent without a preflight. The server receives and processes them. The page just can't read the response.
- **Other requests**, like a `PUT`, a `DELETE`, or a `POST` with a JSON body, need a preflight first. The browser sends an `OPTIONS` request to ask the server for permission. If the server does not allow it, the real request is never sent.

Strictly speaking, the preflight belongs to Cross-Origin Resource Sharing (CORS), not to SOP itself.

### It only exists in the browser

SOP is a rule that browsers follow. Tools like curl and Postman, and code running on a server, can send any request and read any response. So SOP protects users in the browser, not the server. An API still needs its own authentication.

## Questions I still have

- Does SOP protect against CSRF attacks?
