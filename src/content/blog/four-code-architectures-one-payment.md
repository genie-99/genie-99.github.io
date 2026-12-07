---
title: "Four code architectures, one payment"
description: "Layered, hexagonal, onion, and clean architecture, compared with one payment from my team project."
pubDate: 2026-12-07
tags: [architecture]
heroImage: ../../assets/blog/four-code-architectures-one-payment/yonghyun-lee-cJKfMvJGHD0-unsplash.jpg
heroAlt: "A small bookstore in Daejeon, South Korea, with the words 'Life is travel, travel is life' on its window"
heroCredit: "Yonghyun Lee"
heroCreditUrl: "https://unsplash.com/@thoutbox"
heroSource: "Unsplash"
heroSourceUrl: "https://unsplash.com/photos/cJKfMvJGHD0"
---

My team project, Kift, uses layered architecture. I'm thinking about hexagonal architecture for its payment code, because an outside service, PortOne, handles our payments. This post puts the same payment into four architectures and shows where the PortOne code goes in each one.

## Payment in my project

Kift sells a gift coupon for 1,000 won. A payment has four steps:

1. The server saves a payment with the status `READY`.
2. The user pays in the PortOne window.
3. PortOne sends a [webhook](/til/webhooks-in-payments/), or the browser calls our "complete" API.
4. The server asks PortOne for the real payment and checks it.

If the amount is correct and the user paid in time, the payment becomes `PAID`. If not, the server refunds it.

## Layered architecture

![Layered architecture for the payment: PortOne classes sit in the application layer next to PaymentService](../../assets/blog/four-code-architectures-one-payment/payment-layered.png)

In layered architecture, each layer calls the layer below it. In Kift, `PaymentController` calls `PaymentService`, and `PaymentService` calls `PaymentRepository`. It is simple, and my whole team uses the same structure.

The problem is inside `PaymentService`. This is a shorter version of the code that checks a payment:

```java
Payment actual = portOne.getPayment(payment.getPaymentId()).join();

if (actual instanceof CancelledPayment cancelled) {
    payment.markCancelled(cancelled.getTransactionId(), "Cancelled in PortOne");
    return;
}
if (!(actual instanceof PaidPayment paid)) return; // not paid yet
```

`Payment`, `CancelledPayment`, and `PaidPayment` are PortOne classes. `PaymentService` imports eight PortOne classes in total. If we replace PortOne, we have to change the same class that holds our payment rules.

## Hexagonal architecture

![Hexagonal architecture for the payment: only the webhook adapter and the PortOne adapter contain PortOne code](../../assets/blog/four-code-architectures-one-payment/payment-hexagonal.png)

Alistair Cockburn proposed hexagonal architecture in 2005. I wrote [a short note about it](/til/what-hexagonal-architecture-is/) before. The application talks to the outside only through ports, which are interfaces. An adapter connects each port to a real system.

For the payment, one port could look like this. It is a sketch, not code in Kift:

```java
public interface PaymentGateway {
    PaymentResult find(String paymentId);
    void refund(String paymentId, String reason);
}
```

A PortOne adapter would implement this interface, and only the adapters would use PortOne classes. A new payment service would need new adapters, but the payment rules would stay the same.

There are two limits:

- **More code.** We would need more interfaces, more classes, and code that turns PortOne's objects into ours.
- **PortOne is not fully hidden.** The browser opens the PortOne window, so our API still has to send it PortOne's store ID and channel key.

## Onion architecture

![Onion architecture for the payment: the domain model is in the center and PortOne is in the outer ring](../../assets/blog/four-code-architectures-one-payment/payment-onion.png)

Jeffrey Palermo described onion architecture in 2008. The domain model is in the center, and dependencies only point inward. An outer ring can use an inner ring, but an inner ring knows nothing about the outer ones.

PortOne stays outside, as it does in hexagonal architecture. The difference is that onion architecture also divides the inside into rings.

Kift does not follow this rule today. `PaymentEntity` is in our `domain` module, but it has Java Persistence API (JPA) annotations. A strict onion would keep database code out of the center.

## Clean architecture

![Clean architecture for the payment: a PortOne gateway in the interface adapters layer and the PortOne SDK in the outermost layer](../../assets/blog/four-code-architectures-one-payment/payment-clean.png)

Robert C. Martin described clean architecture in 2012. It has the same inward rule, but it names four layers: entities, use cases, interface adapters, and frameworks and drivers.

The center rarely changes, and the outside changes often. "The paid amount must match the order" is a rule for the center. It stays true with any payment service. The PortOne SDK belongs on the outside, because we could replace it.

## Which one fits Payment

| Architecture | In the center | Where the PortOne code goes |
|---|---|---|
| Layered (Kift now) | No center, only layers | Inside `PaymentService` |
| Hexagonal | The application | Adapters |
| Onion | The domain model | The outer ring |
| Clean | Entities | A gateway in the interface adapters layer |

Hexagonal architecture is the one I'm considering, for three reasons:

- We could replace PortOne without changing the payment rules.
- It would be easier to extend, for example with a second payment service.
- I want to learn it by using it.

I already tried it on a small part of Kift. I gave the orders code a port for incoming requests:

```java
public interface CreateOrderUseCase {
    String create(Long userId, Long eventId, Long productId);
}
```

Then I decided to stay with layered architecture, because one shared structure mattered more for the team.

If I try again, I will start with the payment code only. That is where an outside service meets our own rules. The orders code only saves data in our own database, so layered architecture is enough there.

## Questions I still have

- Can one hexagonal module live inside a layered project without confusing the team?
- PortOne already connects to several payment companies. How likely are we to replace PortOne itself?
