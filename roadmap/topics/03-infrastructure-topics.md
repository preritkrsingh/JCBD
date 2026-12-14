# Stage 3 Topic Roadmap: Backend Infrastructure (Maven, Docker Dev, HTTP & SQL/JDBC)

- **Deep Guide:** [03-maven-docker-dev-and-sql-jdbc.md](../03-maven-docker-dev-and-sql-jdbc.md)
- **Stage Goal:** Master Maven internals/BOMs, local Compose networking & `.env`, HTTP caching/cookies/semantics, PostgreSQL modeling (`MVCC`, `JSONB`, `SKIP LOCKED`, `NULL` logic), and plain JDBC edge cases.

---

## Visual Topic Flow

```mermaid
flowchart TD
    T1["3.1 Maven Layout, BOMs, Profiles & Plugins"] --> T2["3.2 Docker Compose, DNS Networking & .env"]
    T1 --> T3["3.3 HTTP Methods, Caching, Cookies & TLS"]
    T2 --> T4["3.4 Postgres Schema, Composite Keys & JSONB"]
    T4 --> T5["3.5 Joins, NULL 3-Valued Logic, Upserts & Windows"]
    T5 --> T6["3.6 Indexes, EXPLAIN ANALYZE, MVCC & Row Locks"]
    T6 --> T7["3.7 HikariCP, JDBC Null/Key Traps, Batches & SQLState"]
    T3 --> CP["Checkpoint: Transactional JDBC Transfer CLI"]
    T7 --> CP
```

---

## Detailed Topic Roadmap

### 3.1 Maven Build, BOMs, Profiles & Plugins (`Core`)
- [ ] Layout (`src/main/{java,resources}`, `src/test/java`) & `~/.m2/repository` vs Maven Central
- [ ] `pom.xml`, `<properties>`, scopes (`compile`, `runtime`, `test`), `<dependencyManagement>` BOMs
- [ ] `./mvnw`, `compiler`/`surefire` plugins, `./mvnw dependency:tree`, `-DskipTests` vs `-Dmaven.test.skip=true`, multi-module awareness
- **Mastery Check:** Trace a transitive version override via `./mvnw dependency:tree` and explain why JDBC drivers use `runtime` scope.

### 3.2 Docker Compose, Networking & `.env` (`Core`)
- [ ] `docker-compose.yml` (`postgres:16-alpine`, `.env` defaults, port `5432`, named volume, `pg_isready` healthcheck)
- [ ] Compose service DNS (`postgres:5432` vs host `localhost:5432`)
- [ ] `docker compose up -d`, `ps`, `logs -f`, `exec postgres psql`, `docker stats`, `down -v`
- **Mastery Check:** Boot Postgres with `.env` overrides, inspect container stats, and connect via `psql`.

### 3.3 HTTP Semantics, Caching, Cookies & TLS (`Core`)
- [ ] URL encoding, `Accept` / `Content-Type` negotiation, `gzip` compression
- [ ] `Cache-Control`, `ETag` / `If-None-Match` (`304 Not Modified`)
- [ ] Cookies (`HttpOnly`, `Secure`, `SameSite`) vs `Authorization` header
- [ ] Methods, idempotency, status codes (`200`, `201`, `202 Accepted`, `204`, `400`, `401`, `403`, `404`, `409`, `429`, `500`, `504`)
- [ ] API versioning (`/api/v1/`), TLS reverse-proxy termination, `curl` / `.http` testing
- **Mastery Check:** Explain when to return `202 Accepted` vs `201 Created`, and `304 Not Modified` for `ETag` reads.

### 3.4 PostgreSQL Schema, Composite Keys & `JSONB` (`Core`)
- [ ] Types (`BIGINT IDENTITY`, `UUID`, `TEXT`, `TIMESTAMPTZ`, `BIGINT` cents / `NUMERIC`—never `FLOAT`), `JSONB` + GIN awareness
- [ ] Surrogate vs natural keys, composite PKs (`PRIMARY KEY (user_id, role_id)`), `CHECK`, `ON DELETE RESTRICT`/`CASCADE`/`SET NULL`
- [ ] Why modern Java backends avoid business logic inside DB triggers/stored procedures
- **Mastery Check:** Model a M:N junction table with composite PK, `CHECK`, and `ON DELETE RESTRICT`.

### 3.5 SQL Queries, `NULL` Logic, Upserts & Windows (`Core`)
- [ ] `NULL` 3-valued logic (`IS NULL`, `COALESCE`, `NULLS LAST`—never `= NULL`)
- [ ] `INNER JOIN`, `LEFT JOIN`, self-joins, `GROUP BY` + `HAVING`, `DISTINCT`, `UNION ALL` vs `UNION`
- [ ] Offset vs keyset/cursor pagination
- [ ] Upserts (`INSERT ... ON CONFLICT DO UPDATE`), CTEs (`WITH`), views, window functions (`ROW_NUMBER()`)
- **Mastery Check:** Write an upsert and a keyset-paginated query handling `NULL` sort fields cleanly.

### 3.6 Indexes, `EXPLAIN ANALYZE`, MVCC & Row Locks (`Core`)
- [ ] Explicit indexes on `FOREIGN KEY`s + leftmost composite-key order + `EXPLAIN ANALYZE` (`Seq` vs `Index Scan`)
- [ ] Postgres **MVCC** intuition & isolation (`READ COMMITTED` vs `REPEATABLE READ`)
- [ ] Transactions (`BEGIN`/`SAVEPOINT`/`COMMIT`/`ROLLBACK`), `SELECT ... FOR UPDATE` (+ `SKIP LOCKED`), consistent lock ordering against deadlocks
- **Mastery Check:** Explain how MVCC prevents readers from blocking writers and how sorted lock ordering prevents deadlocks.

### 3.7 HikariCP & Plain JDBC Edge Cases (`Core`)
- [ ] `HikariDataSource` pooling vs per-request TCP handshake cost
- [ ] `PreparedStatement` `?` binding (SQLi defense) & `Statement.RETURN_GENERATED_KEYS`
- [ ] **Null primitive trap:** `rs.getObject("col", Integer.class)` vs `rs.getInt("col")` returning `0` on `NULL`
- [ ] Manual `commit()`/`rollback()`, `addBatch()`/`executeBatch()`, `SQLState "23505"` handling
- **Mastery Check:** Insert rows returning generated keys, read nullable integers safely, and handle `SQLState 23505` inside a transaction.

---

### Skip in Stage 3 (`Ignore`)
- Gradle build DSL authoring
- NoSQL databases (MongoDB, Cassandra, DynamoDB)
- Custom `Dockerfile`s, Kubernetes, sharding/replication

---

**Previous:** [Stage 2 Topic Roadmap](./02-modern-java-topics.md) | **Next:** [Stage 4 Topic Roadmap — Spring Boot Core & REST APIs](./04-spring-boot-topics.md)
