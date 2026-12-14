# Stage 8: Capstone Project & Scale Unlocks

- **Prerequisites:** [Stage 7 — Automated Testing, Observability & Shipping](./07-testing-observability-and-shipping.md)
- **Topic Roadmap:** [08-capstone-unlocks-topics.md](./topics/08-capstone-unlocks-topics.md)
- **Goal:** Prove end-to-end backend competence by building one complete portfolio-grade system from scratch—and know the real production unlocks (`Resilience4j`, Redis, `ShedLock`, Kafka/Outbox, Expand-and-Contract migrations, PgBouncer/Read Replicas, `k6` load testing, Virtual Threads, CI/CD) to apply when scale demands them.
- **Outcome:** A production-style, Dockerized, tested Java backend repository you can defend line-by-line in backend engineering interviews.

---

## Why This Stage Matters

Stage-by-stage labs teach individual tools; building one full backend from an empty repository forces you to make schema, security, concurrency, resilience, and testing tradeoffs coherently on your own.

---

## 1. Capstone Project Specs (Pick One & Build From Scratch)

Build **one** project without copying a tutorial line-for-line. Use Stages 1–7 only as reference guides.

### Option A: Multi-Tenant Workspace & Task Tracker API
- **Domain Model:** `users`, `refresh_tokens`, `workspaces`, `workspace_members` (`OWNER`, `MEMBER`, `VIEWER`), `tasks` (`TODO`, `IN_PROGRESS`, `DONE`), `comments`.
- **Real Engineering Challenges:**
  - **Tenant & role isolation:** Every query/mutation enforces workspace membership & role (`IDOR` protection).
  - **Flyway schema:** Composite indexes on `(workspace_id, status, due_date)` + `CHECK` constraints + `EnumType.STRING`.
  - **Dynamic search & pagination:** Filter by status, assignee, and due range via `Specification<T>` + `Pageable` + DTO projections (zero N+1 queries).
  - **Optimistic concurrency:** `@Version` on task updates (`409 Conflict` on stale edits).
  - **Verification:** `@WebMvcTest` + `@DataJpaTest` + singleton `Testcontainers` suite covering refresh-token rotation, tenant isolation, and concurrency.

### Option B: E-Commerce Order & Inventory Backend
- **Domain Model:** `users`, `refresh_tokens`, `products`, `inventory`, `carts` / `cart_items`, `orders` (`PENDING`, `PAID`, `CANCELLED`), `order_items`.
- **Real Engineering Challenges:**
  - **Money precision:** `BIGINT` minor units (`cents`) or `NUMERIC` everywhere—zero floating point.
  - **Atomic stock deduction:** Prevent overselling under simultaneous checkouts using `@Version` or conditional SQL (`WHERE stock >= :qty`).
  - **Idempotency key:** Accept `Idempotency-Key` on `POST /orders` so client retries return the original order instead of creating duplicate charges.
  - **External payment simulation:** Call a mock payment gateway via `RestClient` **outside** `@Transactional`, verified with `WireMock` timeouts/failures.
  - **Verification:** `Testcontainers` `CountDownLatch` checkout race test + full auth/validation suite.

```mermaid
flowchart LR
    C["Client / API Consumer"] --> FLT["Rate Limit + JWT SecurityFilterChain"]
    FLT --> CTRL["REST Controllers (@Valid DTOs)"]
    CTRL --> SVC["Services (@Transactional + @Version)"]
    SVC --> PG[("PostgreSQL + Flyway")]
    SVC -->|"Outside @Transactional"| GW["External Payment API (RestClient)"]
```

---

## 2. Post-Roadmap "Unlock Later" Map

Unlock these **only when a job or real system bottleneck requires them**:

| Unlock | When You Actually Need It | Real Concepts to Learn |
| :--- | :--- | :--- |
| **Caching (Redis)** | Expensive reads or rate-limit counters saturate Postgres | `Spring Cache` (`@Cacheable`, `@CacheEvict`), TTLs, cache-aside pattern, cache invalidation & stampede protection |
| **Resilience (`Resilience4j`)** | Downstream APIs flake or slow down | Circuit breakers, retries with **exponential backoff + jitter** (never retry non-idempotent `POST` without `Idempotency-Key`!), bulkheads |
| **Background Jobs (`ShedLock`)** | Periodic billing/cleanup cron jobs | `@Scheduled` + **ShedLock** (DB/Redis lock preventing duplicate cron runs across multiple replicas) |
| **Async & Messaging (RabbitMQ / Kafka)** | Decoupling slow side effects or cross-service events | At-least-once delivery, **idempotent consumers**, Dead-Letter Queues (DLQ), **Transactional Outbox Pattern** |
| **Database Scaling & Zero-Downtime Migrations** | Rolling deploys & heavy read traffic | **Expand-and-Contract** Flyway migrations, Postgres **Read Replicas** (`readOnly` routing), **PgBouncer** connection pooling |
| **High-Throughput Concurrency & Load Testing** | Verifying throughput before launch | `spring.threads.virtual.enabled=true`, `CompletableFuture` timeouts, pinning awareness, and load testing with **`k6`** / **Gatling** |
| **CI/CD & Cloud Deployment** | Automating PR checks and hosting publicly | GitHub Actions (`./mvnw verify` running Testcontainers + Spotless/JaCoCo), deploying containers to Railway / Fly.io / AWS ECS |
| **Modular Monolith → Microservices** | Multiple teams scaling independently | **Spring Modulith** boundaries first; microservices only when org scale justifies OpenTelemetry tracing & eventual consistency |

```mermaid
flowchart LR
    SVC["OrderService (@Transactional)"] -->|"1. Save Order + Outbox Row atomically"| DB[("PostgreSQL")]
    RELAY["Outbox Poller / CDC"] -->|"2. Read unpublished events"| DB
    RELAY -->|"3. Publish reliably"| MQ["Kafka / RabbitMQ"]
    MQ --> CONS["Idempotent Email / Inventory Consumer"]
```

```mermaid
flowchart TD
    D1["Deploy 1 (Expand): Add new_col (nullable) via Flyway"] --> D2["Deploy 2: App dual-writes old_col & new_col"]
    D2 --> D3["Backfill historical rows"]
    D3 --> D4["Deploy 3: App reads new_col only"]
    D4 --> D5["Deploy 4 (Contract): Drop old_col safely"]
```

---

## 3. Final Portfolio & Interview-Readiness Checklist

- [ ] **Clean `README.md`:** Architecture overview, ER diagram, endpoint summary, Swagger link, and `docker compose up --build` quickstart
- [ ] **Zero secrets in Git history:** All DB/JWT secrets via env vars (provide `.env.example`)
- [ ] **One-command verification:** `./mvnw verify` runs unit, `@WebMvcTest`, `@DataJpaTest`, and `Testcontainers` + `WireMock` tests cleanly
- [ ] **Production defaults verified:** `open-in-view=false`, `ddl-auto=validate`, Flyway migrations, `EnumType.STRING`, `ProblemDetail` errors, non-root `Dockerfile`, MDC JSON logging
- [ ] **Interview Defense Ready:** Can explain *why* each tradeoff exists (`IDENTITY` vs `SEQUENCE`, `Testcontainers` vs H2, `open-in-view=false`, refresh token rotation, external APIs outside `@Transactional`)

---

**Previous:** [Stage 7 — Automated Testing, Observability & Shipping](./07-testing-observability-and-shipping.md) | **Index:** [Roadmap Overview](./00-overview.md)
