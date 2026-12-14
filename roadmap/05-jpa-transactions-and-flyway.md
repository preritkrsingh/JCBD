# Stage 5: Persistence, Transactions & Schema Migrations

- **Prerequisites:** [Stage 4 — Spring Boot Core & REST API Design](./04-spring-boot-and-rest-apis.md)
- **Topic Roadmap:** [05-persistence-topics.md](./topics/05-persistence-topics.md)
- **Goal:** Connect your Spring Boot API to PostgreSQL cleanly with Flyway and Spring Data JPA—mastering `open-in-view=false`, `getReferenceById`, `@MappedSuperclass`, `JSONB`, `@Modifying` cache clearing, `AFTER_COMMIT` events, HikariCP sizing, and N+1/pagination safety.
- **Outcome:** Your schema evolves safely via Flyway, queries stay fast and N+1-free, bulk updates don't leave stale cache state, and concurrent writes are protected.

---

## Why This Stage Matters

Hibernate makes simple CRUD feel effortless—and makes it equally easy to corrupt enum columns with `ORDINAL`, disable JDBC batching with `IDENTITY`, blow up memory on `Pageable + JOIN FETCH`, leave stale entities in memory after a bulk `@Query`, or starve HikariCP by calling external APIs inside `@Transactional`. Knowing how Hibernate's Persistence Context and PostgreSQL interact prevents these costly production bugs.

---

## 1. Schema Migrations with Flyway

- **Production Rule:** Set `spring.jpa.hibernate.ddl-auto=validate` (never `update` or `create-drop`). Hibernate verifies mappings; **Flyway** owns all schema changes.
- **Versioned SQL Files:** `src/main/resources/db/migration/V1__init.sql`, `V2__add_bookings_indexes.sql`.
- **Immutability Rule:** Never edit an already-applied migration (breaks checksums); always add `V3__...sql`.

```mermaid
flowchart LR
    V1["V1__init.sql + V2__...sql"] --> FW["Flyway Runner (App Startup)"]
    FW -->|"Check checksums & apply new"| HIST[("flyway_schema_history")]
    FW --> PG[("PostgreSQL Schema")]
    PG --> VAL{"Hibernate ddl-auto=validate"}
    VAL -->|"Matches @Entity"| UP["App Starts"]
    VAL -->|"Mismatch"| FAIL["Fail Fast at Boot"]
```

---

## 2. JPA Entities, Persistence Context & Production Settings

### Turn Off Open-Session-In-View (`open-in-view: false`)
Always set **`spring.jpa.open-in-view: false`** so DB connections aren't held open during controller JSON serialization and lazy-loading bugs fail loudly in dev rather than starving HikariCP under production load.

### Entity Design, Base Classes & Mapping Rules
- **`protected` no-arg constructor** required for Hibernate proxies.
- **`@MappedSuperclass`:** Extract shared `id`, `createdAt`, `updatedAt`, and `@Version` into a clean `BaseAuditEntity` with `@EnableJpaAuditing`.
- **`@Enumerated(EnumType.STRING)` ALWAYS:** Never use default `ORDINAL`—reordering enum values silently corrupts existing DB rows!
- **Value Objects & `JSONB`:** Use `@Embeddable`/`@Embedded` for `Money`/`Address`, and Hibernate 6 `@JdbcTypeCode(SqlTypes.JSON)` (or `AttributeConverter`) for PostgreSQL `JSONB` columns.
- **Never expose `@Entity` directly in controllers** & avoid relying on `null` DB-generated IDs inside `equals()`/`hashCode()` (use pre-assigned UUIDs, natural keys, or Hibernate-safe `instanceof` equality).

### Persistence Context, Dirty Checking & `getReferenceById()`
- Entity lifecycle: **Transient** → **Managed** (auto-flushed on commit via dirty checking) → **Detached** → **Removed**.
- **`getReferenceById(id)` vs. `findById(id)`:** When attaching an existing foreign key (`booking.setEvent(eventRepo.getReferenceById(eventId))`), `getReferenceById` creates a lazy proxy without firing an extra `SELECT`!
- **Bulk `@Modifying` Trap:** Bulk JPQL `UPDATE`/`DELETE` queries bypass the 1st-level cache—always add `@Modifying(clearAutomatically = true, flushAutomatically = true)` so managed entities in memory don't become stale!

```mermaid
stateDiagram-v2
    [*] --> Transient : new Entity()
    Transient --> Managed : save() / persist()
    Managed --> Managed : dirty checking auto-flushes on commit
    Managed --> Detached : transaction ends / clear()
    Detached --> Managed : merge()
    Managed --> Removed : delete()
    Removed --> [*] : commit DELETE
```

---

## 3. Relationships, N+1 Queries, Dynamic Search & Batching

- **Fetch & Cascade Safety:** Override `@ManyToOne(fetch = FetchType.LAZY)` and `@OneToOne(fetch = FetchType.LAZY)`. Restrict `CascadeType.REMOVE` / `orphanRemoval = true` strictly to owned child aggregates.
- **Fixing N+1 Queries:** Inspect SQL logs (`hibernate.generate_statistics=true` in `dev`/tests) and fix via **DTO constructor/interface projections**, `JOIN FETCH`, or `@EntityGraph`.

```mermaid
sequenceDiagram
    participant Svc as Service
    participant Repo as JPA / Hibernate
    participant DB as PostgreSQL
    Note over Svc,DB: Bad (N+1 Queries)
    Svc->>Repo: findAll() (20 orders)
    Repo->>DB: SELECT * FROM orders (1 query)
    loop For each of 20 orders
        Svc->>Repo: order.getItems()
        Repo->>DB: SELECT * FROM items WHERE order_id=? (+20 queries)
    end
    Note over Svc,DB: Good (DTO Projection / JOIN FETCH)
    Svc->>Repo: findSummaries()
    Repo->>DB: SELECT ... JOIN items (1 query total)
```
- **Pagination + `JOIN FETCH` Trap (`HHH90003004`):** Never combine `Pageable` with `JOIN FETCH` on a `@OneToMany` collection—Hibernate paginates in JVM memory! Always cap `spring.data.web.pageable.max-page-size=100`.
- **Dynamic Search (`Specification<T>`):** Use Spring Data JPA **`Specification<T>`** for multi-filter search endpoints (and know **jOOQ** exists for SQL-heavy reporting).
- **Batching:** PostgreSQL `GenerationType.IDENTITY` disables JDBC batch inserts; use **`GenerationType.SEQUENCE`** (`allocationSize = 50`) + `hibernate.jdbc.batch_size=50` for bulk writes.

---

## 4. Transactions, `AFTER_COMMIT` Events & Pool Sizing

- **`@Transactional` & Propagation:** Place on **service** methods (`readOnly = true` for reads); know `REQUIRED` vs `REQUIRES_NEW` (e.g., audit logs).
- **External-API Anti-Pattern:** **Never call slow external HTTP APIs inside `@Transactional`!** Fetch → call external API → persist in a short transaction.
- **`@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)`:** Trigger emails/webhooks *only after* the DB transaction commits so a rollback never sends phantom notifications!

```mermaid
sequenceDiagram
    participant Svc as BookingService
    participant Pay as External Payment API
    participant DB as PostgreSQL
    participant Ev as Email Listener (AFTER_COMMIT)
    Svc->>Pay: Charge card (OUTSIDE @Transactional)
    Pay-->>Svc: Payment confirmed
    Svc->>DB: Begin @Transactional + save Booking
    DB-->>Svc: Commit succeeded
    Svc-->>Ev: Fire BookingCreatedEvent
    Ev->>Ev: Send email (only because DB committed)
```
- **Optimistic Locking (`@Version`):** Prevent lost updates (`ObjectOptimisticLockingFailureException` → **`409 Conflict`**).
- **HikariCP Sizing Intuition:** Bigger pools aren't faster—keeping `maximum-pool-size` modest (often ~`10`–`20`, tuned to DB CPU cores + I/O) avoids Postgres context-switching and lock thrashing.

---

## What to Ignore for Now

| Topic | Why Skip It Here |
| :--- | :--- |
| **Hibernate 2nd-Level Distributed Cache** | Complex stale-cache issues; use explicit Redis caching later if needed. |
| **CQRS & Event Sourcing** | High architectural overhead for standard relational apps. |
| **Bidirectional `@OneToMany` Everywhere** | Prefer unidirectional `@ManyToOne` unless parent→child navigation is truly needed. |

---

## Recommended Resources
- [Spring Data JPA Reference Docs](https://docs.spring.io/spring-data/jpa/reference/)
- [Flyway Documentation](https://documentation.red-gate.com/fd)
- [Vlad Mihalcea — High-Performance Java Persistence](https://vladmihalcea.com/blog/)

---

## Real-World Lab & Checkpoint: PostgreSQL + Flyway Persistence Layer

Upgrade your Stage 4 Event Booking API to PostgreSQL:
- [ ] `open-in-view=false`, `ddl-auto=validate`, Flyway migrations, `@MappedSuperclass` auditing, `@Enumerated(EnumType.STRING)`, and `SEQUENCE` IDs
- [ ] Uses `getReferenceById` when associating foreign keys and `@Modifying(clearAutomatically = true, flushAutomatically = true)` on bulk updates
- [ ] Dynamic filtered + paginated search via `Specification<T>` + DTO projections (zero N+1 queries, no `HHH90003004`)
- [ ] `@Version` optimistic locking → `409`, external `RestClient` calls outside `@Transactional`, and `@TransactionalEventListener(AFTER_COMMIT)` for side effects

---

**Previous:** [Stage 4 — Spring Boot Core & REST API Design](./04-spring-boot-and-rest-apis.md) | **Next:** [Stage 6 — Security & Access Control](./06-security-and-access-control.md)
