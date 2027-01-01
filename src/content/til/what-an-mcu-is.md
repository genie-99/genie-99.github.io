---
title: "What an MCU is"
pubDate: 2027-01-01
tags: [cs]
---

A microcontroller unit (MCU) is a small chip that runs a program inside an electronic product. It has a CPU, memory, and input and output features on one chip.

It matters because the MCU is where embedded C code runs. The pins, registers, and [bit masks](/til/what-a-bit-mask-is-in-c/) I am studying are used to control it.

## What it does in a product

For example, the MCU in a rice cooker can repeat these steps:

1. Check if the cook button is pressed.
2. Read the temperature sensor.
3. Turn the heater on if the temperature is low, and off if it is high.

A developer writes these steps in code and stores the program in the MCU. When the power is on, the MCU runs it.

## What is inside

| Part | What it does |
|---|---|
| CPU | Runs the instructions of the program |
| Flash memory | Stores the program, even when the power is off |
| RAM | Holds the values of variables while the program runs |
| Input and output | Exchanges signals with buttons, sensors, and other devices through pins |

## How it differs from a laptop

| | Laptop | MCU |
|---|---|---|
| Programs | Runs many, such as a browser and an editor | Usually runs one program for one product |
| Parts | CPU, RAM, and storage are usually separate | CPU, memory, and input and output are on one chip |
| Memory | Gigabytes | Often kilobytes, up to a few megabytes |

Two examples are the STM32 family and the ATmega328P, which is on the Arduino Uno R3 board. The ATmega328P has 32 KB of flash memory and 2 KB of RAM.
