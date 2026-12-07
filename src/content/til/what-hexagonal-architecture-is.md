---
title: "What hexagonal architecture is"
pubDate: 2026-12-07
tags: [architecture]
---

Hexagonal architecture is an architecture that Alistair Cockburn proposed in 2005. It has two main parts: ports and adapters. The goal is to keep the architecture clean. Tests, other systems, and the database should each connect to the application through a separate door.

![Tests, a database, and other systems each connect to the application through an adapter and a port](../../assets/til/what-hexagonal-architecture-is/hexagonal-architecture.png)

Without this architecture, if you change the database, you have to change all the code related to it. Hexagonal architecture helps you avoid that.
