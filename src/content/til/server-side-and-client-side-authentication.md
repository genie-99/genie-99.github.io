---
title: "Server-side and client-side authentication"
pubDate: 2026-12-16
tags: [cs]
---

Today I learned that user authentication splits into two groups: server-side and client-side. The difference is who keeps the login state. In server-side authentication, the server remembers the user in a session. In client-side authentication, the client keeps a token, and the server only checks it.

This matters because HTTP is stateless. After login, every request has to prove again who the user is, and the two methods do it differently.

| | Server-side (session) | Client-side (token, JWT) |
|---|---|---|
| Who keeps the login state | The server, in a session store | The client, in a token |
| What the client sends | A cookie with a session ID | An `Authorization: Bearer <token>` header |
| How the server checks it | Finds the session by its ID | Verifies the token's signature |
| Logout | Delete the session | Hard: the token works until it expires |
| More than one server | Servers must share sessions (for example, in Redis) | Any server with the key can check the token |

The code below is simplified Spring code. `userService.check()` stands for the password check, and both examples return the user's name from `/me`.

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

## Client-side: token (JWT)

After login, the server makes a signed JSON Web Token (JWT) and gives it to the client. The client stores it and sends it in the `Authorization` header. This example uses the jjwt library:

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

The server saves nothing, so adding more servers is easy. However, the server cannot cancel a token before it expires. That is why tokens usually expire quickly, like the 15 minutes in this example.

## Questions I still have

- Where should the client keep the token: in `localStorage` or in a cookie?
- How can I log out a user right away when the server keeps no state?
