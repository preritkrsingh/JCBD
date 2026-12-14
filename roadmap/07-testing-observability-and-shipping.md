# Stage 7: Automated Testing, Observability & Shipping

- **Prerequisites:** [Stage 6 — Security & Access Control](./06-security-and-access-control.md)
- **Topic Roadmap:** [07-testing-ops-docker-topics.md](./topics/07-testing-ops-docker-topics.md)
- **Goal:** Prove your entire secured, Postgres-backed backend works end-to-end—covering unit, slice, `Testcontainers`, `WireMock`, `Awaitility` async, and concurrency tests without slowing down Spring's test context cache—plus Micrometer metrics, JSON logging, and hardened Docker builds.
- **Outcome:** You run a fast, reliable test pyramid against real PostgreSQL, instrument metrics/logs cleanly, and package production-ready containers.

---

## Why This Stage Matters

Writing tests *after* persistence and security lets you verify the real system end-to-end (`401`/`403` filters, Flyway constraints, external HTTP mocks, async listeners, and optimistic locking races). Avoiding test-suite slowdowns (context cache misses) and container pitfalls (missing `.dockerignore`, unpinned JVM memory) keeps builds fast and deploys reliable.

---

## 1. The Complete Backend Testing Pyramid

### Layer 1: Unit Tests (`JUnit 5` + `AssertJ` + `Mockito`)
- Test domain rules in milliseconds (`@ExtendWith(MockitoExtension.class)`, `Clock.fixed(...)`, `@ParameterizedTest`, AssertJ).

### Layer 2: Web & Security Slice Tests (`@WebMvcTest` + `MockMvc`)
- Test routing, Jackson serialization, `@Valid` `400` `ProblemDetail`, `@RestControllerAdvice`, and `401`/`403` filter rules (`@MockitoBean` for services).

### Layer 3: Data Slice Tests (`@DataJpaTest` + `Testcontainers`)
- Verify custom `@Query`, `Specification<T>`, Flyway constraints, and `N+1` query counts using `@DataJpaTest` + `@AutoConfigureTestDatabase(replace = NONE)` + PostgreSQL `Testcontainers`.

### Layer 4: Full Integration, `WireMock`, `Awaitility` & Context Caching (`@SpringBootTest`)
- **Skip H2 In-Memory DBs:** Always test against real `postgres:16-alpine` via **Testcontainers** (`@ServiceConnection`).
- **Spring Test Context Caching (Keep Tests Fast!):** Every unique `@MockitoBean` or `@DirtiesContext` forces Spring to boot a brand-new `ApplicationContext` + Postgres container! Share **one** singleton Testcontainers base class (`AbstractIntegrationTest`) across integration tests so Spring boots once in ~3 seconds instead of 3 minutes.
- **`RANDOM_PORT` `@Transactional` Rollback Trap:** In `@SpringBootTest(webEnvironment = RANDOM_PORT)`, the HTTP server runs in another thread, so `@Transactional` on the test method does **NOT** roll back HTTP commits! Isolate tests with unique IDs or explicit table cleanup.
- **Mocking External APIs (`WireMock`):** Test `RestClient` timeouts, `500`s, `429`s, and JSON parsing deterministically against a local **WireMock** server.
- **Testing Async Events (`Awaitility`):** Never write flaky `Thread.sleep(2000)`! Use **`Awaitility.await().atMost(5, SECONDS).untilAsserted(...)`** to assert `@Async` / `@TransactionalEventListener` side effects cleanly.
- **Concurrency Race Test:** Fire parallel requests via `ExecutorService` + `CountDownLatch` and assert one succeeds (`201`) while the contender gets `409 Conflict` (`@Version`).
- **Code Quality Gates (`Important`):** Enforce layering via **ArchUnit** (`Controller` never depends on `Repository`), track coverage via **JaCoCo**, and enforce formatting via **Spotless** in Maven.

```mermaid
flowchart TD
    E2E["@SpringBootTest + Testcontainers + WireMock (Full Stack)"]
    DATA["@DataJpaTest + Testcontainers (Queries & Flyway)"]
    WEB["@WebMvcTest + MockMvc (Validation & 401/403 Slices)"]
    UNIT["Unit Tests: JUnit 5 + Mockito + AssertJ (Fastest, Most Numerous)"]
    E2E --- DATA --- WEB --- UNIT
```

---

## 2. Production Observability, Metrics & JVM Diagnostics

### Structured JSON Logging (`SLF4J` + Logback + MDC)
- Parameterized logging (`log.info("Order paid id={}", orderId)`—never `System.out.println`).
- **`OncePerRequestFilter` + MDC:** Put `requestId` (`X-Request-Id`) in `MDC.put(...)` and always call `MDC.clear()` in `finally` (`ThreadLocal` leak prevention!).
- Output **JSON logs** in `prod` (`logging.structured.format.console=logstash` or `logstash-logback-encoder`) and never log secrets/JWTs/PII.

```mermaid
sequenceDiagram
    participant C as Client
    participant F as CorrelationIdFilter
    participant MDC as SLF4J MDC (ThreadLocal)
    participant SVC as Service Logs
    C->>F: Request (optional X-Request-Id)
    F->>MDC: MDC.put("requestId", id)
    F->>SVC: Forward request
    SVC->>SVC: log.info("Order created") -> includes requestId
    F->>MDC: finally { MDC.clear() }
```

### Actuator, Micrometer Custom Metrics & JVM Diagnostics
- Expose safe endpoints (`/actuator/health`, liveness/readiness probes, `/actuator/metrics`, `/actuator/prometheus` if scraped internally); lock down `/env` and `/heapdump`.
- **Custom Business Metrics (`MeterRegistry`):** Track real domain signals like `Counter` (`orders.created`) and `Timer` (`payment.gateway.duration`) via Micrometer.
- **Graceful Shutdown & Diagnostics:** `server.shutdown=graceful`; know `jstack` (thread dumps) and `-XX:+HeapDumpOnOutOfMemoryError` for diagnosing hung threads or OOMs.

---

## 3. Packaging & Shipping with Docker

### `.dockerignore`
Exclude `.git`, `target`, `.idea`, and `.env` so Docker builds stay fast and never bake secrets into image layers.

### Multi-Stage `Dockerfile` (Non-Root, Memory-Bounded, Healthchecked)
```dockerfile
# Stage 1: Build JAR
FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml mvnw ./
COPY .mvn .mvn
RUN ./mvnw dependency:go-offline
COPY src src
RUN ./mvnw clean package -DskipTests

# Stage 2: Minimal Non-Root Runtime
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
USER app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=20s \
  CMD wget -qO- http://localhost:8080/actuator/health/readiness || exit 1
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
```
- **Compose Limits & Hardening:** Configure memory/CPU limits (`deploy.resources.limits`) in `docker-compose.yml` alongside `postgres` (`condition: service_healthy`), and know Spring Boot `layertools` + read-only root filesystem (`read_only: true` + `/tmp` tmpfs) hardening.

```mermaid
flowchart LR
    SRC["pom.xml + src/"] --> B["Stage 1: maven:3.9-temurin-21 (Build JAR)"]
    B -->|"COPY app.jar only"| R["Stage 2: temurin:21-jre-alpine (Non-Root USER app)"]
    R --> HC["HEALTHCHECK /actuator/health/readiness"]
    R -->|"Compose network"| PG[("postgres:16-alpine")]
```

---

## What to Ignore for Now

| Topic | Why Skip It Here |
| :--- | :--- |
| **Kubernetes (`k8s`), Helm, Istio** | Heavy orchestration overhead; master Docker & Compose first. |
| **Full OpenTelemetry / Jaeger Clusters** | Needed once calls span multiple independent services. |
| **H2 In-Memory Test Databases** | Causes false positives when real Postgres SQL or Flyway breaks. |

---

## Recommended Resources
- [Spring Boot — Testing Reference](https://docs.spring.io/spring-boot/reference/testing/index.html)
- [Testcontainers for Java](https://java.testcontainers.org/)
- [WireMock Documentation](https://wiremock.org/docs/)
- [Awaitility — Testing Asynchronous Systems](https://github.com/awaitility/awaitility/wiki/Usage)
- [Docker — Multi-Stage Builds & `.dockerignore`](https://docs.docker.com/build/building/multi-stage/)

---

## Real-World Lab & Checkpoint: Verified & Containerized Backend

Complete your Event Booking API to production readiness:
- [ ] Unit tests + `@WebMvcTest` slices + `@DataJpaTest` PostgreSQL slices
- [ ] Singleton `AbstractIntegrationTest` (`Testcontainers` reused across tests, zero `@DirtiesContext` spam) + `WireMock` + `Awaitility` + `CountDownLatch` concurrency test
- [ ] Optional ArchUnit layering test + Spotless/JaCoCo check in `./mvnw verify`
- [ ] MDC `requestId` JSON logging, Micrometer custom `Counter`/`Timer`, `server.shutdown=graceful`, and `/actuator/health`
- [ ] `.dockerignore`, non-root `Dockerfile` (`HEALTHCHECK`, `-XX:MaxRAMPercentage=75.0`), and `docker compose up --build` passing end-to-end

---

**Previous:** [Stage 6 — Security & Access Control](./06-security-and-access-control.md) | **Next:** [Stage 8 — Capstone Project & Scale Unlocks](./08-capstone-and-scale-unlocks.md)
