# Problem bank

Each entry: framing, scale to give (or reveal when asked in interview mode), what a strong
answer contains, and the traps. Levels: J = junior, M = mid, S = senior/staff.
Numbers are deliberately round. Let the user do the arithmetic.

---

## URL shortener (J/M)
**Prompt:** Users submit a long URL and get a short link; visiting it redirects.
**Scale:** 100M new URLs/month, read:write 100:1, keep links 5 years, redirect p99 < 50 ms.
**Strong answer:** write path (service → ID generation → KV/SQL store); read path
(LB → stateless service → cache → store), 301 vs 302 trade-off (caching vs analytics);
short-code generation: base62 of a counter (range allocation per server) vs hash + collision
check vs pre-generated key pool; ~6 TB over 5 years; cache hot codes; DB read replicas or KV store
partitioned by code; optional async click analytics via queue.
**Traps:** hashing with no collision story; single global counter as a SPOF; analytics in
the redirect hot path.

## Rate limiter (M)
**Prompt:** Limit API clients to N requests per window, across a fleet of API servers.
**Scale:** 1M clients, 50k QPS, must add < 5 ms.
**Strong answer:** placement (gateway/middleware); algorithm choice (token bucket vs sliding
window log vs sliding window counter) with memory trade-offs; central Redis with atomic
Lua/INCR+EXPIRE; race conditions; fail-open vs fail-closed; local cache + sync for latency;
429 + Retry-After headers; per-rule config store.
**Traps:** in-memory counters per server (inconsistent behind an LB); no answer for Redis outage.

## Chat / messaging (M/S)
**Prompt:** 1:1 and group chat with online presence and message history.
**Scale:** 50M DAU, 40 messages/user/day, groups up to 500, delivery < 500 ms.
**Strong answer:** persistent connections (WebSocket) to gateway servers; session registry
(user → gateway); message service persists then routes; per-conversation ordering
(sequence per channel); storage partitioned by conversation_id (wide-column/NoSQL);
offline delivery + push notifications via queue; presence via heartbeats with TTL;
group fan-out on write for small groups; delivery/read receipts; ~2B msgs/day ≈ 23k/s avg.
**Traps:** HTTP polling; global ordering; storing messages by user (fan-out on write
everything); presence writes to the main DB.

## News feed (M/S)
**Prompt:** Users follow others and see a ranked/recency feed of their posts.
**Scale:** 300M DAU, average 200 follows, some accounts with 50M followers, feed load p99 < 200 ms.
**Strong answer:** post service + store; fan-out on write to feed caches for normal users,
fan-out on read for celebrities (hybrid); feed cache of post ids per user; media via
blob + CDN; async fan-out workers via queue; pagination with cursors; ranking as a separate step.
**Traps:** pure fan-out on write (celebrity problem); query-time join over all follows at scale.

## Video platform, YouTube-like (S)
**Prompt:** Upload videos; viewers stream them on any device.
**Scale:** 500 hours uploaded/min, 1B views/day, global audience.
**Strong answer:** pre-signed upload to object storage; async transcoding pipeline
(queue → workers → multiple resolutions/HLS segments); metadata DB; CDN for segments;
adaptive bitrate; view counts via stream aggregation; search index; resumable uploads.
**Traps:** uploading through app servers; synchronous transcoding; serving video from origin.

## Ride sharing, Uber-like (S)
**Prompt:** Riders request rides; nearby drivers get matched.
**Scale:** 5M drivers sending location every 4 s, 1M rides/day peak city 10k requests/min.
**Strong answer:** location ingest (~1.25M writes/s) into an in-memory geo index
(geohash/H3/quadtree) partitioned by region, not the main DB; matching service with
dispatch locks so a driver gets one offer; trip state machine in a transactional store;
ETA/maps external; surge pricing as separate service; WebSocket/push to apps.
**Traps:** writing every location ping to SQL; double-booking a driver; global single index.

## Notification system (M)
**Prompt:** Services send push, SMS and email notifications to users.
**Scale:** 10M notifications/day, bursts of 1M in a minute for marketing.
**Strong answer:** notification API → validation/preferences/rate limits → queue per channel
→ channel workers → third-party providers; retries with backoff + DLQ; idempotency keys
for dedupe; templates; user preference store; tracking/analytics events; priority queues
so OTPs aren't stuck behind marketing.
**Traps:** synchronous calls to providers; no dedupe; one queue for all priorities.

## Distributed key-value store (S)
**Prompt:** Design a Dynamo-style KV store.
**Scale:** 100 TB, 1M ops/s, tunable consistency.
**Strong answer:** consistent hashing with virtual nodes; replication factor N with
quorum R/W; vector clocks or LWW for conflicts; hinted handoff, read repair, Merkle-tree
anti-entropy; gossip membership + failure detection; LSM storage engine (memtable, SSTables,
compaction, bloom filters).
**Traps:** modulo hashing; ignoring rebalancing; no conflict resolution story.

## Web crawler (M/S)
**Prompt:** Crawl 1B pages/month for a search engine.
**Scale:** ~400 pages/s, average 500 KB.
**Strong answer:** URL frontier with priority + per-host politeness queues; DNS cache;
fetchers; robots.txt; content dedupe (checksums/simhash) and URL dedupe (bloom filter);
parsed links back into frontier; blob storage for pages; distributed by host hash; traps
handling (max depth, spider traps).
**Traps:** single queue hammering one host; no dedupe; no politeness.

## Typeahead / autocomplete (M)
**Prompt:** Suggest top 5 completions as users type into a search box.
**Scale:** 10M DAU, 20 keystrokes/search, p99 < 100 ms.
**Strong answer:** trie (or prefix → top-k table) held in memory, built offline from query
logs by batch/stream aggregation; sharded by prefix; caches at CDN/browser for short prefixes;
debounce on client; periodic rebuild vs incremental updates; filtering offensive terms.
**Traps:** querying the main DB with `LIKE 'pre%'` per keystroke; real-time updates of the trie on every search.

## Ticket booking / hotel reservations (M/S)
**Prompt:** Users reserve seats for events; no double booking.
**Scale:** 10M users, flash sales of 50k seats in minutes.
**Strong answer:** temporary holds with expiry (TTL) then confirm on payment; transactional
store with row locks or optimistic concurrency/conditional writes; idempotency keys for
payment; virtual waiting room/queue for flash sales; inventory cache is read-only hint, DB
is source of truth; search separate from booking.
**Traps:** cache as source of truth for inventory; no hold expiry; payment retried twice.

## Bring your own
If the user brings their own system (work design, side project), build `problem.json` from
their description. Ask for scale numbers and their top constraint. Review against the same
rubric, focused on their stated constraints.
