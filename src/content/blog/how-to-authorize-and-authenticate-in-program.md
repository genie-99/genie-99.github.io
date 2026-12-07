---
title: "How to authorize and authenticate users in a program"
description: "How Spring Security checks a login, class by class, and how a JWT goes through the same flow."
pubDate: 2026-12-07
tags: [spring-security]
heroImage: ../../assets/blog/how-to-authorize-and-authenticate-in-program/busan-village.jpg
heroAlt: "Colorful houses packed together on a hillside in Busan, South Korea"
---

In Spring Security, a login and a JSON Web Token (JWT) check follow the same flow. A filter sends an `Authentication` to the `AuthenticationManager` and gets a filled one back. This post follows that flow class by class, first for a login and then for a JWT.

## Authentication and authorization

Authentication asks, "Are you the person you claim to be?" Authorization asks, "Are you allowed to use this function?"

At an airport, the passport check is authentication: it proves who you are. The boarding pass check is authorization: it decides whether you can get on this plane.

## The login flow

This is what happens when a user sends a username and a password:

![Class diagram of a Spring Security login, from the filter to the provider and back](../../assets/blog/how-to-authorize-and-authenticate-in-program/login-flow.png)

- **Steps 1-3:** The filter puts the username and password into a token. The token is not authenticated yet. It goes to the `ProviderManager`, which passes it to a provider.
- **Steps 4-5:** The provider does the real check. It finds the user and compares the password.
- **Steps 6-7:** An authenticated token comes back to the filter.
- **Steps 8-9:** The filter saves the result in the `SecurityContextHolder`. Then `TokenService`, a class written for this example, makes the JWT.

## The filter fills the Authentication

The filter is the part I learned first. Here is a simplified version of what it does:

```java
Authentication request = UsernamePasswordAuthenticationToken.unauthenticated(username, password);
Authentication result = authenticationManager.authenticate(request);

SecurityContext context = SecurityContextHolder.createEmptyContext();
context.setAuthentication(result);
SecurityContextHolder.setContext(context);
```

Both `request` and `result` are `Authentication` objects, but they hold different information. `request` has only what the user typed. `result` has the user's details and roles, and it is marked as authenticated.

## Checking the login

The `AuthenticationManager` does not check the password itself. It passes the work to `DaoAuthenticationProvider`, which needs two beans:

```java
@Bean
PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
}

@Bean
UserDetailsService users(PasswordEncoder encoder) {
    UserDetails user = User.withUsername("user")
        .password(encoder.encode("password"))
        .roles("USER")
        .build();
    return new InMemoryUserDetailsManager(user);
}
```

`UserDetailsService` finds the user, and `PasswordEncoder` compares the typed password with the stored hash. This user exists only in memory, which is fine for a demo. A real app would load users from a database.

## Using a JWT after login

HTTP does not remember who sent the last request, so the user needs a way to prove the login again. With a session, the server remembers the user and the browser sends a session ID. With a JWT, the server keeps no session. The client sends a signed token with every request.

This method in `TokenService` makes the token. It stores the username, the issue time, and an expiry time 15 minutes later:

```java
String create(Authentication authentication) {
    Instant now = Instant.now();
    JwtClaimsSet claims = JwtClaimsSet.builder()
        .subject(authentication.getName())
        .issuedAt(now)
        .expiresAt(now.plus(Duration.ofMinutes(15)))
        .build();
    return encoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();
}
```

The security configuration connects the login and the token:

```java
http
    .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
    .csrf(csrf -> csrf.disable())
    .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
    .formLogin(form -> form
        .successHandler((req, res, auth) -> res.getWriter().write(tokens.create(auth)))
        .failureHandler((req, res, ex) -> res.setStatus(401)))
    .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()));
```

- `authorizeHttpRequests` is the authorization part. Here, every request needs an authenticated user.
- `csrf` is off because the token travels in a header, not in a cookie that the browser sends automatically.
- `STATELESS` tells Spring Security not to keep a login session.
- `formLogin` adds the login filter. A successful login returns a JWT, and a failed one returns 401.
- `oauth2ResourceServer` adds the filter that checks the JWT on later requests.

The code uses Spring Boot 4.2 and Spring Security 7.2. I left out the `JwtEncoder` and `JwtDecoder` beans and the secret key they share.

## The same flow with a token

The next request carries the JWT. The steps are the same as in the login, but some of the classes are different:

![Class diagram of a JWT check: the same steps as the login, with different classes](../../assets/blog/how-to-authorize-and-authenticate-in-program/jwt-flow.png)

This time, `BearerTokenAuthenticationFilter` reads the token from the header. `JwtAuthenticationProvider` uses the `JwtDecoder` to check the signature and the expiry time. After that, `AuthorizationFilter` decides whether the request can reach the controller.

These two commands log in and then call `/me`, a small endpoint that returns the username:

```bash
TOKEN=$(curl -s -d 'username=user&password=password' localhost:8080/login)
curl -H "Authorization: Bearer $TOKEN" localhost:8080/me
```

With a valid token, the response is `user`. A missing token or a changed token returns 401.

## When to be careful

- **Anyone can read a JWT.** It is signed, not encrypted, so it should never hold a password or other secrets.
- **A stolen token works until it expires.** That is why this one lasts only 15 minutes.
- **Logout is harder.** The server has no session to delete. To block a token early, it has to store a list of blocked tokens.

A JWT fits an API that runs on several servers, because each server can check the token with only the key. For a small website on one server, a session may be simpler.

## Questions I still have

- The URL rule already protects every request. When should I also check a single method, for example with `@PreAuthorize`?
