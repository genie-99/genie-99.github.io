---
title: "What data integrity is"
pubDate: 2026-12-19
tags: [cs]
---

Data integrity means that the data in a database stays correct and consistent.

It matters because application code can have bugs. When the rules live in the database, it rejects bad data even if the code lets it through.

## Three types

| Type | What it protects | Main tools | Broken data |
|---|---|---|---|
| Entity integrity | Each row can be identified | `PRIMARY KEY` | Two users with the same ID |
| Referential integrity | A reference points to a row that exists | `FOREIGN KEY` | An order from a user who does not exist |
| Domain integrity | A value has the right type and range | Data types, `NOT NULL`, `CHECK` | An order with a negative amount |

Two small tables can show all three:

```sql
CREATE TABLE users (
    id    BIGINT PRIMARY KEY,                     -- entity
    email VARCHAR(255) NOT NULL                   -- domain
);

CREATE TABLE orders (
    id      BIGINT PRIMARY KEY,                   -- entity
    user_id BIGINT NOT NULL,
    amount  INT NOT NULL CHECK (amount > 0),      -- domain
    FOREIGN KEY (user_id) REFERENCES users (id)   -- referential
);

INSERT INTO users VALUES (1, 'a@example.com');    -- saved

INSERT INTO users VALUES (1, 'b@example.com');    -- rejected: ID 1 already exists
INSERT INTO orders VALUES (1, 99, 1000);          -- rejected: there is no user 99
INSERT INTO orders VALUES (1, 1, -1000);          -- rejected: the amount is negative
```

## How to keep it

I think this order works well when designing tables:

1. **Decide the relationships between entities.** One user has many orders, so `orders` needs a foreign key to `users`.
2. **Normalize the tables.** Each fact should live in one place. If every order also stored the user's email, changing it in one row would leave the old email in the others.
3. **Add the constraints.** Now the database can enforce the design.

Constraints come last because normalization can split a table, and that changes the primary and foreign keys.
