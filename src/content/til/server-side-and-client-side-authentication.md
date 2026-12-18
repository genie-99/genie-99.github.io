---
title: "Server-side and client-side authentication"
pubDate: 2026-12-16
tags: [cs]
---

Today I learned that user authentication splits into two groups: server-side and client-side. In server-side authentication, the server keeps a session, and the browser sends its ID in a cookie. In client-side authentication, the client keeps a token and puts it in the request header itself.

This matters because HTTP is stateless. After login, every request has to prove again who the user is, and each method does it differently.

Tokens come in two kinds. A JSON Web Token (JWT) carries the user's information inside it. An opaque token is only a random string, and the server looks it up.

| | Session (server-side) | JWT (client-side) | Opaque token (client-side) |
|---|---|---|---|
| What the client holds | A session ID with no meaning | Information anyone can read, plus a signature | A random string with no meaning |
| How the client sends it | A cookie, sent by the browser automatically | An `Authorization: Bearer <token>` header | An `Authorization: Bearer <token>` header |
| How the server checks it | Finds the session in its store | Verifies the signature, with no lookup | Finds the token in its store |
| Logout | Delete the session | Hard: the token works until it expires | Delete the token from the store |
| More than one server | Servers share the sessions (for example, in Redis) | Servers only share the key | Servers share the store |
| Main attack to block | CSRF, because the cookie is sent automatically | Token theft (XSS) | Token theft |

The code below is simplified Spring code. `userService.check()` stands for the password check, and every example returns the user's name from `/me`.

## Server-side: session

After login, the server saves the user in a session. Tomcat sends the session ID to the browser in a `JSESSIONID` cookie, and the browser sends it back with every request.

```java
@PostMapping("/login")
String login(@RequestBody LoginRequest req, HttpSession session) {
    User user = userService.check(req.username(), req.password());
    session.setAttribute("username", user.getName()); // the server remembers the user
    return "ok"; // the response sets the cookie: JSESSIONID=...
}

@GetMapping("/me")
String me(HttpSession session) {
    String username = (String) session.getAttribute("username"); // found by the cookie's session ID
    if (username == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    return username;
}
```

The session lives on the server, so the server looks it up on every request. Logout is easy: the server deletes the session.

## Client-side 1: JWT

After login, the server makes a signed JWT and gives it to the client. The client stores it and sends it in the `Authorization` header. This example uses the jjwt library:

```java
@PostMapping("/login")
String login(@RequestBody LoginRequest req) {
    User user = userService.check(req.username(), req.password());
    return Jwts.builder()
        .subject(user.getName())
        .expiration(new Date(System.currentTimeMillis() + 15 * 60 * 1000)) // 15 minutes
        .signWith(key)
        .compact(); // the client keeps this token
}

@GetMapping("/me")
String me(@RequestHeader("Authorization") String header) {
    String token = header.substring("Bearer ".length());
    return Jwts.parser().verifyWith(key).build()
        .parseSignedClaims(token) // throws an exception if the token is changed or expired
        .getPayload()
        .getSubject(); // no lookup: the name is inside the token
}
```

The token's content is only encoded, not encrypted, so anyone with the token can read it. The signature only stops someone from changing it. That is why a JWT must never carry a password.

The server saves nothing, so adding more servers is easy. However, the server cannot cancel a token before it expires. That is why an access token usually expires quickly, like the 15 minutes in this example. A longer-lived refresh token then gets the client a new one.

## Client-side 2: opaque token

After login, the server makes a random string and saves it in Redis with a time limit. The client sends it in the header, just like a JWT.

```java
@PostMapping("/login")
String login(@RequestBody LoginRequest req) {
    User user = userService.check(req.username(), req.password());
    String token = UUID.randomUUID().toString(); // a random string with no meaning
    redis.opsForValue().set(token, user.getName(), Duration.ofMinutes(30)); // the server remembers it
    return token;
}

@GetMapping("/me")
String me(@RequestHeader("Authorization") String header) {
    String token = header.substring("Bearer ".length());
    String username = redis.opsForValue().get(token); // a lookup on every request
    if (username == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    return username;
}
```

Every request needs a lookup in the store. In return, a stolen token leaks no information, and logout works right away: the server deletes the key.

It works like a session. The only difference is that the client puts the token in the header itself, instead of a cookie. So CSRF is not a concern, and it is easy to use in mobile apps and WebSocket.

## Where the client keeps a token

With tokens, the place the client stores them decides which attack I have to block.

| Where | XSS (malicious script) | CSRF | Note |
|---|---|---|---|
| `localStorage` | Weak: a script can read it | Safe: not sent automatically | The simplest, but weak against XSS |
| JS memory (a variable) | Partly safe: not saved, but exposed while the page runs | Safe | Lost when the page reloads, so a refresh token must get a new one |
| `HttpOnly` cookie | Safe: scripts cannot read it | Weak: sent automatically, so it needs CSRF protection | The same problem as a session cookie |

A common combination is the access token in JS memory and the refresh token in an `HttpOnly` cookie.

In the end, the real line is whether the server remembers the login. A session and an opaque token are easy to control because the server remembers them. A JWT is easy to scale because the server does not.
