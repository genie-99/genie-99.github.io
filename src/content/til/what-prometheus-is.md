---
title: "What Prometheus is"
pubDate: 2026-12-30
tags: [prometheus]
---

Prometheus is a monitoring tool. It visits specific addresses at a regular interval, collects numbers about the systems there, and stores them with the time.

It matters because one number only shows the state right now. With numbers saved over time, I can see when something changed.

## How it collects data

Prometheus uses a **pull** model: it requests the data itself, instead of waiting for each system to send it. Each time it collects data like this, it is called a **scrape**.

The addresses and the interval are in `prometheus.yml`:

```yaml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: my-app
    static_configs:
      - targets: ["localhost:8000"]
```

With this file, Prometheus requests `http://localhost:8000/metrics` every 15 seconds. The official getting started example also uses 15 seconds, but if I don't set an interval, the default is one minute.

## What an exporter is

An **exporter** is a program that gets data from a system and shows it in a format Prometheus can read. It works as a small web server, usually with the data at `/metrics`.

I can write one in Python, but it can be in other languages too, such as Go. An application can also show its own metrics without a separate exporter.

## How to read a metric

The data that Prometheus collects is called **metrics**. One line looks like this:

```text
app_memory_usage_bytes{app="my-app"} 52428800
```

| Part | Example | Question it answers |
|---|---|---|
| Name | `app_memory_usage_bytes` | What is measured? |
| Label | `app="my-app"` | Whose data is it? |
| Value | `52428800` | What is the state now? |

So this line means that `my-app` is using 52,428,800 bytes (50 MiB) of memory now. Prometheus saves the value with the time of the scrape.
