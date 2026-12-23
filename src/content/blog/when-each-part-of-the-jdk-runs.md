---
title: "When each part of the JDK runs"
description: "I ran every part of the JDK on my Mac, from javac to the garbage collector, and logged the moment each one starts working."
pubDate: 2026-12-23
tags: [cs]
heroImage: ../../assets/blog/when-each-part-of-the-jdk-runs/awesome-wade-Hsv7CojQarw-unsplash.jpg
heroAlt: "A stone path through snow to the gate of a traditional Korean house, with pine trees around it"
heroCredit: "SingSing Wade Kim"
heroCreditUrl: "https://unsplash.com/@awesome_wade?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText"
heroSource: "Unsplash"
heroSourceUrl: "https://unsplash.com/photos/Hsv7CojQarw?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText"
---

A Java Development Kit (JDK) has four kinds of parts: tools I run by name, a standard library, the `java` launcher, and the Java Virtual Machine (JVM). Most parts work at one clear moment. `javac` runs once, before the program. The class loader works when a class is first used. The garbage collector (GC) works when heap use reaches a limit. I ran each part on my Mac, logged that moment, and drew the map below from the results.

This post continues my note on [how Java code becomes a running program](/til/how-java-code-becomes-a-running-program/). That note explained the steps. Here I check them with real logs.

My setup: Eclipse Temurin 25.0.4.1 on an Apple Silicon Mac. I used no build tool and no Spring, only `javac`, `java`, and a terminal. Each experiment is a small `Main.java`, and I wrote down a guess before each run.

## The map

This is the JDK as I drew it after the experiments. Each part has the moment it starts working:

![Map of JDK 25. Development tools in bin, the standard library in lib/modules, and the java launcher, which starts the JVM. The JVM holds the class loader, bytecode execution, JNI, the runtime data areas, and six garbage collectors. Each part is labeled with when it works.](../../assets/blog/when-each-part-of-the-jdk-runs/jdk-structure-map.png)

On disk, the same parts live in a few folders. This is the top of my JDK folder:

```text
$ ls "$(/usr/libexec/java_home -v 25)"
NOTICE  bin  conf  include  legal  lib  man  release
```

| Folder | What is inside | Section of this post |
|---|---|---|
| `bin` | 30 commands, such as `java`, `javac`, and `jcmd` | Development tools |
| `lib` | The JVM (`server/libjvm.dylib`, 19 MB), the class library (`modules`, 138 MB), and its source code (`src.zip`) | Standard library, the JVM |
| `include` | C header files, such as `jni.h` | JNI |
| `conf` | Settings files, such as `net.properties` and `security` | |
| `legal` | Copyright and license files for each module | |
| `man` | Manual pages for the commands | |
| `release` | Version information, such as `JAVA_VERSION="25.0.4.1"` | |

## One run, in order

This is the order for one program, put together from the sections below:

```text
javac Main.java        before the run, once            makes Main.class and Product.class
java Main              starts the JVM                  lib/server/libjvm.dylib
  class loader         at a class's first use          Product loads at the first new
  method area          when a class loads              one Product class
  heap                 at every new                    one object per new Product()
  JVM stack            at every method call            one frame per call
  interpreter          from the first instruction
  JIT compiler         when a method gets hot
  garbage collector    when heap use reaches a limit
jcmd, jstat, ...       any time, from another terminal
```

![Timeline of one Java program in three stages: before the run, JVM starts, and main() runs. javac works before the run. The java launcher starts the JVM. The class loader, interpreter, stack, heap, JIT compiler, and garbage collector work during the run. jcmd, jstat, jstack, and jmap can connect at any time while it runs.](../../assets/blog/when-each-part-of-the-jdk-runs/jdk-run-timeline.png)

## Development tools

### javac: before the program runs

This is my first program:

```java
public class Main {
    public static void main(String[] args) {
        int a = 10;
        int b = 20;
        int result = a + b;

        System.out.println(result);
    }
}
```

`javac Main.java` printed nothing and finished with exit code 0. It made a 400-byte `Main.class`. The `file` command shows that `javac` and `Main.class` are different kinds of files:

```text
$ file Main.class .../bin/javac
Main.class:    compiled Java class data, version 69.0
.../bin/javac: Mach-O 64-bit executable arm64
```

`javac` is machine code for my CPU. `Main.class` is bytecode, and version 69 means Java 25. My CPU can't run it, but the JVM can.

Next, I put two classes, `Main` and `Product`, in one file. I guessed that `javac` would make one `.class` file, because I compiled only once. It made two:

```text
$ javac Main.java && ls
Main.class	Main.java	Product.class
```

`javac` makes one `.class` file for each class. The number of compiles or `.java` files doesn't matter.

### javap: reading a class file

`javap -c` shows the [bytecode](/til/what-assembly-and-bytecode-are/) in a readable form. I guessed that `int result = a + b;` would become about three instructions. It became four (the comments are mine):

```text
6: iload_1     // push a
7: iload_2     // push b
8: iadd        // add the two values on top
9: istore_3    // save the sum in result
```

The addition itself takes three instructions, and `istore_3` saves the result. `javap` only reads the file, so I can use it any time after compiling.

### jar: after compiling, to package

I packed the two classes into one file and ran it:

```text
$ jar --create --file shop.jar --main-class Main Main.class Product.class
$ jar --list --file shop.jar
META-INF/
META-INF/MANIFEST.MF
Main.class
Product.class
$ unzip -p shop.jar META-INF/MANIFEST.MF
Manifest-Version: 1.0
Created-By: 25.0.4.1 (Eclipse Adoptium)
Main-Class: Main
```

The manifest says `Main-Class: Main`, so `java -jar shop.jar` knows which class to start. A JAR file is a ZIP file with this extra folder, so `unzip` can read it. In a real project, a build tool like Gradle makes this file for me.

### jcmd, jstat, jstack, jmap: while it runs

These four tools connect to a JVM that is already running. My other programs end in milliseconds, so I wrote one that runs for 60 seconds. It keeps three `Product` objects, and a second thread makes a new 1 MiB array every 10 ms (shortened):

```java
List<Product> products = new ArrayList<>();
for (int i = 0; i < 3; i++) {
    products.add(new Product());
}

Thread allocator = new Thread(() -> {
    while (true) {
        data = new byte[1024 * 1024];
        pause(10);
    }
}, "allocator");
allocator.setDaemon(true);
allocator.start();

Thread.sleep(60_000);
```

I started it with a 64 MiB heap (`java -Xms64m -Xmx64m Lab`) and opened a second terminal.

`jcmd` lists the running JVMs and sends commands to them (shortened):

```text
$ jcmd -l
9637 Lab
$ jcmd 9637 GC.heap_info
garbage-first heap   total reserved 65536K, committed 65536K, used 12037K
 region size 1024K, 2 young (2048K), 1 survivors (1024K)
```

`jstat` prints GC numbers at a fixed interval. Here it printed one line per second. `YGC` is the number of young GCs so far, and `YGCT` is their total time in seconds:

```text
$ jstat -gcutil 9637 1000 4
  S0     S1     E      O      M     CCS    YGC     YGCT  ...
     -   0.20   0.00  89.44  41.71   5.98     44     0.014
     -   0.39   0.00  97.33  41.71   5.98     51     0.017
     -   0.39   0.00  89.44  41.71   5.98     58     0.019
     -      -   0.00  89.45  41.71   5.98     65     0.021
```

The count grew by 7 every second. The GC worked all the time, but 65 young GCs took only 0.021 seconds in total.

`jstack` prints the stack of every thread. These are my two threads (shortened):

```text
"main" #3 ... waiting on condition
   java.lang.Thread.State: TIMED_WAITING (sleeping)
	at java.lang.Thread.sleepNanos0(java.base@25.0.4.1/Native Method)
	at java.lang.Thread.sleepNanos(java.base@25.0.4.1/Thread.java:509)
	at java.lang.Thread.sleep(java.base@25.0.4.1/Thread.java:540)
	at Lab.main(Lab.java:22)

"allocator" #25 ... daemon ... waiting on condition
   java.lang.Thread.State: TIMED_WAITING (sleeping)
	at java.lang.Thread.sleepNanos0(java.base@25.0.4.1/Native Method)
	...
	at Lab.pause(Lab.java:28)
	at Lab.lambda$main$0(Lab.java:16)
```

Both threads were inside `Thread.sleep` at that moment. Note the `Native Method` on the top line. I come back to it in [the native method stack section](#native-method-stack-during-a-native-call).

`jmap -histo:live` counts the live objects by class:

```text
$ jmap -histo:live 9637 | head -5
 num     #instances         #bytes  class name (module)
-------------------------------------------------------
   1:          8512        1431448  [B (java.base@25.0.4.1)
   2:          1693         224088  java.lang.Class (java.base@25.0.4.1)
   3:          8433         202392  java.lang.String (java.base@25.0.4.1)
$ jmap -histo:live 9637 | grep ' Product$'
 163:             3             48  Product
```

`[B` means `byte[]`. My three `Product` objects take 48 bytes, 16 bytes each.

The Java 25 manual pages call [`jstack`](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jstack.html), [`jmap`](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jmap.html), and [`jstat`](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jstat.html) "experimental and unsupported". The [`jcmd`](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html) page has no such note. It also covers some of their jobs: `jcmd <pid> Thread.print` prints a thread dump, and `jcmd <pid> GC.class_histogram` printed the same `Product` line as `jmap`.

## Standard library

### Classes load at first use

The standard library is in `lib/modules`. The packages from my list, `java.lang`, `java.util`, `java.io`, `java.net`, and `java.util.concurrent`, are all in one module, `java.base`.

I turned on the class loading log for a program with only two classes of my own. The JVM loaded 417 classes:

```text
$ java -Xlog:class+load=info Main | grep -c 'class,load'
417
```

These are the counts for the five packages. Each count includes only the package itself, not its subpackages:

| Package | Classes loaded |
|---|---:|
| `java.lang` | 102 |
| `java.util` | 54 |
| `java.io` | 27 |
| `java.util.concurrent` | 10 |
| `java.net` | 7 |

My code uses only `String` and `System.out` directly. `String` is in `java.lang`, and `System.out` is a `java.io.PrintStream`. The JVM loads the rest for its own work. For example, it loaded `java.net.URL` and `java.net.URI`, but my program never uses the network. I think the class loader uses them to find `Main.class` on the class path, because the log also shows a class named `jdk.internal.loader.URLClassPath$FileLoader`.

Most lines end with `source: shared objects file`. These JDK classes come from a prepared archive, called Class Data Sharing (CDS). Only my two classes come from my own folder.

### java.util.concurrent: when threads share data

In this experiment, two threads shared one `Product` with a stock of 100,000. Each thread decreased the stock 50,000 times, so the final stock should be 0. I tried three versions and ran each five times:

| Version | Final stock in five runs |
|---|---|
| `int` field and `stock--` | 47325, 47023, 45525, 46422, 45775 |
| `synchronized` method | 0, 0, 0, 0, 0 |
| `AtomicInteger.decrementAndGet()` | 0, 0, 0, 0, 0 |

I guessed that the first version would not always reach 0, because nothing locked the method. That was right. `javap` shows why. `stock--` is six instructions:

```text
0: aload_0
1: dup
2: getfield      #8    // Field stock:I
5: iconst_1
6: isub
7: putfield      #8    // Field stock:I
```

`getfield` reads the stock, and `putfield` writes the new value. Between them, another thread can read the old value. Then both threads write the same number, and one decrease is lost. `AtomicInteger`, from `java.util.concurrent.atomic`, does the read and the write as one step.

## The JVM

### java launcher: starts the JVM

`bin/java` is a program, and the JVM itself is a library next to it:

```text
$ file bin/java lib/server/libjvm.dylib
bin/java:                Mach-O 64-bit executable arm64
lib/server/libjvm.dylib: Mach-O 64-bit dynamically linked shared library arm64
```

`java Main` takes a class name, not a file name, so I don't write `.class`. The launcher starts the JVM, and the JVM finds `Main` and calls `main`.

### Class loader: at a class's first use

This is the program for the class loader experiment:

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("main start");
        System.out.println(String.class.getClassLoader());
        System.out.println(Main.class.getClassLoader());
        Product product1 = new Product();
        Product product2 = new Product();
        Product product3 = new Product();
        System.out.println("main end");
    }
}

class Product {
    static {
        System.out.println("Product class initialized");
    }

    Product() {
        System.out.println("Product object created");
    }
}
```

I guessed that the `static` block would run first, before `main start`. It didn't. I turned on the logs for loading and initialization and kept only the lines about `Product` and `main`:

```text
$ java -Xlog:class+load=info,class+init=info Main
main start
[0.018s][info][class,load] Product source: file:.../step2/
[0.018s][info][class,init] 304 Initializing 'Product' (0x000003fc01040210) by thread "main"
Product class initialized
Product object created
Product object created
Product object created
main end
```

The JVM loaded `Product` after `main start`, at the first `new Product()`. It ran the `static` block once and the constructor three times.

Then I changed what `main` does with `Product` and ran it again:

| What `main` does with `Product` | Loaded | `static` block | Constructor |
|---|---|---|---|
| `new Product()` three times | once | once | three times |
| Prints `Product.class` only | once | never | never |
| Nothing | never | never | never |

So loading and initialization are two separate moments. A class can load without running its `static` block. If the code never uses a class, the JVM doesn't even load it, even though `Product.class` is on disk.

The two other lines printed the class loaders:

```text
null
jdk.internal.loader.ClassLoaders$AppClassLoader@7a8c5397
```

`Main` came from the application class loader. `String` printed `null`, because a core class like `String` comes from the bootstrap class loader. That loader is part of the JVM itself, so Java has no object for it.

### Heap: at every new

In the next experiment, I made two variables, `a` and `b`, and tried two ways to set `b`:

```java
Product a = new Product();    // stock starts at 100
Product b = a;                // A: the same object
// Product b = new Product(); // B: a second object

a.decreaseStock();
System.out.println(a.stock);
System.out.println(b.stock);
```

Version A printed `99` and `99`. Version B printed `99` and `100`. This is the memory just before the two `println` calls:

```text
A: Product b = a;                   B: Product b = new Product();

Stack (main frame)   Heap           Stack (main frame)   Heap
  a ──┐                               a ──────▶ Product { stock = 99 }
      ├──▶ Product { stock = 99 }     b ──────▶ Product { stock = 100 }
  b ──┘
```

Each `new` makes an object in the heap. The variables live in the stack and hold only references. In A, `b = a` copies the reference, so `a == b` printed `true`. In B, it printed `false`.

The heap is large from the start. Native Memory Tracking (NMT) showed this line at the end of the run:

```text
-                 Java Heap (reserved=6442450944, committed=406847488)
```

The JVM reserved 6 GiB of address space for the heap and made 388 MiB of it ready to use. These numbers don't show how much my objects used.

### JVM stack: at every method call

For the stack, I wrote four methods that call each other: `main()` → `first()` → `second()` → `third()`. My first run printed nothing: `first()` and `second()` didn't call the next method yet. After I added the calls, these were the last two methods:

```java
static void second() {
    int b = 20;
    third();
    Thread.dumpStack();
}

static void third() {
    int c = 30;
    Thread.dumpStack();
}
```

`Thread.dumpStack()` printed the stack twice:

```text
java.lang.Exception: Stack trace
	at java.base/java.lang.Thread.dumpStack(Thread.java:2018)
	at Main.third(Main.java:20)
	at Main.second(Main.java:14)
	at Main.first(Main.java:9)
	at Main.main(Main.java:4)
java.lang.Exception: Stack trace
	at java.base/java.lang.Thread.dumpStack(Thread.java:2018)
	at Main.second(Main.java:15)
	at Main.first(Main.java:9)
	at Main.main(Main.java:4)
```

Each line is a frame, one per method call that hasn't finished yet. In the second trace, the `third()` frame is gone, because `third()` had returned. `second()` continued from line 15, not from its first line. The word `Exception` doesn't mean an error here. Line 2018 of `Thread.java` creates an exception only to print the stack, and the program goes on.

Each thread gets its own stack. The JVM log showed a 2060K stack for the `main` thread. With `-Xss4m`, it showed 4108K.

### Method area: when a class loads

The [JVM specification (§2.5.4)](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html#jvms-2.5.4) says the method area "stores per-class structures such as the run-time constant pool, field and method data, and the code for methods and constructors". HotSpot keeps this class data in an area called Metaspace. NMT showed it in the same run:

```text
-                 Metaspace (reserved=67121136, committed=208880)
```

In version B of the heap experiment, there were two `Product` objects. The loading log still showed `Product source:` only once. Two objects went to the heap, and one class went to the method area.

### PC register: at every instruction

I can't print the program counter (PC) register. The [specification (§2.5.1)](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html#jvms-2.5.1) says that, for a Java method, it "contains the address of the Java Virtual Machine instruction currently being executed". The numbers on the left of `javap -c` are the places of those instructions in a method. This is `second()` from the stack experiment:

```text
static void second();
  Code:
     0: bipush        20
     2: istore_0
     3: invokestatic  #15    // Method third:()V
     6: invokestatic  #18    // Method java/lang/Thread.dumpStack:()V
     9: return
```

Instruction 3 calls `third()`. When `third()` returned, `second()` went on at instruction 6, which is line 15 in the source. That matches the second stack trace above. Each thread has its own PC, like its own stack.

### Native method stack: during a native call

A native method is written in another language, such as C. The [specification (§2.5.6)](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html#jvms-2.5.6) says a JVM may use conventional "C stacks" for them. I saw a native method in the `jstack` output: `Thread.sleep` calls `Thread.sleepNanos0`, marked `Native Method`. While a thread runs a method like this, the PC register has no defined value, according to the same section.

### Interpreter and JIT compiler

`java -version` prints which mode the JVM uses:

```text
$ java -version 2>&1 | tail -1
OpenJDK 64-Bit Server VM Temurin-25.0.4.1+1 (build 25.0.4.1+1-LTS, mixed mode, sharing)
$ java -Xint -version 2>&1 | tail -1
OpenJDK 64-Bit Server VM Temurin-25.0.4.1+1 (build 25.0.4.1+1-LTS, interpreted mode, sharing)
```

The [java manual](https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html) describes the default mode (`-Xmixed`) like this: it "executes all bytecode by the interpreter except for hot methods, which are compiled to native code". `-Xint` turns the compiling off.

To see a method get hot, I ran the `AtomicInteger` program with `-XX:+PrintCompilation`. The first column is the time in milliseconds since the start:

```text
$ java -XX:+PrintCompilation Main | grep -E 'Product::decreaseStock|lambda\$main'
14   31       3       Product::decreaseStock (9 bytes)
15   35       4       Product::decreaseStock (9 bytes)
15   31       3       Product::decreaseStock (9 bytes)   made not entrant: not used
17   36 %     3       Main::lambda$main$0 @ 2 (19 bytes)
17   37       3       Main::lambda$main$0 (19 bytes)
```

The just-in-time (JIT) compiler compiled `decreaseStock` at 14 ms, at level 3. One millisecond later, it compiled the method again at level 4, the most optimized level. Then the JVM stopped using the level 3 version ("made not entrant"). The `%` marks an on-stack replacement: the JIT compiled the loop while the loop was still running. In the whole run, the JIT compiled only about 30 different methods. The interpreter ran the rest.

### Garbage collector: when heap use reaches a limit

The GC experiment makes 1,000 arrays of 1 MiB each, in a heap of only 64 MiB:

```java
static volatile byte[] data;

public static void main(String[] args) {
    for (int i = 0; i < 1_000; i++) {
        data = new byte[1024 * 1024];
    }

    System.out.println("done");
}
```

That is 1,000 MiB in total. I guessed that it would not throw an `OutOfMemoryError`, and it didn't. Each new array replaces the old one in `data`, so nothing can reach the old array anymore. These are the first lines of the GC log:

```text
$ java -Xms64m -Xmx64m -Xlog:gc Main
[0.003s][info][gc] Using G1
[0.015s][info][gc] GC(0) Pause Young (Concurrent Start) (G1 Humongous Allocation) 28M->3M(64M) 0.337ms
[0.015s][info][gc] GC(1) Concurrent Undo Cycle
[0.015s][info][gc] GC(1) Concurrent Undo Cycle 0.274ms
[0.016s][info][gc] GC(2) Pause Young (Concurrent Start) (G1 Humongous Allocation) 27M->3M(64M) 0.187ms
...
done
```

- `Using G1`: without an option, the JVM chose the G1 collector.
- `28M->3M(64M)`: the heap had 28 MiB in use before the GC and 3 MiB after. The heap size was 64 MiB.
- `0.337ms`: my program stopped for this long.

The GC didn't run at every `new`. It ran when heap use reached a limit, before the heap was full: 83 young pauses for 1,000 arrays. In the first GC, that was at 28 of 64 MiB. G1 [checks this limit](https://docs.oracle.com/en/java/javase/25/gctuning/garbage-first-g1-garbage-collector1.html) each time it allocates a very big ("humongous") object. With more logging, the first GC found 13 big arrays and freed 12. The one it kept was the array that `data` still pointed to.

Why "Humongous"? G1 splits this heap into 64 regions of 1 MiB. With its 16-byte header, each array is 1,048,592 bytes. That is more than half a region, so G1 treats it as a humongous object. It is also 16 bytes too big for one region, so each array takes two regions. The detailed log showed `Humongous regions: 26->2` for the first GC: 13 arrays used 26 regions, and the last array kept 2.

My JDK has six collectors, and I started the JVM once with each:

| Option | First log line |
|---|---|
| `-XX:+UseSerialGC` | `Using Serial` |
| `-XX:+UseParallelGC` | `Using Parallel` |
| `-XX:+UseG1GC` | `Using G1` |
| `-XX:+UseZGC` | `Using The Z Garbage Collector` |
| `-XX:+UseShenandoahGC` | `Using Shenandoah` |
| `-XX:+UnlockExperimentalVMOptions -XX:+UseEpsilonGC` | `Using Epsilon` |

All six started on my Mac. Epsilon is an experimental collector that never frees memory. I only checked that each one starts. I haven't compared them on the same program yet.

### JNI: when Java calls C

The Java Native Interface (JNI) lets Java call code in another language. This is what the `include` folder is for. I wrote a Java class with one native method:

```java
public class Calc {
    static {
        System.loadLibrary("calc");
    }

    static native int add(int a, int b);

    public static void main(String[] args) {
        System.out.println(add(2, 3));
    }
}
```

`javac -h .` compiles the class and also writes a C header, `Calc.h`, with the name of the C function the JVM will look for. I wrote that function in C:

```c
#include "Calc.h"

JNIEXPORT jint JNICALL Java_Calc_add(JNIEnv *env, jclass cls, jint a, jint b) {
    return a + b;
}
```

Then I compiled the C code with the headers from `include` and ran the class:

```text
$ JH=$(/usr/libexec/java_home -v 25)
$ javac -h . Calc.java
$ clang -shared -I"$JH/include" -I"$JH/include/darwin" -o libcalc.dylib calc.c
$ java -Djava.library.path=. Calc
WARNING: A restricted method in java.lang.System has been called
WARNING: java.lang.System::loadLibrary has been called by Calc in an unnamed module (file:.../jni/)
WARNING: Use --enable-native-access=ALL-UNNAMED to avoid a warning for callers in this module
WARNING: Restricted methods will be blocked in a future release unless native access is enabled

5
```

It printed `5`, with a warning: `loadLibrary` is a restricted method in Java 25. With `--enable-native-access=ALL-UNNAMED`, the warning went away. With the logs on, I saw when the library loads:

```text
$ java --enable-native-access=ALL-UNNAMED -Djava.library.path=. -Xlog:library=info,class+init=info Calc
[0.015s][info][class,init] 308 Initializing 'Calc' (0x000001f001040000) by thread "main"
...
[0.016s][info][library   ] Loaded library ./libcalc.dylib, handle 0x000000006deaabf0
5
```

The library loaded during the initialization of `Calc`, because `loadLibrary` is in the `static` block. `javap -v` shows the flags `ACC_STATIC, ACC_NATIVE` for `add`. The method has no bytecode, so the C code runs instead.

## Questions I still have

- If I run the array program with Serial, Parallel, and G1, will they pause the same number of times?
- If I keep every array in an `ArrayList<byte[]>`, when does the 64 MiB heap run out?
- When does the heap grow if `-Xms` and `-Xmx` are different?

The collector comparison is my next experiment. Thanks for reading.
