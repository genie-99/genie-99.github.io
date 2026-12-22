---
title: "What assembly and bytecode are"
pubDate: 2026-12-22
tags: [cs]
---

Assembly is a readable form of the instructions for a real CPU. Bytecode is a set of instructions for a virtual computer, such as the Java Virtual Machine (JVM).

The difference matters because each CPU type has its own instructions. Assembly for an Intel CPU does not run on an ARM CPU. The same Java bytecode runs on both, as long as each machine has a compatible JVM.

| | Assembly | JVM bytecode |
|---|---|---|
| Who runs it? | A real CPU, after an assembler turns it into machine code | The JVM |
| Where are values during a calculation? | Mostly in registers, small storage inside the CPU | On a stack |
| Where is it saved? | A text file, such as `add.s` | A binary `.class` file |

## The same function in both

Here is a function that adds two numbers. It looks the same in C and Java:

```c
int add(int a, int b) {
    return a + b;
}
```

This is the ARM64 assembly from `clang -O1 -S` on my Mac:

```text
add  w0, w1, w0    ; add the two registers, save the result in w0
ret                ; go back to the caller
```

This is the bytecode of the Java version, a `static` method, from `javap -c`:

```text
iload_0    // push a onto the stack
iload_1    // push b onto the stack
iadd       // pop both, add them, push the result
ireturn    // return the result
```

Names like `iadd` are only for people. In the `.class` file, `iadd` is one byte: `0x60`. Every instruction starts with a one-byte code like this, and that is where the name "bytecode" comes from.

## Which program does what

- **Assembler**: turns assembly into machine code.
- **`javac`**: turns Java code into bytecode.
- **`javap`**: shows the bytecode in a readable form.
- **JVM**: runs the bytecode. It can also turn code that runs often into machine code. This is called just-in-time (JIT) compilation.
