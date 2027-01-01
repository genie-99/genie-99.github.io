---
title: "What C is"
pubDate: 2027-01-01
tags: [cs]
---

C is a general-purpose programming language that Dennis Ritchie created at Bell Labs in the early 1970s. A compiler turns C code into machine code that the CPU can run. I wrote about those steps in [How C code becomes a running program](/til/how-c-code-becomes-a-running-program/).

It matters because C can work directly with memory addresses through [pointers](/til/what-a-pointer-is-in-c/), and it needs little support while a program runs. That is why it is common in operating systems and embedded programs. The cost is that I have to manage memory myself, so a wrong address can cause a bug.

## A short history

| Year | What happened |
|---|---|
| 1969-1970 | Ken Thompson created B, a language based on BCPL |
| 1971-1973 | Ritchie turned B into C by adding types and many other changes |
| 1973 | The Unix kernel was rewritten in C |
| 1978 | Brian Kernighan and Ritchie published *The C Programming Language* |
| 1989 | C became a US standard (ANSI C, also called C89) |
| 1990 | It became an international standard (ISO C, also called C90) |
| Later | New versions of the standard: C99, C11, C17, and C23 |

The dates up to 1990 come from Ritchie's own paper, [The Development of the C Language](https://www.nokia.com/bell-labs/about/dennis-m-ritchie/chist.html). The later versions are on the [C standards committee's list](https://www.open-std.org/jtc1/sc22/wg14/www/projects).

## Why C added types

B had only one data type, a fixed-size cell of memory called a word. The team then moved to a new computer, the PDP-11, which could work with single bytes. Handling characters in B was awkward on that machine.

Ritchie added types such as `char` and `int`, so the compiler knows how many bytes each value uses:

```c
char letter = 'A';   // 1 byte
int count = 10;      // often 4 bytes, but it depends on the system
```
