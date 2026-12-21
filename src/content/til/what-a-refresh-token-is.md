---
title: "What a refresh token is"
pubDate: 2026-12-21
tags: [cs]
---

A refresh token is a long-lived token with one job: getting a new access token. In our team project Kift, the access token lasts 10 minutes, and the refresh token lasts 60 minutes.

It matters because a server cannot cancel a JSON Web Token (JWT) before it expires, as I wrote in [an earlier TIL](/til/server-side-and-client-side-authentication/). So the access token has to be short. However, nobody wants to log in again every 10 minutes. The refresh token keeps the user logged in without a password.

| | Access token | Refresh token |
|---|---|---|
| What it is for | Calling protected APIs | Getting new tokens, and logging out |
| Where the client sends it | The `Authorization: Bearer` header | The JSON body of `/reissue` and `/logout` |
| How long it lasts | 10 minutes | 60 minutes |
| What the server saves | Nothing | Only a SHA-256 hash, in MySQL |

Both tokens have a `type` field inside: `access` or `refresh`. So a refresh token cannot call a protected API, even before it expires.

## How Kift uses them

Here is one login, from start to end:

```text
14:00  log in                         → access token (until 14:10) + refresh token A (until 15:00)
14:11  GET /api/v1/users/me           → 401 TOKEN_EXPIRED
       POST /api/v1/auth/reissue (A)  → new access token + refresh token B (until 15:00)
       GET /api/v1/users/me again     → 200 OK
15:00  B expires                      → log in again
```

The client saves both new tokens and uses B the next time. A works only once. If someone sends A again, the server answers `401 INVALID_REFRESH_TOKEN`. This is called refresh token rotation.

This is the reissue code on our Spring server (shortened):

```java
public ReissueResponse reissue(String refreshToken) {
    // Checks the signature, the expiry time, and type=refresh
    Claims claims = jwtUtil.parseRefreshToken(refreshToken);

    // A deleted account cannot get new tokens
    UserEntity user = userRepository.findByEmailAndDeletedFalse(claims.getSubject())
            .orElseThrow(() -> new BusinessException(AuthErrorCode.INVALID_REFRESH_TOKEN));

    // Delete the hash of A. Only the request that deleted it can go on.
    if (!refreshTokenStore.consume(user.getId(), refreshToken)) {
        throw new BusinessException(AuthErrorCode.INVALID_REFRESH_TOKEN);
    }

    // B keeps the expiry time of A, so the login still ends after 60 minutes
    Instant expiresAt = claims.getExpiration().toInstant();
    String nextRefresh = jwtUtil.createRefreshToken(user.getEmail(), expiresAt);
    refreshTokenStore.save(user.getId(), nextRefresh, expiresAt);
    return new ReissueResponse(createAccessToken(user), nextRefresh);
}
```

The delete step decides who wins. In our test, five requests sent the same A at the same time, and only one of them got new tokens. The other four got `401`.

## Logout

Logout deletes the hash of the refresh token that the client sends. The access token still works until it expires, so the client deletes it too.

Each login gets its own refresh token. So if I log out on my phone, I stay logged in on my PC.

## Questions I still have

- Where should the browser keep the refresh token: in memory, in `sessionStorage`, or in an `HttpOnly` cookie?
- What happens if the server deletes A, but the response with B never reaches the client?
