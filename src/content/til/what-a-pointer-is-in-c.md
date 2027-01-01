---
title: "What a pointer is in C"
pubDate: 2027-01-01
tags: [cs]
---

A pointer is a variable that stores a memory address. I started studying embedded C in Eclipse, and the first two symbols I learned for pointers are `&` and `*`.

They matter because embedded code often controls hardware through registers, and many registers have a fixed memory address. With a pointer, a C program can read or write the value at that address.

## What & and * do

| Code | Meaning |
|---|---|
| `&count` | The address of `count` |
| `int *p` | Declares `p` as a pointer to an `int` |
| `*p` | The value at the address stored in `p` |

The `*` symbol has two uses here. In a declaration, it says that the variable is a pointer. In front of a pointer that already exists, it reads or writes the value at the stored address. This is called **dereferencing**.

## A small example

```c
#include <stdio.h>

int main(void) {
    int count = 10;
    int *p = &count;        // p stores the address of count

    printf("%d\n", *p);     // 10: read the value at that address

    *p = 20;                // write a new value to that address
    printf("%d\n", count);  // 20: count changed

    return 0;
}
```

The code never assigns 20 to `count` by name. The value changes because `p` holds the address of `count`, so `*p` and `count` refer to the same place in memory.
