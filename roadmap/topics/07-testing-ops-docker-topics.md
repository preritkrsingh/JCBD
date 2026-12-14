# Stage 7 Topic Roadmap: Automated Testing, Observability & Shipping

- **Deep Guide:** [07-testing-observability-and-shipping.md](../07-testing-observability-and-shipping.md)
- **Stage Goal:** Master the full test pyramid (including Spring test context caching, `WireMock`, `Awaitility`, ArchUnit, and concurrency races), JSON logging + Micrometer metrics, and hardened multi-stage Docker builds.

---

## Visual Topic Flow

```mermaid
flowchart TD
    T1["7.1 Unit Tests (JUnit 5, AssertJ, Mockito)"] --> T2["7.2 Web/Security Slice (@WebMvcTest + MockMvc)"]
    T2 --> T3["7.3 Data Slice (@DataJpaTest + Testcontainers)"]
    T3 --> T4["7.4 Integration (Context Reuse, WireMock, Awaitility & Races)"]
    T4 --> T5["7.5 Structured JSON Logging (SLF4J + MDC)"]
    T5 --> T6["7.6 Actuator, Micrometer Metrics & JVM Diagnostics"]
    T6 --> T7["7.7 .dockerignore, Multi-Stage Dockerfile & Compose"]
    T7 --> CP["Checkpoint: Tested & Dockerized Backend"]
```

---

## Detailed Topic Roadmap

### 7.1 Unit Tests (`JUnit 5` + `AssertJ` + `Mockito`) (`Core`)
- [ ] `@Test`, `@BeforeEach`, `@ParameterizedTest`, `@DisplayName`, `Clock.fixed(...)`
- [ ] AssertJ fluent assertions & `@ExtendWith(MockitoExtension.class)`
- **Mastery Check:** Cover domain and service edge cases in sub-second tests without booting Spring.

### 7.2 Web & Security Slice Tests (`@WebMvcTest` + `MockMvc`) (`Core`)
- [ ] Routing, Jackson serialization, `@Valid` `400` `ProblemDetail`, `@RestControllerAdvice`
- [ ] Importing `SecurityFilterChain` to assert `401` and `403` filter rules
- **Mastery Check:** Verify validation failures and role denials return exact `ProblemDetail` payloads.

### 7.3 Data Slice Tests (`@DataJpaTest` + `Testcontainers`) (`Important`)
- [ ] `@DataJpaTest` + `@AutoConfigureTestDatabase(replace = NONE)` + PostgreSQL `Testcontainers`
- [ ] Verifying Flyway constraints, custom `@Query`, `Specification<T>`, and N+1 limits
- **Mastery Check:** Test a unique constraint and a `Specification` filter query against real Postgres.

### 7.4 Integration, Context Reuse, `WireMock`, `Awaitility` & Races (`Core`)
- [ ] Singleton `AbstractIntegrationTest` (`@ServiceConnection` Postgres) avoiding `@DirtiesContext` / context cache misses
- [ ] `RANDOM_PORT` `@Transactional` rollback trap (explicit cleanup/isolation)
- [ ] **`WireMock`** for `RestClient` timeouts, `500`s, and retries
- [ ] **`Awaitility`** (`await().atMost(...)`) replacing flaky `Thread.sleep` for async listeners
- [ ] `ExecutorService` + `CountDownLatch` concurrency test proving `409 Conflict` (`@Version`)
- [ ] **ArchUnit** layering tests + **JaCoCo** / **Spotless** CI checks (`Important`)
- **Mastery Check:** Run an end-to-end suite reusing one Testcontainers Postgres instance with WireMock, Awaitility, and concurrency verification.

### 7.5 Structured JSON Logging (`SLF4J` + MDC) (`Core`)
- [ ] Parameterized SLF4J logging (`log.info("Order {} paid", id)`) & log levels
- [ ] `OncePerRequestFilter` setting `MDC.put("requestId", ...)` and calling `MDC.clear()` in `finally`
- [ ] JSON structured console output in `prod`; zero leaked secrets/JWTs/PII
- **Mastery Check:** Send `X-Request-Id: req-99` and verify JSON log lines carry `requestId: "req-99"`.

### 7.6 Actuator, Micrometer Metrics & JVM Diagnostics (`Core`)
- [ ] Safe `/actuator/health` (readiness/liveness), `/actuator/metrics`, `/actuator/prometheus` (lock down `/env` & `/heapdump`)
- [ ] Custom Micrometer `Counter` & `Timer` (`MeterRegistry`) (`Important`)
- [ ] `server.shutdown=graceful` + `jstack` & `-XX:+HeapDumpOnOutOfMemoryError` awareness
- **Mastery Check:** Record a custom `bookings.created` `Counter` and inspect it on `/actuator/metrics`.

### 7.7 `.dockerignore`, Multi-Stage `Dockerfile` & Compose (`Core`)
- [ ] `.dockerignore` excluding `.git`, `target`, `.idea`, `.env`
- [ ] Multi-stage `Dockerfile`: dependency cache → non-root `USER`, `HEALTHCHECK`, `-XX:MaxRAMPercentage=75.0` (plus `layertools` & `read_only` awareness)
- [ ] Full `docker-compose.yml` running `app` + `postgres` with healthchecks & resource limits
- **Mastery Check:** Boot with `docker compose up --build` and verify container status shows `(healthy)`.

---

### Skip in Stage 7 (`Ignore`)
- Kubernetes (`k8s`), Helm, Istio service meshes
- Full OpenTelemetry / Jaeger distributed tracing stacks
- H2 in-memory test databases

---

**Previous:** [Stage 6 Topic Roadmap](./06-security-topics.md) | **Next:** [Stage 8 Topic Roadmap — Capstone & Scale Unlocks](./08-capstone-unlocks-topics.md)
