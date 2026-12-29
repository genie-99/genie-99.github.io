---
title: "What Supabase is"
pubDate: 2026-12-09
tags: [supabase]
---

Supabase is a backend-as-a-service (BaaS). It provides features such as:

- A PostgreSQL database
- Authentication and authorization

The database is like a room that we get for saving our data.

## How an app reaches the database

Supabase can expose tables through an API, called the Data API. A browser can send requests to it directly, without a backend server that I write myself.

This makes access rules important. The browser uses a **publishable key**, which anyone can see. The key identifies the project, but it does not protect the data.

## Row Level Security

Row Level Security (RLS) is a PostgreSQL feature that decides which rows each user can read or change. The rules are called policies.

For example, this lets signed-in users read only their own rows in a `notes` table:

```sql
alter table notes enable row level security;

create policy "Users can read their own notes"
on notes for select
to authenticated
using ((select auth.uid()) = user_id);
```

- **RLS is off**: anyone with the publishable key can read the table, if the API roles have permission to read it.
- **RLS is on, but there is no policy**: the publishable key returns no rows.
- **Secret key**: skips RLS, so it must stay on a server.

Tables created in the Supabase dashboard have RLS on by default. For a table created with SQL, I should check it myself.

## Questions I still have

- What is the biggest benefit of using Supabase?
