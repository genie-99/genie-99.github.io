---
title: "Kift: a real-time ticketing and chat service"
description: "Limited gift vouchers for 1,000 won, sold first come, first served, with live chat. Built by a team of three. I worked on payments, AI chat moderation, and the frontend. Finished."
pubDate: 2026-12-24
updatedDate: 2026-12-29
heroImage: ../../assets/projects/kift/kift-home.png
heroAlt: "The Kift home screen from our slides, with sample data in Korean: a strawberry latte voucher for 1,000 won, a countdown, a red buy button, a list of events, and the public chat on the right."
stack: ["Spring Boot", "Vue"]
repo: "https://github.com/1kift/backend"
heroCaption: "The home screen: a voucher for 1,000 won, a countdown to the end of the event, and the public chat. The app is in Korean."
highlight:
  text: "One AI check of 50 chat messages took about 3.4 seconds (p95), too slow for live chat. So the server sends each message first, and the AI checks it afterward."
  section: ai-was-too-slow-to-check-chat-before-sending
featured: true
---

Kift sells mobile gift vouchers for 1,000 won each, in limited numbers, at events that open at a set time.
Three of us built it between November 30 and December 23, 2026. I worked mainly on payments, AI chat moderation,
and the frontend. The project is finished, and its server is now off.

This page starts with the whole service, then covers my parts, and ends with our presentation.

## How Kift works

This is one event, from start to end:

```text
Before     An admin registers an event with a limited stock.
           Users wait in the public chat. Anyone can read it,
           and members can write.

Open       A buy button appears at a random position on the screen.
           Click -> the server takes one item from the stock
           and creates an order (PENDING).

1 minute   Checkout -> the PortOne payment window -> the user pays.
           The server asks PortOne for the result.
             paid in time   -> order PAID
             paid too late  -> automatic refund
             not paid       -> order EXPIRED, item back on sale

After      The admin sends the voucher to the buyer by text message.
```

Taking the stock and saving the order happen in one database transaction. If one fails, both are undone. Each account
can hold only one valid order per event.

### Who does what

This use-case diagram shows what each person and each outside service does. Members can also do what visitors do.

![Use-case diagram of Kift. Visitors sign up, log in, browse events, and read the chat. Members send messages, order, pay, and view their orders. Admins manage products and events, search members, and moderate the chat. Claude finds and masks abuse. PortOne takes part in payment, verification, and refunds.](../../assets/projects/kift/kift-use-cases.png)

### Architecture

![Architecture of Kift. The browser reaches Nginx on an Amazon EC2 server. Nginx sends REST requests to the shop server and chat traffic to the chat server. Both servers use MySQL. The chat server also uses Redis and Claude, and the shop server uses PortOne.](../../assets/projects/kift/kift-architecture.png)

The system has these parts:

| Part | What it does | Built with |
|---|---|---|
| [Frontend](https://github.com/1kift/frontend) | Event, checkout, chat, and admin screens | Vue |
| [Shop server](https://github.com/1kift/backend) | Members, products, events, orders, payments | Spring Boot, MySQL |
| Chat server | Live chat, spam limits, AI moderation | Spring Boot, WebSocket (STOMP), Redis |
| Outside services | Payments, and AI that reads chat | PortOne, Claude Haiku 5.5 |

### Database

![Entity-relationship diagram of the eight Kift tables: product, event, orders, payment, user, refresh_token, chat, and chat_sanction. A product has many events, an event has many orders, and an order has many payments. A user has many orders, payments, refresh tokens, and chat messages. A chat message has many sanctions.](../../assets/projects/kift/kift-erd.png)

One order can have several payments, because a user can try again after a failed one. The `chat` table keeps only
messages that are evidence for a warning or a ban. Other messages stay in Redis. FK marks a column that points to
another table by ID; the database itself does not declare foreign keys. Every table also has four columns for who
created or changed a row, and when.

My teammates built most of the ordering code, the base chat server, and the deployment.

## What I built

### Payments

I wrote the payment code on the server ([#28](https://github.com/1kift/backend/pull/28),
[#58](https://github.com/1kift/backend/pull/58)). After a payment, two requests can arrive at almost the same time:
one from the browser and one from PortOne, called a [webhook](/til/webhooks-in-payments/).

The server trusts neither. It locks the payment row, asks PortOne for the real result, and compares the amount, the
currency, and the store. In a local test with eight calls at once, the server asked a mock PortOne only once.

If we cannot give the voucher, the server returns the money. There are three cases:

- The amount, currency, or store does not match the order.
- The order has already expired, so the item is back on sale.
- The payment was approved after the one-minute limit.

### Hexagonal architecture for payments

At first, `PaymentService` did everything. It checked the webhook, called PortOne, read PortOne's objects, and held
our payment rules. On December 8, I moved the payment code to
[hexagonal architecture](/til/what-hexagonal-architecture-is/). My goal was to keep our rules apart from PortOne, so
we could replace PortOne without changing them. [This post](/blog/four-code-architectures-one-payment/) compares the
options I had.

```text
calls us                   our rules            we call it

PaymentController    -->                   -->  PortOnePaymentAdapter
UnfinishedPayment-   -->  PaymentService             |
Scheduler                                         PortOne

              PaymentUseCase       PaymentGateway
              (port in)            (port out)
```

The port for outgoing calls has two methods:

```java
public interface PaymentGateway {
    GatewayPayment getPayment(String paymentId);
    void refund(String paymentId, String reason);
}
```

`GatewayPayment` describes a payment in our own words: paid, cancelled, failed, not paid, or unsettled. The adapter
turns PortOne's classes into these five results, so `PaymentService` imports no PortOne class. The order code stayed
in a simple layered structure, because it does not call an outside service like PortOne.

### Checkout and the buy button

The checkout screen first asks the server about the order and any earlier payment. Only then does it open the payment
window, so a user does not pay twice by mistake ([frontend #71](https://github.com/1kift/frontend/pull/71)).

I also made the buy button appear at a random position when an event opens
([#78](https://github.com/1kift/frontend/pull/78)). A second click during an order sends no second request.

### Live chat screen and AI moderation

I added the live chat to the home page ([frontend #66](https://github.com/1kift/frontend/pull/66)) and connected AI
to the chat server ([backend #45](https://github.com/1kift/backend/pull/45),
[#60](https://github.com/1kift/backend/pull/60)). This is the path of one message:

```text
message -> save and send to everyone
        -> Redis Stream -> 4 workers, up to 50 messages per AI call

abuse              -> mask it and warn the writer
ad, personal info  -> mask it
no problem         -> leave it
```

If an AI call fails, the messages stay in the stream, and a worker tries them again after 60 seconds. After three
tries, it gives up.

### Login renewal

An access token lasts 10 minutes, and a refresh token lasts 6 hours. When the access token expires, the browser gets
new tokens without a new login ([backend #48](https://github.com/1kift/backend/pull/48),
[frontend #76](https://github.com/1kift/frontend/pull/76)). Each refresh token works once. When five requests used the
same token at the same time, one succeeded and four were refused.

### Admin pages

I built the pages where an admin manages products, events, members, and chat (frontend
[#61](https://github.com/1kift/frontend/pull/61) to [#65](https://github.com/1kift/frontend/pull/65)).

### A harness for AI coding tools

We all used AI coding tools, so I set up shared rules and hooks for Claude Code and Codex. Before an edit, a hook
compares the person, the branch, and the file. On a payment branch, for example, it blocks an edit to the order code.
[This post](/blog/first-time-organize-harness-in-frontend-project/) explains how it works.

### Our work in Git

Every feature went through a pull request. The two repositories have 148 of them, and 145 were merged. I opened 57,
and 55 were merged. GitHub Actions runs checks on the pull requests.

## What I wanted to learn

I wanted to connect a real payment service and keep its records and ours the same. I also wanted to put a large
language model (LLM) into a live feature without slowing it down. The third goal was teamwork: how three people can
use AI coding tools in one codebase without breaking each other's work.

## Bottlenecks and fixes

### Paid, but shown as expired

On December 21, we tested the whole flow together. I paid, but the screen said the time had expired, and the order
never became paid. The cause was a missing `PORTONE_API_SECRET` on my local server. The server started without it,
but every request to confirm a payment failed.

Production already had a guard. A day earlier, in [#58](https://github.com/1kift/backend/pull/58), I had made the
server refuse to start without the key:

```java
if (apiSecret.isBlank() && environment.matchesProfiles("prod")) {
    throw new IllegalStateException("PORTONE_API_SECRET is empty. It is required in prod.");
}
```

The same pull request closed other gaps. An order now waits 30 extra seconds before it expires, so a payment approved
in time can still arrive. A scheduled job checks unfinished payments with PortOne and refunds any that were paid too late.

### Git ignored half of the new structure

I merged the hexagonal version on December 8, and our shared `develop` branch stopped compiling. Four files were
missing, all in folders called `out`: `port/out` and `adapter/out`. A rule in our `.gitignore`, meant for IntelliJ's
build folder, had hidden them:

```text
# IntelliJ
out/
```

No automatic check ran on that pull request, so nothing warned us before the merge. About three hours later, I
removed the rule and added the files ([#32](https://github.com/1kift/backend/pull/32)).

### "Not paid" was not always true

On December 20, I added a scheduler that closes unfinished payments. The new structure helped here: the scheduler
calls the same `PaymentUseCase` as the controller.

But our `NotPaid` result also covered states we did not handle, such as a payment waiting for approval. The scheduler
could close such a payment as unpaid. The same day, I added a separate `Unsettled` result
([#58](https://github.com/1kift/backend/pull/58)). Now the server leaves the payment open and checks it again later.

### AI was too slow to check chat before sending

Keyword rules found only 19 of 60 problem messages, so I tested AI models and chose Claude Haiku 5.5. It found all 60.
[This post](/blog/chat-ai-moderation-the-classifier-step-by-step/) explains the choice.

However, one AI call for 50 messages took about 3.4 seconds at the 95th percentile (p95). If the chat server waited
for it, every message would be late. So the server sends each message first and then adds it to a Redis Stream. Four
workers read the stream and send up to 50 messages in one call. If the AI finds a problem, the message is masked.

I tested this three times with 5,000 messages, at 100 per second. On average:

- Saving and sending a message took 1.1 ms (p95).
- The AI caught 97.6% of the problem messages and wrongly masked 0.37% of the normal ones.
- Half of the masked messages took more than 11.3 seconds to be masked. This is the cost of sending first.

At first, three warnings for abuse also banned the user automatically. I removed the ban in
[#66](https://github.com/1kift/backend/pull/66). Now the AI only masks and warns, and an admin decides on bans.

### Nine ways to protect the stock

A teammate wrote nine ways to stop overselling, from Java locks to Redis scripts. I ran the load tests to compare
them ([#59](https://github.com/1kift/backend/pull/59)), with 10 vouchers and up to 1,000 users at the same moment.

All nine sold exactly 10 vouchers, so speed and simplicity decided. With connections opened in advance, optimistic
locking with retries stayed at or below 327 ms (p95) in both rounds. Our limit was 500 ms. A Redis script was about
as fast, but it needs extra code to keep Redis and MySQL equal. We chose optimistic locking for production.

## Looking back at the payment code

**What worked.** The rules and the PortOne code are now in separate classes. The API tests replace `PaymentGateway`
with a mock, so they no longer depend on PortOne's client.

**What it cost.** The payment code in the shop server grew from 7 files to 16, and from 330 lines to 486.

**What it did not solve.** A new payment state still changes the port, the adapter, and the service together. I also
read the code again on December 27 and found these gaps:

| Gap | Why it matters |
|---|---|
| `PaymentService` throws exceptions with HTTP codes | The rules still know about the web |
| `PaymentService` uses the database code and PortOne's settings directly | The rules cannot run without them |
| The server calls PortOne inside a database transaction | The payment row can stay locked for up to 10 seconds per call |
| If a paid order is cancelled in PortOne, only the payment changes | The order stays `PAID`, and the server only logs a warning |

### What I would do next

The problems that touch money come first:

1. Decide with the team what happens to an order after its payment is cancelled in PortOne.
2. Call PortOne outside the transaction. Then lock the row, check its state again, and save the result.
3. Replace the HTTP exceptions with our own, and let the controller turn them into HTTP codes.
4. Test the payment rules without Spring or MySQL.
5. Add a test that fails when the payment rules import a PortOne class.

## The presentation

I gave our team's presentation on December 24. The slides are in Korean. This one introduces the service:

![Slide 2. The service: chat before the event, press the random buy button when it opens, and pay within one minute](../../assets/projects/kift/kift-slide-02.png)

What I regret is the balance. Of the 15 slides, six were about how we tested and connected the chat AI, and six were
about the harness. Only one showed what Kift does. The payment flow, which was a large part of my work,
had no slide of its own.

If I gave it again, I would follow the order of this page: the whole flow first, then the features, and then the
tests and the AI tools behind them.

<details>
<summary>See all 15 slides</summary>

![Slide 1. Title slide: Kift, 1,000-won gift voucher ticketing](../../assets/projects/kift/kift-slide-01.png)

![Slide 2. The service: chat before the event, press the random buy button when it opens, and pay within one minute](../../assets/projects/kift/kift-slide-02.png)

![Slide 3. The keyword filter missed 41 of 60 problem messages](../../assets/projects/kift/kift-slide-03.png)

![Slide 4. How we compared AI models: 100 messages, with limits for false positives, detection, response time, and failures](../../assets/projects/kift/kift-slide-04.png)

![Slide 5. Model results: Claude Haiku 5.5 had 2.5% false positives and 100% detection, and was chosen](../../assets/projects/kift/kift-slide-05.png)

![Slide 6. Batches of 20 and 50 messages: 50 had fewer false positives and a lower cost, but a slower response](../../assets/projects/kift/kift-slide-06.png)

![Slide 7. Chat architecture: messages are sent first, and AI workers mask problems later](../../assets/projects/kift/kift-slide-07.png)

![Slide 8. Chat load test: at 100 messages per second, the AI handled about 71, and the median time to mask was 11.3 seconds](../../assets/projects/kift/kift-slide-08.png)

![Slide 9. The harness: Claude Code and Codex run the same hook, which allows edits only to a person's own files](../../assets/projects/kift/kift-slide-09.png)

![Slide 10. The work table: three team members and the feature folders they can edit](../../assets/projects/kift/kift-slide-10.png)

![Slide 11. Roles: what a team member, the harness role, and the all role can edit](../../assets/projects/kift/kift-slide-11.png)

![Slide 12. A payment branch allows payment files and blocks order files](../../assets/projects/kift/kift-slide-12.png)

![Slide 13. Tests before the work, at the end of the work, and in the pull request](../../assets/projects/kift/kift-slide-13.png)

![Slide 14. All 96 harness tests passed](../../assets/projects/kift/kift-slide-14.png)

![Slide 15. Calling the buy function twice: two requests without the guard, one request with it](../../assets/projects/kift/kift-slide-15.png)

</details>

## What I learned

- A missing setting should stop the server at startup. If the server starts anyway, the error appears later, after a
  user has paid.
- The browser's answer is not proof of payment. The server has to ask the payment service and be ready for the same
  result twice.
- A port hides which payment company we use. It does not hide a new payment state, because our rules must decide what
  to do with it.
- Code that compiles on my laptop is not proof. A check on every pull request should build only the committed files.
- Slow AI work can run after the main action. Then I have to measure the delay and accept it openly.
- When several solutions are correct, a load test helps to choose the simplest one that is fast enough.
- In a presentation, the product comes first, and the tools behind it come second.

## Progress

Done. The first release was merged into `main` on December 23 ([#65](https://github.com/1kift/backend/pull/65)).
On December 24, I checked that the site and its API responded. The backend ran in Docker on an Amazon EC2 server,
behind Nginx with HTTPS. The server has since been turned off.

These limits remain:

- The automatic deployment has run once, and its last step was cancelled. It has not finished a full run yet.
- The payment code has the four gaps listed [above](#looking-back-at-the-payment-code).
- Admins cannot restore a message that the AI masked by mistake.
- An admin sends each voucher by text message, by hand.
- When 1,000 users opened new connections at once, a few requests timed out. We did not find the root cause.

Last updated: Dec 29, 2026 (backend commit 5f74961, frontend commit 85a38a9).
