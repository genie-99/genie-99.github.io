---
title: "Filter, interceptor, and AOP in Spring Security"
pubDate: 2026-12-04
tags: [spring-security, java, backend]
---

Today I studied Spring Security. It works like a filter: when a request for a URL reaches the Tomcat server, Spring Security runs before the request reaches the controller.

The security filters live in the Spring container, but Tomcat is the one that runs filters. So Spring Security needs a proxy to connect the two. The request goes from `DelegatingFilterProxy` to `FilterChainProxy`, and then to the `SecurityFilterChain`.

I was confused about filter, interceptor, and AOP because I thought they were similar. After reviewing them, I learned that the filter is the first step, the interceptor is the second step, and AOP is the last step.

When a request reaches the Tomcat server, the filter runs first. After that, before the request moves on to the controller, the interceptor checks whether it is allowed. Finally, when the controller calls a method, AOP checks the method itself.

## Questions I still have

My question is why security is separated into three steps. Do I need to check every single method?
