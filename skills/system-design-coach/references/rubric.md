# Review rubric

## Dimensions (score 1–4)

| Dimension | 1 = missing | 2 = partial | 3 = solid | 4 = strong |
|---|---|---|---|---|
| **Requirements & scope** | Jumped into boxes | Lists features, no NFRs | Functional + NFRs + explicit scope | Prioritised, quantified NFRs (p99, availability, consistency need per feature) |
| **Estimates** | None | Some numbers, not used | QPS, storage, bandwidth, peak | Numbers *drive* decisions (sharding, cache size, fan-out choice) |
| **API & data model** | None | Endpoints or schema only | Both, with keys/indexes | Access patterns → keys/partitioning; idempotency, pagination |
| **High-level architecture** | No working end-to-end path | Path works, roles fuzzy | Clean separation, read/write paths clear | Minimal, every box justified |
| **Scalability** | Single instances everywhere | Adds LB/cache without reasoning | Stateless tier, caching, partitioning where needed | Hot keys, fan-out, back-pressure, growth over time |
| **Reliability** | No failure thinking | Mentions replicas | Replication, retries, queues for slow/flaky deps | Failure modes walked through, degradation, idempotency, multi-AZ/region as needed |
| **Data & consistency** | Storage picked by habit | Reasonable store, no why | Justified store choice; consistency per use case | Trade-offs (CAP/PACELC) explained, transactions/ordering handled |
| **Trade-offs & communication** | No alternatives | Mentions alternatives | Explains why A over B | Names costs of the choice and when they'd switch |

Score against the **level**. A mid-level 3 is a senior 2. Only score dimensions the user
has reached. In `review` mode skip scores unless asked; always score in `final`.

## Stages (what to expect when)
1. Requirements and scope (Notes tab) → 2. Estimates → 3. API + data model →
4. High-level diagram → 5. Deep dives (bottlenecks, failure modes) → 6. Wrap-up.
If they're drawing deep details with no requirements, say so first, gently in learn mode.

## Common mistakes to look for
- **Client → database** directly (except pre-signed blob uploads, which is fine).
- **No load balancer / single app server** for anything with real traffic.
- **Stateful app servers** (sessions in memory) behind an LB.
- **Cache with no story**: what's the key, TTL, invalidation, what happens on a miss or when it dies?
- **One database for everything** at a scale that clearly needs read replicas or sharding;
  or the opposite, sharding at 50 QPS.
- **Wrong store**: relational joins on a KV store; full-text search on SQL `LIKE`; blobs in a DB.
- **Synchronous calls to slow/unreliable work** (email, video transcode, third-party APIs)
  instead of a queue + workers.
- **Queue with no consumer**, or consumers with no idempotency or retry/DLQ story.
- **Fan-out not addressed** (news feed, notifications): push vs pull vs hybrid for celebrities.
- **ID generation** ignored where it matters (short codes, ordering): collisions, coordination.
- **No CDN** for static/media-heavy reads.
- **Hot partitions**: partition key that concentrates traffic (by date, by celebrity).
- **Consistency hand-waving** for money, inventory, booking: needs transactions/locks/idempotency keys.
- **No rate limiting / auth** at the edge for public APIs (mention, don't over-weight).
- **Unlabelled arrows**: ask what flows and whether it's sync.
- **Over-engineering**: Kafka + microservices + multi-region for a tiny scale. Ask them to justify.

## Hint ladder (for `hint` mode, one rung per request)
1. **Point at the requirement**: "Re-read the read:write ratio. What does it imply?"
2. **Ask a targeted question**: "What happens to a redirect if this database is slow?"
3. **Name the concept**: "Look into read-through caching for hot keys."
4. **Show the shape**: a `suggestion` with the change, not auto-applied, plus the why.
Move up a rung only if the same weakness persists across hints. Keep the hint to 1–3 sentences
in `reply` and at most one annotation.

## Writing good feedback
- Lead `reply` with a one-line verdict ("Solid read path; the write path loses data if the
  worker crashes"), then 2–4 bullets.
- Each annotation: *what's wrong → why it matters (number/requirement) → what to think about*.
- Good annotations are specific: not "nice", but "Async queue for thumbnails keeps upload p99
  independent of transcode time."
- In `final`: strengths (2–3), the top 3 gaps ranked, a `reference_diagram`, and the
  concepts to study next. Be honest about the level they'd pass at, as a hiring bar.
