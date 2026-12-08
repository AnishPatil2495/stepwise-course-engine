# Diagram guide

The engine draws every diagram from data. You choose nodes, where they sit, and what moves in each step.

## Canvas and coordinates

- `x` 0–12, `y` 0–7, measured in grid cells to the **centre** of a node card. The camera zooms to fit the lesson's nodes, so you don't need to use the whole range.
- A card is ~1.5 cells wide and ~1 cell tall. Keep nodes **≥ 1.7 apart in x or ≥ 1.15 apart in y** (the validator enforces this). 3–3.5 cells apart horizontally reads best.
- Leave **y ≥ 1** so badges above a card aren't clipped.
- Requests flow **left → right**: users/clients at the left (x≈1), edge/gateway next, services in the middle, data stores at the right (x≈10–11). Put supporting pieces (cache, queue, replicas, workers) above or below the main line (y≈1.6–2 or y≈6).
- Declare **every node the lesson will ever use** in `nodes`, then reveal them step by step with `visible`. Nodes fade in and out; positions never change.

## Node types

| type | use for |
|------|---------|
| `client` | browser, laptop, web client |
| `mobile` | phone app |
| `user` | a person (admin, attacker, support agent) |
| `server` | app server, web server, generic backend |
| `service` | a named service or microservice |
| `lb` | load balancer, API gateway, reverse proxy |
| `database` | SQL/NoSQL database, replica, shard |
| `cache` | Redis, Memcached, in-process cache |
| `queue` | message queue, topic, stream, log, dead-letter queue |
| `storage` | object/blob storage, file system, data lake |
| `cloud` | the internet, CDN, DNS, a third-party API |
| `worker` | background job runner, consumer, cron |
| `box` | anything else |

`label` ≤ 16 chars (shows bold). `sub` ≤ 18 chars (shows small mono): a technology, region or role ("Postgres", "eu-west", "primary").

## Edges vs flows

- **edges** are static grey connectors: "these two talk". Put permanent ones on the lesson (`edges`), step-specific ones on the step. Only drawn when both ends are visible. `dashed: true` for optional or async links.
- **flows** are animated dots: "this is happening now". They need both nodes visible.

Flow kinds and colours:

| kind | meaning |
|------|---------|
| `request` | a call going out |
| `response` | the answer coming back |
| `handshake` | connection set-up, auth round trips |
| `event` | async message, write to a queue, replication, invalidation |
| `error` | timeout, failure, rejected request |

Flow timing tells the story:
- `duration` (ms per trip, default 1600). Make slow hops visibly slow (2500–3500) and fast hops fast (600–900).
- `delay` (ms before the first dot) sequences a round trip: request at 0, downstream call at ~500, response at ~1200–2400.
- `count` 1–5 dots in flight. Use 1 for "a single request", 3–5 for "lots of traffic".
- `label` ≤ 22 chars on the path: an HTTP call, message name or outcome ("GET /orders", "miss", "202 · 80 ms"). A label must fit the gap between the two cards: nodes 3 cells apart fit ~12 characters, 3.5 apart ~18. On short or diagonal hops that pass near other cards, drop the label and put the text in a badge instead.
- Two flows on *different* node pairs can cross; if their labels collide, keep only one label. `scripts/check.py` reports every overlap.
- A request and its response between the same two nodes automatically sit in separate lanes.
- Keep it to ≤ 6 flows per step. If everything moves, nothing stands out.

## Emphasis

- `highlight: [ids]` — pulsing ring on what this step introduces.
- `dim: [ids]` — fade what's present but irrelevant (e.g. the database during a cache hit).
- `failed: [ids]` — red dashed card with an ×. Pair with `error` flows and a `bad` badge.
- `badges` — a pill above a node (≤ 24 chars) with a tone: state at a glance ("38 waiting", "price = $50 (old)", "400 ms · scanning").
- `note` — a small table under the diagram, for recaps or breakdowns: `{ "title", "rows": [["label","value"], …], "footer" }`.

## Layout recipes

- **Request path (3–4 tiers):** client (1,4) → lb (4,4) → server (7,4) → database (10.4,4).
- **Fan-out:** producer (4.4,4) → queue (7.6,4) → workers at (10.8,2) and (10.8,6).
- **Replication:** primary (7,4), replicas at (10.4,2) and (10.4,6), dashed `event` flows.
- **Horizontal scale:** lb (4,4), servers at (7.4,1.8), (7.4,4), (7.4,6.2) — that's 2.2 apart vertically.
- **Side helper:** cache or auth service above the main line at y≈1.6 between the two nodes it serves.

## What the diagram can't show

The engine draws boxes, connectors and moving messages. Topics that need a different picture — a hash ring, a B-tree, a timeline of clock skew, a CAP triangle — must be told as a flow between components (e.g. consistent hashing as client → router → shard nodes, with badges showing key ranges). Say so to the user if a topic genuinely needs a custom visual.
