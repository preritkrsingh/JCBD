# Stage 3: Backend Infrastructure — Maven, Local Docker, HTTP & SQL/JDBC

- **Prerequisites:** [Stage 2 — Modern Java, Collections & Concurrency Basics](./02-modern-java-and-concurrency-basics.md)
- **Topic Roadmap:** [03-infrastructure-topics.md](./topics/03-infrastructure-topics.md)
- **Goal:** Master Maven build internals, Docker Compose local networking & `.env` workflows, full HTTP/REST semantics (including caching & cookies), PostgreSQL modeling (`MVCC`, `JSONB`, `SKIP LOCKED`, `NULL` logic), and plain JDBC (including `RETURN_GENERATED_KEYS` and `NULL` primitive traps).
- **Outcome:** You understand every layer underneath Spring Boot and Hibernate—from Maven BOMs and Docker DNS to Postgres MVCC locks and safe JDBC mapping.

---

## Why This Stage Matters

Every Java backend sits between **HTTP/JSON** and **SQL**. Engineers who skip Maven BOM resolution, HTTP caching/cookies, SQL `NULL` 3-valued logic, Postgres MVCC/row locks, or JDBC's `getInt()` null-to-zero bug get blindsided by silent build mismatches, broken joins, and production deadlocks once frameworks enter the stack.

---

## 1. Maven (Build, Repositories, BOMs & Plugins)

### Directory Layout & Repositories
```text
my-backend/
├── mvnw / mvnw.cmd           # Maven Wrapper (pins exact Maven version)
├── pom.xml                   # Project Object Model
└── src/
    ├── main/java/            # App source code
    ├── main/resources/       # application.yml, SQL migrations, templates
    └── test/java/            # Tests
```
- **Repositories:** Local cache (`~/.m2/repository`) ← Maven Central / private Artifactory.
- **`<properties>`, Scopes & BOMs:** `groupId`, `artifactId`, `version`, `<maven.compiler.release>21</maven.compiler.release>`; scopes (`compile`, `runtime` for JDBC drivers, `test`); `<dependencyManagement>` BOMs aligning 100+ library versions automatically.
- **Plugins, Profiles & Multi-Module Awareness:**
  - `maven-compiler-plugin`, `maven-surefire-plugin` (`./mvnw test`), `./mvnw dependency:tree`.
  - `-DskipTests` (compiles tests, skips running) vs `-Dmaven.test.skip=true` (skips compiling tests too).
  - Aware of `<profiles>` and multi-module parent POMs (`<modules>`) used in larger backend repos.

```mermaid
flowchart LR
    POM["pom.xml + BOMs"] --> M2["Local Cache (~/.m2)"]
    CENTRAL["Maven Central"] -->|"Download missing deps"| M2
    SRC["src/main + src/test"] --> COMP["./mvnw compile & test"]
    M2 --> COMP
    COMP --> JAR["target/app.jar"]
```

---

## 2. Docker for Local Development (Consumer Level)

Run an isolated PostgreSQL container per project without polluting your OS:
```yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: app_db
      POSTGRES_USER: app_user
      POSTGRES_PASSWORD: ${DB_PASSWORD:-dev_password}
    ports:
      - "5432:5432"
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app_user -d app_db"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  pg_data:
```
- **Compose Networking & `.env`:** Services on the same Compose network talk via **service name DNS** (`postgres:5432`), while your host IDE connects to `localhost:5432`. Keep local defaults in `.env` (git-ignored).
- **Daily Commands:** `docker compose up -d`, `ps`, `logs -f`, `exec postgres psql -U app_user -d app_db`, `docker stats`, `docker compose down` (`-v` wipes volume). *(Building your own app `Dockerfile` comes in Stage 7.)*

```mermaid
flowchart LR
    IDE["Java App on Host (localhost:5432)"] -->|"Port 5432:5432"| PG["Postgres Container (postgres:16-alpine)"]
    APP_C["App Container (Stage 7)"] -.->|"Compose DNS (postgres:5432)"| PG
    PG <--> VOL[("Named Volume: pg_data")]
```

---

## 3. HTTP, REST Semantics, Caching & Cookies

### Anatomy, Content Negotiation & URL Hygiene
- **Request:** `Method` + `Path` + `Query Params` (URL-encoded) + `Headers` (`Content-Type`, `Accept`, `Authorization`) + `Body`.
- **Content Negotiation & Compression:** `Accept: application/json`, `Content-Type: application/json`, and `Accept-Encoding: gzip`.
- **Caching Headers:** `Cache-Control`, `ETag` + `If-None-Match` (`304 Not Modified` to save bandwidth on unchanged reads).
- **Cookies vs. `Authorization` Headers:** Know `HttpOnly`, `Secure`, and `SameSite` cookie attributes (essential context for Stage 6 CSRF vs Bearer token security).
- **API Versioning & TLS:** Prefix routes (`/api/v1/...`); reverse proxies (Nginx/ALB) terminate HTTPS/TLS in front of your Java app.

### Methods, Idempotency & Status Codes
| Method | Purpose | Idempotent? | Typical Success Status |
| :--- | :--- | :--- | :--- |
| `GET` | Read resource(s) | Yes (Safe) | `200 OK` (`304` if cached) |
| `POST` | Create / trigger action | **No** (use `Idempotency-Key` on retries) | `201 Created` (`Location`), `202 Accepted` (async job), `200 OK` |
| `PUT` | Full replacement | Yes | `200 OK` / `204 No Content` |
| `PATCH` | Partial update | Not strictly | `200 OK` |
| `DELETE` | Remove resource | Yes | `204 No Content` |

- **Error Status Codes:** `400`, `401`, `403`, `404`, `409`, `429 Too Many Requests`, `500`, `504`.

```mermaid
flowchart TD
    REQ["Incoming HTTP Request"] --> AUTH{"Valid credentials?"}
    AUTH -->|"No"| S401["401 Unauthorized"]
    AUTH -->|"Yes"| PERM{"Has permission?"}
    PERM -->|"No"| S403["403 Forbidden"]
    PERM -->|"Yes"| VAL{"Valid JSON & fields?"}
    VAL -->|"No"| S400["400 Bad Request"]
    VAL -->|"Yes"| EX{"Target exists / no conflict?"}
    EX -->|"Missing"| S404["404 Not Found"]
    EX -->|"Conflict"| S409["409 Conflict"]
    EX -->|"OK"| OK["200 OK / 201 Created / 204 No Content"]
```
- **Tooling:** `curl -i`, IntelliJ `.http` request files, Postman/Insomnia.

---

## 4. Relational Modeling & SQL (PostgreSQL)

### Schema Design, Keys, `JSONB` & Constraints
- **Types:** `BIGINT GENERATED ALWAYS AS IDENTITY` or `UUID`; `TEXT`/`VARCHAR`; `TIMESTAMPTZ` (UTC); `BIGINT` minor units or `NUMERIC(19,4)` for money (**never `FLOAT`**).
- **`JSONB` Column Awareness:** PostgreSQL's binary `JSONB` (+ GIN index) lets you store flexible metadata alongside strict relational tables without adding MongoDB!
- **Keys & Integrity:** Surrogate vs natural keys, composite primary keys (`PRIMARY KEY (user_id, role_id)` for M:N join tables), `NOT NULL`, `UNIQUE`, `CHECK`, `ON DELETE RESTRICT` vs `CASCADE` vs `SET NULL`.
- **Triggers & Stored Procedures:** Know they exist, and why modern Java backends keep business logic in testable Java services rather than hidden DB triggers.

### Core SQL, `NULL` 3-Valued Logic & Advanced Clauses
- **`NULL` Trap:** `NULL = NULL` is `UNKNOWN` (falsy)! Always use `IS NULL`, `IS NOT NULL`, `COALESCE(val, 0)`, and `ORDER BY due_date ASC NULLS LAST`.
- **Joins & Sets:** `INNER JOIN`, `LEFT JOIN`, self-joins, `GROUP BY` + `HAVING` (vs `WHERE`), `DISTINCT`, `UNION ALL` (fast) vs `UNION` (dedup).
- **Upserts, CTEs, Views & Windows:** `INSERT ... ON CONFLICT (email) DO UPDATE SET ...`, `WITH ... AS` CTEs, views, and `ROW_NUMBER() OVER (...)`.
- **Pagination:** Offset (`LIMIT`/`OFFSET`) vs cursor/keyset pagination (`WHERE created_at < ? ORDER BY created_at DESC LIMIT 20`).

### Indexes, `EXPLAIN ANALYZE`, MVCC & Locking
- Postgres indexes `PK` and `UNIQUE` automatically—**NOT `FOREIGN KEY`s**. Index FKs and filter/sort columns respecting leftmost composite-key order.
- Use `EXPLAIN ANALYZE` to catch slow `Seq Scan`s.
- **MVCC & Isolation:** PostgreSQL's Multi-Version Concurrency Control ensures readers don't block writers and writers don't block readers (`READ COMMITTED` default vs `REPEATABLE READ` vs `SERIALIZABLE`).
- **Transactions & Locks:** `BEGIN; ... SAVEPOINT; ... COMMIT / ROLLBACK;`, atomic conditional updates, `SELECT ... FOR UPDATE` (and **`SKIP LOCKED`** for DB-backed job queues!), plus locking rows in a consistent order to prevent DB deadlocks.

---

## 5. Plain JDBC & Connection Pooling

- **HikariCP:** Keeps warm pooled connections instead of paying ~30 ms TCP/auth cost per request.
- **`PreparedStatement`:** Always use `?` placeholders (prevents SQL injection).
- **Subtle JDBC Traps & Features:**
  - **Null Primitive Trap:** `rs.getInt("age")` silently returns `0` when the SQL column is `NULL`! Use `rs.getObject("age", Integer.class)` for nullable columns.
  - **`Statement.RETURN_GENERATED_KEYS`:** Retrieve database-generated IDs after `INSERT`.
  - **Transactions & Batches:** `conn.setAutoCommit(false)` → `commit()` / `rollback()`; `addBatch()` / `executeBatch()` for bulk writes; checking `SQLException.getSQLState()` (e.g., `"23505"` unique violation).

```mermaid
sequenceDiagram
    participant App as Java Service
    participant Pool as HikariCP Pool
    participant PG as PostgreSQL
    App->>Pool: dataSource.getConnection()
    Pool-->>App: Borrow warm connection
    App->>PG: setAutoCommit(false) + PreparedStatement 1
    App->>PG: PreparedStatement 2
    alt Both succeed
        App->>PG: commit()
    else Error / SQLException
        App->>PG: rollback()
    end
    App->>Pool: conn.close() (returns to pool)
```

---

## What to Ignore for Now

| Topic | Why Skip It Here |
| :--- | :--- |
| **Gradle DSL Authoring** | Master Maven first; Gradle is easy to pick up later if needed. |
| **NoSQL (MongoDB, Cassandra, DynamoDB)** | PostgreSQL + `JSONB` handles relational and semi-structured data cleanly. |
| **Custom `Dockerfile`s & Kubernetes** | Wait until Stage 7; right now Docker is your local DB runner. |
| **Sharding & Multi-Master Replication** | Premature scale complexity. |

---

## Recommended Resources
- [Apache Maven — Guides](https://maven.apache.org/guides/index.html)
- [PostgreSQL Tutorial & SQL Reference](https://www.postgresql.org/docs/current/tutorial.html)
- [Use The Index, Luke!](https://use-the-index-luke.com/)
- [MDN — HTTP Overview](https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview)

---

## Real-World Lab & Checkpoint: Transactional JDBC Transfer CLI

Build a Maven + HikariCP + PostgreSQL CLI app:
- [ ] `pom.xml` with `./mvnw`, `postgresql` (`runtime`), and `HikariCP`
- [ ] `docker-compose.yml` using `.env` defaults, healthcheck, and persistent volume
- [ ] Schema (`accounts`, `transfers`, composite index, `CHECK`, `ON DELETE RESTRICT`)
- [ ] Uses `PreparedStatement`, `Statement.RETURN_GENERATED_KEYS`, `rs.getObject(..., Integer.class)` for nullable fields, `executeBatch()`, and `SQLState "23505"` mapping
- [ ] Locks accounts in sorted ID order (`SELECT ... FOR UPDATE`) inside an explicit `commit()`/`rollback()` transaction, verified with `EXPLAIN ANALYZE`

---

**Previous:** [Stage 2 — Modern Java, Collections & Concurrency Basics](./02-modern-java-and-concurrency-basics.md) | **Next:** [Stage 4 — Spring Boot Core & REST API Design](./04-spring-boot-and-rest-apis.md)
