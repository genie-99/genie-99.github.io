---
title: "What idempotency is in a database"
pubDate: 2026-12-19
tags: [cs]
---

Idempotency means that running the same operation many times leaves the same result as running it once. In a database, the result is the final state of the data.

It matters because the same request often arrives more than once. A client retries after a timeout, or a payment service sends the same webhook again. Without idempotency, one payment could be processed twice.

## Examples

| SQL | After running it twice | Idempotent? |
|---|---|---|
| `UPDATE account SET balance = 1000 WHERE id = 1` | The balance is 1000 | Yes |
| `UPDATE account SET balance = balance + 1000 WHERE id = 1` | 1000 is added twice | No |
| `DELETE FROM account WHERE id = 1` | The row is gone | Yes |
| `INSERT INTO payment (amount) VALUES (1000)` | There are two rows | No |

The response can be different each time. The second `DELETE` removes 0 rows, but the final state is the same, so it is still idempotent.

## How to make a write idempotent

- **Unique key:** Give each request its own ID and put a `UNIQUE` constraint on that column. The second `INSERT` fails, so only one row exists.
- **Status check:** Change the row only if it still has the expected status.

```sql
UPDATE payment SET status = 'PAID'
WHERE payment_id = 'payment-1' AND status = 'READY';
```

The first run changes one row. The second run changes none, because the status is already `PAID`.

## In my payment project

The webhook and the payment check API both run the same code, so one payment can reach it twice. The code checks the status first. This is a simplified version:

```java
// findByPaymentId() locks the row: @Lock(LockModeType.PESSIMISTIC_WRITE)
PaymentEntity payment = paymentRepository.findByPaymentId(paymentId).orElseThrow();
PaymentStatus status = payment.getPaymentStatus();

if (status != PaymentStatus.READY && status != PaymentStatus.FAILED) return; // already finished

// ...ask PortOne for the real result and check the amount...
payment.markPaid(transactionId);
```

The status check alone is not enough. Two requests could read `READY` at the same time, and both would pass. With the lock, the second request waits, then sees `PAID` and stops.

In my test, I send the same webhook twice. The server asks PortOne only once, and the payment ends as `PAID`.

## Questions I still have

- How do I design an idempotency key for an API?
