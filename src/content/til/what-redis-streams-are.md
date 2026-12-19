---
title: "What Redis Streams are"
pubDate: 2026-12-19
tags: [redis]
---

A Redis Stream is a data type that works like a log. Each new message goes to the end and gets an ID based on the time.

It matters because the messages stay in Redis after they are sent. If a server is down when a message arrives, it can still read the message later.

## Pub/Sub and Streams

| | Pub/Sub | Stream |
|---|---|---|
| Does Redis keep the message? | No | Yes, until it is deleted or trimmed |
| What if the reader is offline? | It misses the message | It can read the message later |
| Who gets the message? | Every subscriber | Every reader, or one consumer in each group |

## Consumer groups

A consumer group lets several workers share one stream. Each new message goes to only one consumer in the group. Here are two workers in `redis-cli`:

```sh
XADD chats * user kim text hello     # add a message (* means Redis makes the ID)
XADD chats * user lee text hi

XGROUP CREATE chats checkers 0       # make a group that reads from the start

XREADGROUP GROUP checkers worker-1 COUNT 1 STREAMS chats >   # worker-1 gets "hello"
XREADGROUP GROUP checkers worker-2 COUNT 1 STREAMS chats >   # worker-2 gets "hi"

XACK chats checkers <ID of "hello">  # worker-1 is done
```

Now "hi" is still pending, because `worker-2` did not send `XACK`. If `worker-2` dies, `worker-1` can take the message with `XAUTOCLAIM`.

`XACK` does not delete the message from the stream. To limit the length, add `MAXLEN` to `XADD`.

## In my chat project

Our team project KIFT uses both:

- **Pub/Sub** sends each chat to every server, because every server has users who need to see it.
- **A Stream** holds the chats that AI needs to check. Each chat needs only one check, so it goes to one worker.

If the AI request fails, the worker does not send `XACK`. The chat stays pending, and a worker checks it again later. I wrote more about this in [my post on chat moderation](/blog/chat-ai-moderation-the-classifier-step-by-step/).

## Questions I still have

- How do I choose the right number of workers for one stream?
