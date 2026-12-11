---
title: "What SOP is"
pubDate: 2026-12-11
tags: [CS]
---

SOP stands for Same-Origin Policy. It is a browser-level security policy that decides whether a web page can access resources from another origin. An origin is the combination of a protocol, a domain, and a port.

## Examples

Two URLs have the same origin only when all three parts match. The path is not part of the origin.

- `https://example.com/a` and `https://example.com/b`: same origin (only the path is different)
- `http://example.com` and `https://example.com`: different origins (different protocol)
- `https://example.com:3000` and `https://example.com:8080`: different origins (different port)
- `https://example.com` and `https://api.example.com`: different origins (different domain)

## Questions I still have

- Does SOP protect against CSRF attacks?
