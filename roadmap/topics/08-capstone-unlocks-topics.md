# Stage 8 Topic Roadmap: Capstone Project & Scale Unlocks

- **Deep Guide:** [08-capstone-and-scale-unlocks.md](../08-capstone-and-scale-unlocks.md)
- **Stage Goal:** Architect, build, test, and containerize one complete backend system independently, then follow an on-demand path for Redis, `Resilience4j`, `ShedLock`, Kafka/Outbox, Expand-and-Contract migrations, PgBouncer/Replicas, `k6` load testing, Virtual Threads, CI/CD, and modular architecture.

---

## Visual Topic Flow

```mermaid
flowchart TD
    T1["8.1 Capstone Spec (ER Schema, API & Invariants)"] --> T2["8.2 Full Build (Flyway, Security, Tests, Docker)"]
    T2 --> T3["8.3 Portfolio Polish & Architectural Defense"]
    T3 --> T4["8.4 Unlock: Redis Caching & Resilience4j"]
    T3 --> T5["8.5 Unlock: Scheduled Jobs (ShedLock) & Kafka/Outbox"]
    T3 --> T6["8.6 Unlock: Expand-and-Contract, Replicas & PgBouncer"]
    T3 --> T7["8.7 Unlock: Virtual Threads, k6 Load Testing & CI/CD"]
    T3 --> T8["8.8 Unlock: Spring Modulith -> Microservices"]
```

---

## Detailed Topic Roadmap

### 8.1 Capstone Architecture & Spec (`Core`)
Pick **one** project (Multi-Tenant Workspace Tracker **or** E-Commerce Order & Inventory Backend):
- [ ] ER schema diagram (tables, FKs, composite indexes, `CHECK` constraints)
- [ ] REST API contract (endpoints, status codes, `ProblemDetail` errors, DTO `record`s)
- [ ] Concurrency & security invariants (tenant/IDOR isolation, `@Version` / atomic stock SQL, `Idempotency-Key`, external `RestClient` outside `@Transactional`)
- **Mastery Check:** Write a concise `README.md` / `design.md` spec before writing your first controller.

### 8.2 End-to-End Implementation (`Core`)
- [ ] Flyway migrations + `ddl-auto=validate` + `open-in-view=false` + `EnumType.STRING`
- [ ] Layered architecture with zero exposed `@Entity` types and zero N+1 queries
- [ ] Stateless JWT + hashed refresh-token rotation + RBAC & ownership checks
- [ ] Full `JUnit 5` + `@WebMvcTest` + `@DataJpaTest` + `Testcontainers` + `WireMock` + `Awaitility` + concurrency test suite
- [ ] `.dockerignore`, non-root multi-stage `Dockerfile` (`HEALTHCHECK`), and `docker-compose.yml`
- **Mastery Check:** Fresh clone runs `./mvnw verify` and `docker compose up --build` cleanly on first try.

### 8.3 Portfolio Polish & Interview Defense (`Core`)
- [ ] `.env.example` (zero secrets in Git history) + clear `README.md` with quickstart & Swagger link
- [ ] Defend every tradeoff (`open-in-view=false`, `IDENTITY` vs `SEQUENCE`, `Testcontainers` vs H2, refresh token revocation, external APIs outside `@Transactional`)
- **Mastery Check:** Explain any schema, security, JVM, or transaction choice in your repo in under 60 seconds.

---

## On-Demand Scale Unlocks (Learn Only When Needed)

### 8.4 Redis Caching & `Resilience4j` (`Unlock`)
- [ ] Cache-aside (`@Cacheable`, `@CachePut`, `@CacheEvict`), TTLs, invalidation & stampede awareness
- [ ] **Resilience4j:** Circuit breakers, retries with **exponential backoff + jitter**, bulkheads (never retry non-idempotent `POST` without `Idempotency-Key`)

### 8.5 Scheduled Jobs (`ShedLock`) & Messaging (`Unlock`)
- [ ] `@Scheduled` jobs + **ShedLock** (DB/Redis lock preventing duplicate cron runs across replicas)
- [ ] `@Async` (bounded pool) vs **RabbitMQ** / **Apache Kafka** (idempotent consumers, DLQ, **Transactional Outbox**)

### 8.6 Zero-Downtime Migrations, Read Replicas & PgBouncer (`Unlock`)
- [ ] **Expand-and-Contract** Flyway migrations (never drop/rename live columns in one rolling deploy)
- [ ] Postgres **Read Replicas** (`readOnly` routing) & **PgBouncer** connection pooling + API deprecation compatibility

### 8.7 Virtual Threads, `k6` Load Testing & CI/CD (`Unlock`)
- [ ] `spring.threads.virtual.enabled=true` + `CompletableFuture` timeouts + pinning awareness
- [ ] Benchmarking throughput & p95/p99 latency with **`k6`** / **Gatling** before claiming scale
- [ ] GitHub Actions CI (`./mvnw verify` with Testcontainers + Spotless/JaCoCo) + cloud container deploy (Railway / Fly.io / AWS ECS)

### 8.8 Modular Monolith → Microservices (`Unlock`)
- [ ] **Spring Modulith** module boundaries first; microservices only when org scale justifies OpenTelemetry tracing & eventual consistency

---

**Previous:** [Stage 7 Topic Roadmap](./07-testing-ops-docker-topics.md) | **Topics Index:** [00-topics-index.md](./00-topics-index.md) | **Overview:** [00-overview.md](../00-overview.md)
