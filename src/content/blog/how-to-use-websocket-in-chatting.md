---
title: "How to use WebSocket for chat"
description: "How the KIFT chat server uses WebSocket, STOMP, and Redis in Spring Boot: the config, the path of one message, and what changes with more than one server."
pubDate: 2026-12-12
tags: [cs]
heroImage: ../../assets/blog/how-to-use-websocket-in-chatting/yu-kato-q9rSwpv5mFk-unsplash.jpg
heroAlt: "Lit-up SEOUL letters and lantern figures in traditional Korean clothes at night"
heroCredit: "Yu Kato"
heroCreditUrl: "https://unsplash.com/@yukato?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText"
heroSource: "Unsplash"
heroSourceUrl: "https://unsplash.com/photos/q9rSwpv5mFk?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText"
---

In our team project KIFT, I worked on the chat server. It uses WebSocket with STOMP in Spring Boot, and Redis to share messages between servers. In this post, I explain the config file part by part, follow one message from start to end, and look at what changes when there is more than one server.

## Chat in KIFT

KIFT sells gift cards for 1,000 won, in limited numbers, at an event that opens at a set time. Users talk in one public chat room. Anyone can read the chat, but only logged-in users can send messages.

The chat runs as its own Spring Boot app, `server-chat`, on port 8081.

## How polling works

Plain HTTP works in one direction: the client asks, and the server answers. The server cannot start the conversation. So how does a client find out that someone sent a new message?

The simplest way is polling. The client sends a request every few seconds and asks, "Is there anything new?" Each poll is a new HTTP request. If nothing has changed, the server sends back an empty answer.

HTTP keep-alive lets the client reuse the same TCP connection, so a poll does not always open a new connection. However, every poll is still a full request with headers, and the server has to handle each one.

Long polling is a variation. The server holds the request until there is something new, or until a timeout. Then the client sends the next request right away.

I have used polling before. In KIFT's payment flow, we first used polling to check whether a payment was done, and later moved to a webhook. I wrote about that in [What are webhooks in payments](/til/webhooks-in-payments/).

## Why polling breaks for chat

With polling, the interval is the problem. A short interval sends many requests, and most of them come back empty. A long interval means that messages arrive late. In a chat, people expect a message to appear as soon as it is sent.

WebSocket removes this trade-off.

## What WebSocket is

WebSocket keeps one connection open between the client and the server. Both sides can send a message at any time, so the server can push a new message the moment it arrives.

The connection starts as a normal HTTP request. The client asks the server to upgrade the connection with an `Upgrade: websocket` header. If the server agrees, it answers `101 Switching Protocols`. From then on, both sides talk over WebSocket on the same connection. This first step is called the handshake.

Here is the difference in one picture:

![Polling: the client asks "Anything new?" again and again and usually gets nothing back. WebSocket: one handshake (Upgrade, then 101 Switching Protocols), then one open connection where both sides send messages at any time.](../../assets/blog/how-to-use-websocket-in-chatting/websocket-polling-vs-websocket.png)

In KIFT, clients open this connection at `/ws/chat`.

## WebSocketConfig, part by part

Here is the whole config file first. I translated the comments into English:

```java
@Configuration
@EnableWebSocketMessageBroker
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final StompAuthChannelInterceptor stompAuthChannelInterceptor;

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // Deliver messages for /topic and /queue to their subscribers
        registry.enableSimpleBroker("/topic", "/queue");
        // Send messages for /app to controller methods
        registry.setApplicationDestinationPrefixes("/app");
        // Keep the order of messages sent to the same client session
        registry.setPreservePublishOrder(true);
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // The address where clients open the WebSocket connection
        registry.addEndpoint("/ws/chat");
        // Handle messages from the same session in the order they arrive
        registry.setPreserveReceiveOrder(true);
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        // Check STOMP frames from clients (token on CONNECT, destinations on SEND and SUBSCRIBE)
        registration.interceptors(stompAuthChannelInterceptor);
    }
}
```

Now let's look at each part.

### The annotations

`@Configuration` tells Spring that this class holds settings. `@EnableWebSocketMessageBroker` turns on WebSocket messaging with STOMP.

STOMP is a simple text protocol that runs on top of WebSocket. WebSocket itself only moves frames; it does not say what a message means or where it should go. STOMP adds commands such as `CONNECT`, `SUBSCRIBE`, and `SEND`, and a destination for each message, like `/topic/chat`. Because of this, Spring can route a message to a controller method, the same way it routes an HTTP request.

### configureMessageBroker

This method decides where messages go. Two kinds of prefixes matter:

- `/app`: a message sent here goes to a controller method with `@MessageMapping`. A client sends a chat message to `/app/chat/send`.
- `/topic` and `/queue`: a message sent here goes to the simple broker. The broker keeps a list of subscriptions in memory and delivers the message to every subscriber. Clients subscribe to `/topic/chat` to read the chat.

`setPreservePublishOrder(true)` is about message order. I explain it in [Keeping messages in order](#keeping-messages-in-order).

### registerStompEndpoints

`addEndpoint("/ws/chat")` sets the address where clients open the WebSocket connection. `setPreserveReceiveOrder(true)` is also about order, and I explain it in the same section.

There is no origin setting here, and that raised a question for me. According to the [Spring docs](https://docs.spring.io/spring-framework/reference/web/websocket/server.html), WebSocket accepts only same-origin requests by default. Our test page, `chat-test.html`, is served by the chat server itself, so it is on the same origin.

The KIFT front end is different. Its dev server runs on `localhost:5173`, and it connects to `ws://127.0.0.1:8081/ws/chat`, which is a different origin. A handshake with `Origin: http://localhost:5173` gets a `403` response from the chat server. A handshake without an `Origin` header, like the one `curl` sends, gets `101`, because this check is designed for browsers.

I'm still studying how CORS relates to WebSocket. I wrote about CORS for normal HTTP requests in [What CORS is](/til/what-cors-is/).

### configureClientInboundChannel

Every STOMP frame from a client goes through the client inbound channel. This method adds `StompAuthChannelInterceptor` to that channel, so Spring checks each frame before it handles it. The next section shows what the interceptor checks.

## Who can connect

The interceptor looks at the STOMP command of each frame:

```java
switch (accessor.getCommand()) {
    case CONNECT, STOMP -> authenticate(accessor);
    case SEND -> requireDestination(accessor, "/app/chat/send");
    case SUBSCRIBE -> requireDestination(accessor, "/topic/chat",
            ChatVisibilityEvent.DESTINATION, "/user/queue/errors");
    default -> {
    }
}
```

- `CONNECT`: if the frame has an `Authorization: Bearer` token, the interceptor checks it and binds the user to the session. Without a token, the user joins as a read-only guest. A wrong token is rejected.
- `SEND`: the only allowed destination is `/app/chat/send`.
- `SUBSCRIBE`: a client can subscribe only to the public chat (`/topic/chat`), chat events (`/topic/chat/events`), and its own errors (`/user/queue/errors`).

If the interceptor throws an exception, the client gets a STOMP `ERROR` frame and the connection closes. The token is checked only once, on `CONNECT`, but the connection can stay open after the token expires. For that reason, `ChatController` checks the expiry again on every `SEND`. This way, it can report the problem as an error message instead of closing the connection.

## One message, start to end

Here is the whole flow in one picture:

![The path of one chat message: browser A sends to /app/chat/send, the chat server passes it through the interceptor, ChatController, and ChatService, which saves it and publishes it to the Redis channel chat:broadcast. ChatRedisSubscriber on chat server 1 and chat server 2 receives it and sends it to /topic/chat, so browsers A and B both get it. The numbers match the steps below.](../../assets/blog/how-to-use-websocket-in-chatting/websocket-message-flow.png)

Step by step:

1. The browser opens a connection to `/ws/chat` and sends `CONNECT` with a Bearer token.
2. It subscribes to `/topic/chat` for messages and to `/user/queue/errors` for its own errors.
3. The user types a message, and the browser sends it to `/app/chat/send`.
4. The interceptor checks that this destination is allowed.
5. `ChatController` checks that the user is logged in and that the token has not expired.
6. `ChatService` checks that the user is allowed to chat, and checks the rate limit.
7. The message is saved in Redis and published to the Redis channel `chat:broadcast`.
8. `ChatRedisSubscriber` on every chat server receives the message.
9. Each server sends it to `/topic/chat`, and its simple broker delivers it to the browsers connected to that server.

This is `ChatService`, slightly shortened:

```java
public void sendMessage(Long userId, ChatMessageRequest request) {
    UserEntity user = sanctions.requireEligibleSender(userId);
    ChatMessage message = new ChatMessage(UUID.randomUUID().toString(), userId,
            user.getNickname(), user.getRole(), request.getContent(), LocalDateTime.now(clock));

    if (user.getRole() != UserRole.ADMIN
            && rateLimiter.check(userId, message.chatId()) == ChatRateLimiter.Decision.BLOCKED) {
        message = sanctions.handleSpam(message);
    }
    chatHistoryRepository.saveAndPublish(message);
}
```

Note that the service does not send the message to any browser. It only saves and publishes it. Even the server that received the message waits for it to come back from Redis, and then sends it with one line in `ChatRedisSubscriber`:

```java
messagingTemplate.convertAndSend("/topic/chat", response);
```

If something goes wrong, for example the input is not valid, the error goes only to that user at `/user/queue/errors`. When a browser connects or reconnects, it loads recent messages from an HTTP API, `GET /api/v1/chats`.

## Why Redis is here

Spring's simple broker keeps subscriptions in the memory of one server. The [Spring docs](https://docs.spring.io/spring-framework/reference/web/websocket/stomp/configuration-performance.html) say that you cannot use it with multiple application instances.

Here is why. User A is connected to server 1, and user B is connected to server 2. A sends a message to server 1. Server 1's simple broker knows only its own subscribers, so B never sees the message.

Redis Pub/Sub solves this. Every chat server subscribes to the Redis channel `chat:broadcast`. When a server gets a new message, it publishes the message to Redis. Redis sends it to all chat servers, and each server delivers it to its own subscribers.

![User A sends a message to server 1. Server 1 publishes it to the Redis channel chat:broadcast. Redis sends it to server 1 and server 2, which deliver it to user A and user B.](../../assets/blog/how-to-use-websocket-in-chatting/websocket-redis-fanout.png)

I added Redis Pub/Sub on December 2 (`afaec96`) and tested chat across multiple servers on the same day (`83e5e19`).

Here is what it looks like. Two chat servers run on ports 8081 and 8082 and share one Redis. Browser A is connected to server 1, and browser B is connected to server 2. A message sent on one server appears on both:

![The KIFT chat test page (its labels are in Korean) open in two browsers. Browser A is connected to chat server 1 on port 8081, and browser B to chat server 2 on port 8082. Both show the same three messages from Mina and Joon.](../../assets/blog/how-to-use-websocket-in-chatting/websocket-two-servers-chat.png)

Saving and publishing happen in one Lua script:

```lua
redis.call('RPUSH', KEYS[1], ARGV[1])
redis.call('LTRIM', KEYS[1], -tonumber(ARGV[2]), -1)

local result = redis.pcall('PUBLISH', ARGV[3], ARGV[4])
if type(result) == 'table' and result.err then
    return -1
end
return result
```

`RPUSH` adds the message to the end of the history list. `LTRIM` keeps only the newest messages and drops the rest. `PUBLISH` sends the message to the channel and returns the number of subscribers that received it. I explain why the two steps are in one script in the next section.

Redis does a few other jobs in the chat server too: it stores the chat history, counts messages for the rate limit, and remembers which messages are hidden.

## Thinking about scale

Running more than one server is the first step toward scale, and Redis Pub/Sub handles it. However, more servers raised other questions: message order, limits, and failures.

### Keeping messages in order

Order can break in two places.

The first place is inside one server. Spring handles STOMP messages on thread pools. According to the [Spring docs](https://docs.spring.io/spring-framework/reference/web/websocket/stomp/ordered-messages.html), this means that messages can be handled in a different order from the order they arrived in. `setPreservePublishOrder(true)` keeps the order of messages sent to a session, and `setPreserveReceiveOrder(true)` keeps the order of messages received from a session. I added the first one on December 3 (`c3a2fec`) and the second one on December 8 (`2db920c`).

The second place is between servers. Before December 3, `ChatService` saved a message and then published it, in two separate calls. With two servers, these calls could mix. Server 1 could save message A, server 2 could save and publish message B, and then server 1 could publish A. The history would say A, then B, but live users would see B, then A.

In `c3a2fec`, I removed the separate publisher class and moved both steps into the Lua script above. Redis runs a script as one step, so no other command can run in the middle. As a result, the order in the history and the order of publishing are the same.

On the receiving side, the Redis listener runs on a single thread (a pool size of 1). Each server handles the messages from Redis one by one, in the order Redis sent them.

### Limits on size and speed

These numbers come from `application.yaml`:

```yaml
chat:
  history:
    max-size: 200
    fetch-size: 30
    max-age-hours: 24
  rate-limit:
    window: 5s
    max-messages: 10
```

- Redis keeps the newest 200 messages in the history.
- The history API returns up to 30 recent messages, and only messages from the last 24 hours.
- A user can send up to 10 messages in 5 seconds. A message over the limit is not sent, and the user gets a spam warning. Admins skip this limit.

### What I haven't solved

- **A lost Redis connection**: if the Redis subscription drops, the listener tries to reconnect every 5 seconds. Redis Pub/Sub does not keep messages, so messages published during that gap never reach the users on that server.
- **Saved but not delivered**: if `PUBLISH` reaches 0 subscribers, the code throws `ChatPublishException`. However, `RPUSH` has already run, so the message stays in the history even though nobody saw it live.
- **One Redis**: every message goes through Redis. If Redis is down, nobody can send a message.
- **The simple broker**: each server still uses its own in-memory broker. The Spring docs suggest a full broker, such as RabbitMQ, through a "broker relay" for this case. I haven't tried it yet.
- **One listener thread**: it keeps the order, but it may become a bottleneck under heavy traffic.

Thanks for reading. If you have run WebSocket chat on more than one server, I would like to hear how you kept the order.

## Questions I still have

1. Does CORS apply to WebSocket, or does the server only check the `Origin` header?
2. The chat server rejects the KIFT front end's origin (`localhost:5173`) with a `403`. Should I allow that origin on the endpoint, or put both behind one origin with a proxy?
3. When a message is saved but no server receives it, should I remove it from the history or publish it again?
