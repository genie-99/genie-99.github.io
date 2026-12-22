---
title: "How C code becomes a running program"
pubDate: 2026-12-22
tags: [cs]
---

C code goes through four steps before it can run: preprocessing, compiling, assembling, and linking. Then the operating system (OS) loads the result into memory.

It matters because each step has its own errors. A missing semicolon fails in the compiler, but a missing function body fails in the linker.

![C and C++ execution flow: source code, compiler, assembly, assembler, machine code, object file, linking, loader, execute](../../assets/til/how-c-code-becomes-a-running-program/velog-c-execution-flow.png)

*Image: [BK on velog](https://velog.io/@bkkmw/Java-%EC%8B%A4%ED%96%89%EB%B9%8C%EB%93%9C-%EA%B3%BC%EC%A0%95)*

## The four steps

This is my example file, `add.c`:

```c
#include <stdio.h>

int add(int a, int b) {
    return a + b;
}

int main(void) {
    printf("%d\n", add(2, 3));
    return 0;
}
```

One `clang add.c -o add` command does all the steps. These commands run them one by one:

```sh
clang -E add.c -o add.i       # 1. preprocess
clang -O1 -S add.i -o add.s   # 2. compile to assembly
clang -c add.s -o add.o       # 3. assemble to machine code
clang add.o -o add            # 4. link
./add                         # prints 5
```

1. **Preprocessor**: copies in the `#include` files and replaces macros. On my Mac, 10 lines became 576.
2. **Compiler**: checks the code and turns it into [assembly](/til/what-assembly-and-bytecode-are/) for one CPU type.
3. **Assembler**: turns the assembly into machine code. The result is an object file.
4. **Linker**: joins object files and libraries into one executable file.

The object file cannot run yet, because it does not know where `printf` is. The `nm` command shows this. `T` means the function is in the file, and `U` means undefined:

```text
$ nm add.o
0000000000000000 T _add
0000000000000008 T _main
                 U _printf
```

(I left out three internal symbols.)

## Loading into memory

When I run `./add`, this happens on macOS:

1. The OS creates a process and maps the executable file into its memory.
2. The dynamic linker, `dyld`, loads the shared libraries. For this program, that is `libSystem`, which gives it `printf`.
3. `main` starts, and the CPU runs the machine code directly.

The file contains machine code for one CPU type and one OS. To run the program on a different system, I usually have to compile it again.
