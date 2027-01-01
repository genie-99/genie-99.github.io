---
title: "What a bit mask is in C"
pubDate: 2027-01-01
tags: [cs]
---

A bit mask is a value that chooses which bits to work on. The bits I want are 1 in the mask, and the other bits are 0.

It matters in embedded C because one register often holds the state of many pins. A **pin** is one electrical contact on a microcontroller (MCU), and a **port** is a group of pins. In a port's input or output register, one bit usually stands for one pin. With a mask, I can read or change one pin and leave the others alone.

## Why I need to work with bits

- **Each bit can have its own job.** One register can control an LED with bit 0 and a motor signal with bit 2. If I write `0` to the whole register to turn off the LED, the motor signal changes too.
- **C usually can't write one bit alone.** Each memory address points to a byte, not a bit. So the program reads the whole value, changes one bit with a mask, and writes the whole value back. This is called **read-modify-write**, and `a |= (1 << 2);` does it in one line.
- **Datasheets describe hardware bit by bit.** They say which bit turns a feature on, and I have to turn that into code.

## Reading one bit

```c
b = (a >> 2) & 0x01;   // the value of bit 2
```

Bit numbers start at 0 from the right. `a >> 2` moves bit 2 to the right end, and `& 0x01` keeps only that bit. The result is 0 or 1. For an input pin, this shows if the voltage is low or high.

## Setting a bit

To set a bit means to make it 1. This code sets bit 6 of `a` and stores the result in `b`:

```c
unsigned char a = 0x01;
unsigned char b = a | (1 << 6);   // 0x41
```

```text
a         0000 0001
1 << 6    0100 0000   the mask
b         0100 0001
```

The other bits stay the same, and `a` does not change. An `unsigned char` usually has 8 bits and holds values from 0 to 255, so it fits one byte of data.

## One mask, four operations

Here, `mask` is `(1 << 6)`:

| Code | What it does to bit 6 |
|---|---|
| `a \| mask` | Sets it to 1 |
| `a & ~mask` | Clears it to 0 |
| `a ^ mask` | Flips it |
| `a & mask` | Keeps it and makes all other bits 0 |

## Masks for more than one bit

`0x01`, `0x03`, `0x07`, and `0x0F` have one, two, three, and four 1s from the right. The mask decides how many bits, and the shift decides where they start:

```c
c = (0x03 << 3) | a;     // set 2 bits, starting at bit 3
c = a & ~(0x03 << 3);    // clear the same 2 bits
c = (a >> 3) & 0x03;     // read the same 2 bits
```

To clear bits, I need `&` with the flipped mask. If `a` is `0x39`, the result is `0x21`:

```text
a                0011 1001
~(0x03 << 3)     1110 0111   only bits 3 and 4 are 0
a & ~(0x03 << 3) 0010 0001
```

With `|` instead of `&`, the result would be `0xFF`, because `|` can only turn bits on.

The same operations work on 8-bit and 32-bit MCUs. Only the size of the register and its type change.
