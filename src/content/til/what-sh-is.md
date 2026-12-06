---
title: "What sh is"
pubDate: 2026-12-06
tags: [shell, java]
---

A shell is a language we can use to control the OS.

we can make a guardline with Shell script.

Shell script is a language we can use to control the OS. We can make a guardlight with shell script as well.

Java, C, and shell script differ in how they run code. Java and C use a compiler, while shell script usually uses an interpreter, which reads and runs the code line by line. A shell script is a file of commands, and the shell is the program that runs it. Java is compiled into one whole program, which is convenient.

```java
// Hello.java
// Compile first, then run: javac Hello.java && java Hello
public class Hello {
    public static void main(String[] args) {
        String name = "Sangjin";
        System.out.println("Hello, " + name + "!");

        for (String fruit : new String[] {"apple", "banana", "cherry"}) {
            System.out.println("I like " + fruit);
        }
    }
}
```

```sh
#!/bin/sh
# hello.sh
# No compile step, just run: sh hello.sh
name="Sangjin"
echo "Hello, $name!"

for fruit in apple banana cherry; do
  echo "I like $fruit"
done
```
