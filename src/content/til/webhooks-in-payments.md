---
title: "What are webhooks in payments"
pubDate: 2026-12-03
tags: [payments, webhooks, backend]
---

In my project, how do we know that the payment is done?
We use a webhook to get that signal.

![PortOne tells our server that the payment is complete](../../assets/til/webhooks-in-payments/webhook.png)

Before, we used polling to check for that event.
With a webhook, the responsibility moves from our server to the payment service.

## Questions I still have

1. How do I set up my own webhook endpoint?
