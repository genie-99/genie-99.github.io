---
title: "What CSRF is"
pubDate: 2026-12-11
tags: [web]
---

CSRF (Cross-Site Request Forgery) works like this:

1. The user logs in to www.bank.com, so the browser stores a cookie (the session).
2. While the cookie is still valid, the user clicks a link to another website.
3. The attacker's site has a hidden HTML form with the information for sending money.
4. When the page loads, the form is sent to www.bank.com, and the money is transferred.

Why is CSRF possible? A form can send a cross-origin request without any restriction. When we press the button, the form is sent to the server.

## Questions I still have

- What is Cross-Origin Resource Sharing (CORS)?
