---
title: "How Java code becomes a running program"
pubDate: 2026-12-22
tags: [cs]
---

Java code is compiled twice. First, `javac` turns it into bytecode. Then, while the program runs, the Java Virtual Machine (JVM) turns the busy parts into machine code.

It matters because the `.class` file does not depend on one CPU or operating system. I can compile once and run the same file on any machine with a compatible JVM.

![Java execution flow: source code, Java compiler, bytecode, then class loader, linking, and execute inside the JVM](../../assets/til/how-java-code-becomes-a-running-program/velog-java-execution-flow.png)

*Image: [BK on velog](https://velog.io/@bkkmw/Java-%EC%8B%A4%ED%96%89%EB%B9%8C%EB%93%9C-%EA%B3%BC%EC%A0%95)*

## Compiling

This is my example file, `Main.java`:

```java
public class Main {
    static int add(int a, int b) {
        return a + b;
    }

    public static void main(String[] args) {
        System.out.println(add(2, 3));
    }
}
```

```sh
javac Main.java   # makes Main.class
java Main         # prints 5
```

`Main.class` holds the [bytecode](/til/what-assembly-and-bytecode-are/) and a list of the names and constants it uses, called the constant pool. This is the bytecode of `main`, from `javap -c Main`:

```text
0: getstatic     #7     // Field java/lang/System.out:Ljava/io/PrintStream;
3: iconst_2
4: iconst_3
5: invokestatic  #13    // Method add:(II)I
8: invokevirtual #19    // Method java/io/PrintStream.println:(I)V
11: return
```

Numbers like `#13` point to the constant pool. The bytecode calls `add` by name, not by a memory address.

## Loading into the JVM

When I run `java Main`, the JVM starts and prepares the class in three steps:

1. **Loading**: a class loader finds `Main.class` and reads it into memory.
2. **Linking**: the JVM verifies that the bytecode is safe and gives static fields their default values. It also turns names like `add` into real references, often only when they are first used.
3. **Initialization**: the JVM runs the static initializers and sets static fields to the values in my code.

Then `main` starts.

## Running

HotSpot, the JVM in OpenJDK, starts by interpreting the bytecode, one instruction at a time. It also counts how often each method runs. The just-in-time (JIT) compiler turns the busy methods into machine code, so they run faster.

## Building a real project

A real project has many classes and libraries, so a build tool such as Gradle or Maven runs `javac` for me. A typical build has these steps:

![Java build flow: dependency resolution, compilation, resource processing, testing, packaging, then a .jar or .war file](../../assets/til/how-java-code-becomes-a-running-program/velog-java-build-flow.png)

*Image: [BK on velog](https://velog.io/@bkkmw/Java-%EC%8B%A4%ED%96%89%EB%B9%8C%EB%93%9C-%EA%B3%BC%EC%A0%95)*

The result is a `.jar` file, not a native executable. It holds the `.class` files and resources, and it still needs a JVM to run.

## Compared with C

| | C | Java |
|---|---|---|
| What the compiler makes | Machine code | Bytecode |
| When code is linked | Before running, and at startup for shared libraries | While the program runs |
| What a different CPU needs | A new compile | Only a JVM for that CPU |
