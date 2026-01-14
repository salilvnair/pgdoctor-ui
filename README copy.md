# pgDoctor 🩺
**Live PostgreSQL Diagnostics & Intervention Tool**

pgDoctor is a lightweight, real-time PostgreSQL observability and intervention tool focused on **sessions, locks, blocking chains, query behavior, and noise reduction**.

It is designed for **DBAs, backend engineers, and SREs** who want:
- Immediate visibility into what is blocking whom
- Safe cancellation before force termination
- Clean signal without client-side noise
- Zero agent, read-mostly, low-overhead diagnostics

---

## ✨ Core Capabilities

### 🔍 Live Diagnostics
- Active sessions
- Blocking & blocked session graphs
- Wait events and transaction age
- Long-running and idle-in-transaction sessions

### 🧹 Noise Filtering (Per Target)
- Ignore client apps (psql, DataGrip, JDBC keep-alive)
- Ignore query patterns
- Ignore wait event types
- Minimum transaction age threshold
- Filters **never hide real signal** (active or lock waits)

### ⚡ Intervention
- Cancel session (`pg_cancel_backend`)
- Terminate session (`pg_terminate_backend`)
- Cancel → Observe → Kill (safe escalation model)

### 📊 Query Intelligence (Optional)
- Query statistics via `pg_stat_statements`
- Graceful degradation when extension or permissions are missing
- No retry storm / no 500 spam when unavailable

---

## 🗄️ Database Schema

### target
```sql
create table target
(
    id           uuid                     default gen_random_uuid() not null
        primary key,
    name         text                                               not null
        unique,
    jdbc_url     text                                               not null,
    username     text                                               not null,
    password_enc text                                               not null,
    created_at   timestamp with time zone default now()             not null,
    updated_at   timestamp with time zone default now()             not null
);

create unique index ux_target_name
    on target (name);
```

### target_filter
```sql
create table target_filter
(
    target_id           uuid not null
        primary key
        references target
            on delete cascade,
    min_txn_age_seconds integer                  default 0,
    enabled             boolean                  default true,
    updated_at          timestamp with time zone default now()
);
```

### target_filter_ignore_app
```sql
create table target_filter_ignore_app
(
    target_id uuid
        references target
            on delete cascade
        constraint fk_target_filter_ignore_app
            references target_filter,
    value     text not null
);
```

### target_filter_ignore_query
```sql
create table target_filter_ignore_query
(
    target_id uuid
        references target
            on delete cascade
        constraint fk_target_filter_ignore_query
            references target_filter,
    value     text not null
);
```

### target_filter_ignore_wait
```sql
create table target_filter_ignore_wait
(
    target_id uuid
        references target
            on delete cascade
        constraint fk_target_filter_ignore_wait
            references target_filter,
    value     text not null
);
```

---

## 🖥️ UI Overview

### Dashboard
- Target selector
- Filter controls (Dashboard-only)
- Metrics, blocking graph, session table
- Cancel / Terminate actions

### Settings
- Per-target filter editor
- Same fields as dashboard filters
- No popups, linear form layout

### Query Stats
- Powered by pg_stat_statements
- Auto-disabled with clear message if unavailable

### Wait Events
- Aggregated from live session data

### Maintenance
- Planned: vacuum stats, dead tuples, bloat indicators

---

## 🏁 Summary

pgDoctor is:
- Opinionated
- Minimal
- Safe
- Production-first

It shows only what matters, lets you act deliberately, and never surprises you.
