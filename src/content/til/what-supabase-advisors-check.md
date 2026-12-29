---
title: "What Supabase advisors check"
pubDate: 2026-12-30
tags: [supabase]
---

Supabase advisors check a database for security and performance problems. My coding agent can read the results through the Supabase Model Context Protocol (MCP) server, with the `get_advisors` or `get_issues` tool.

They matter because a database can work normally and still have a serious problem. For example, an app can run without errors while one of its tables is open to anyone.

## What they check

| Type | Examples |
|---|---|
| `security` | A table without [Row Level Security (RLS)](/til/what-supabase-is/#row-level-security), or a policy that lets everyone change rows |
| `performance` | A foreign key without an index, or two identical indexes |

Each finding has a level: `ERROR`, `WARN`, or `INFO`.

## What I found

I ran the security check on the development database of one of my projects. One of the warnings was "Signed-In Users Can Execute SECURITY DEFINER Function".

A `SECURITY DEFINER` function runs with the permissions of its owner, not of the user who calls it. If the owner can skip RLS, the function can skip it too. That is a risk when users can call the function through the API.

In my project, signed-in users are allowed to call these functions on purpose, and the functions check each request themselves. I tested two of them on the development database. Both rejected requests that did not have the required proof.

So I did not change the functions because of this warning. Instead, I noted that I need to compare who can call each function again before production.

## Connect it safely

Both tools only read, but the same MCP server also has tools that run SQL and change tables. This command connects it to one project in read-only mode:

```sh
claude mcp add --scope project --transport http supabase \
  "https://mcp.supabase.com/mcp?project_ref=<project-id>&read_only=true"
```

- **`project_ref`** limits the connection to one project.
- **`read_only=true`** runs SQL as a user that cannot write.

Supabase recommends connecting to a production project only when the task needs it.

## What they can't tell me

- **No findings does not mean the database is safe.** Advisors only check a fixed set of rules.
- **A finding is not always a mistake.** Some are intentional, so I need to compare each one with how the app should work before I change anything.
