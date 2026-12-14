# Stage 5 Topic Roadmap: Persistence, Transactions & Schema Migrations

- **Deep Guide:** [05-jpa-transactions-and-flyway.md](../05-jpa-transactions-and-flyway.md)
- **Stage Goal:** Master Flyway, `open-in-view=false`, `EnumType.STRING`, `@MappedSuperclass`, `getReferenceById`, `@Modifying` cache clearing, `Specification<T>`, `SEQUENCE` batching, `AFTER_COMMIT` events, and HikariCP sizing.

---

## Visual Topic Flow

```mermaid
flowchart TD
    T1["5.1 Flyway & ddl-auto=validate"] --> T2["5.2 open-in-view=false, @MappedSuperclass, EnumType.STRING & JSONB"]
    T2 --> T3["5.3 Persistence Context, getReferenceById & @Modifying"]
    T3 --> T4["5.4 Relationships, LAZY & Cascade Safety"]
    T4 --> T5["5.5 N+1 Fixes, Projections & Specification&lt;T&gt;"]
    T5 --> T6["5.6 Safe Pagination & SEQUENCE Batching"]
    T6 --> T7["5.7 Transactions, AFTER_COMMIT, @Version & HikariCP Sizing"]
    T7 --> CP["Checkpoint: Postgres + Flyway API"]
```

---

## Detailed Topic Roadmap

### 5.1 Flyway Migrations & Validation Mode (`Core`)
- [ ] `spring.jpa.hibernate.ddl-auto=validate` (never `update` in prod)
- [ ] Versioned scripts in `db/migration/` (`V1__init.sql`, `V2__...`) & checksum immutability
- **Mastery Check:** Evolve a schema with `V3__...sql` and verify Hibernate validates cleanly.

### 5.2 `open-in-view=false`, Entity Design & `JSONB` (`Core`)
- [ ] `spring.jpa.open-in-view=false`
- [ ] `@MappedSuperclass` (`BaseAuditEntity` with `id`, `@CreatedDate`, `@LastModifiedDate`, `@Version`)
- [ ] **`@Enumerated(EnumType.STRING)`** (never `ORDINAL`)
- [ ] `@Embeddable`/`@Embedded` value objects + Hibernate 6 `@JdbcTypeCode(SqlTypes.JSON)` for Postgres `JSONB`
- [ ] Entity `equals()`/`hashCode()` & strict Entity-to-DTO boundary
- **Mastery Check:** Explain why `EnumType.ORDINAL` breaks existing data and why `@Entity` types must never leave controllers.

### 5.3 Persistence Context, `getReferenceById` & `@Modifying` (`Core`)
- [ ] States: Transient → Managed (dirty checking) → Detached → Removed
- [ ] `getReferenceById(id)` vs `findById(id)` (associating FKs without an extra `SELECT`)
- [ ] `@Modifying(clearAutomatically = true, flushAutomatically = true)` on bulk JPQL updates/deletes
- **Mastery Check:** Associate a booking with an event using `getReferenceById` and run a bulk `@Modifying` update without stale cache reads.

### 5.4 Relationships, `LAZY` Fetching & Cascades (`Core`)
- [ ] Overriding `@ManyToOne(fetch = FetchType.LAZY)` / `@OneToOne(fetch = FetchType.LAZY)`
- [ ] `@OneToMany(mappedBy = ...)` & safe `CascadeType.REMOVE` / `orphanRemoval` boundaries
- **Mastery Check:** Resolve a deliberate `LazyInitializationException` cleanly inside the service layer.

### 5.5 N+1 Fixes, Projections & `Specification<T>` (`Core`)
- [ ] `hibernate.generate_statistics=true` query counting in `dev`/tests
- [ ] DTO projections (preferred for reads), `JOIN FETCH`, `@EntityGraph`
- [ ] Dynamic multi-filter search via **`Specification<T>`** (and jOOQ awareness for complex SQL)
- **Mastery Check:** Build a `?status=&from=&to=&q=` search endpoint using `Specification<T>` + DTO projection with zero N+1 queries.

### 5.6 Safe Pagination & `SEQUENCE` Batching (`Core`)
- [ ] `Pageable`, `Page<ResponseDto>`, `max-page-size=100` cap
- [ ] Avoiding `Pageable + JOIN FETCH` (`HHH90003004` in-memory pagination trap)
- [ ] `GenerationType.SEQUENCE` (`allocationSize = 50`) + `hibernate.jdbc.batch_size` (`Important`)
- **Mastery Check:** Batch-insert 100 entities using `SEQUENCE` and verify batched SQL execution.

### 5.7 Transactions, `AFTER_COMMIT`, `@Version` & Pool Sizing (`Core`)
- [ ] `@Transactional` (`readOnly = true`), `REQUIRED` vs `REQUIRES_NEW`, never calling external APIs inside `@Transactional`
- [ ] `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)` for emails/webhooks
- [ ] `@Version` optimistic locking → `409 Conflict`
- [ ] HikariCP `maximum-pool-size` intuition (why modest pool sizes outperform huge pools) (`Important`)
- **Mastery Check:** Move email dispatch to an `AFTER_COMMIT` listener so rolled-back bookings never send emails.

---

### Skip in Stage 5 (`Ignore`)
- Hibernate 2nd-level distributed caches
- CQRS / Event Sourcing
- Multi-tenant database sharding

---

**Previous:** [Stage 4 Topic Roadmap](./04-spring-boot-topics.md) | **Next:** [Stage 6 Topic Roadmap — Security & Access Control](./06-security-topics.md)
