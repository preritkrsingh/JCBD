# Stage 4: Spring Boot Core & REST API Design

- **Prerequisites:** [Stage 3 — Backend Infrastructure: Maven, Local Docker, HTTP & SQL/JDBC](./03-maven-docker-dev-and-sql-jdbc.md)
- **Topic Roadmap:** [04-spring-boot-topics.md](./topics/04-spring-boot-topics.md)
- **Goal:** Build clean, predictable REST APIs with Spring Boot while mastering bean lifecycle/disambiguation, circular dependency fixes, the request pipeline (Filters vs. Interceptors vs. AOP), Spring Events, Jackson edge cases, DTO mapping, custom validation, `ProblemDetail`, and `RestClient`.
- **Outcome:** You architect layered Spring Boot services cleanly, handle polymorphic/partial/file HTTP payloads safely, and call external APIs with timeouts.

---

## Why This Stage Matters

Spring Boot feels effortless until two beans implement the same interface (`NoUniqueBeanDefinitionException`), constructor injection catches a circular dependency, `@Transactional` is skipped by a self-call, a `PATCH` overwrites omitted fields with `null`, or an external HTTP call hangs forever without a timeout. Mastering these mechanics makes Spring Boot predictable under real workloads.

---

## 1. Spring Core & Boot Mechanics (No Magic)

### IoC, Beans, Lifecycles & Disambiguation
- **IoC & Stereotypes:** `@RestController`, `@Service`, `@Repository`, `@Configuration` + `@Bean`.
- **Constructor Injection (Standard):** `private final` fields via constructor (never field `@Autowired`).
- **Circular Dependency Trap (`BeanCurrentlyInCreationException`):** Constructor injection catches `ServiceA ↔ ServiceB` cycles immediately at startup—fix the design by extracting a shared helper/service or decoupling via Spring Events (never mask it with `@Lazy` hacks).
- **Disambiguating Implementations:** `@Primary`, `@Qualifier("stripe")`, or `@ConditionalOnProperty` for feature toggles.
- **Scopes & Lifecycle:** Singleton by default (must stay stateless!); `@PostConstruct` / `@PreDestroy` hooks.

### Auto-Configuration, Proxies & Internal Events
- `@SpringBootApplication` (`@SpringBootConfiguration` + `@EnableAutoConfiguration` + `@ComponentScan`) and starter conditional wiring.
- **Dynamic Proxies (Self-Invocation Trap):** `this.helper()` inside the same bean bypasses Spring's proxy, skipping `@Transactional` / `@Async` / `@PreAuthorize`.

```mermaid
sequenceDiagram
    participant Caller as External Caller Bean
    participant Proxy as Spring AOP Proxy
    participant Target as Target Service
    Caller->>Proxy: service.processOrder()
    Proxy->>Proxy: Start @Transactional
    Proxy->>Target: processOrder()
    Note over Target: Calling this.internalSave() skips Proxy!
    Proxy-->>Caller: Commit / Rollback
```
- **Decoupling with Application Events:** Use `ApplicationEventPublisher` + `@EventListener` inside a monolith so `OrderService` doesn't tightly couple to `EmailService` or `AnalyticsService`.
- **Scheduling & Async Caution (`@EnableScheduling` / `@EnableAsync`):** Spring's default scheduler uses a single thread and default async executor can spawn unbounded threads—always configure a bounded `TaskExecutor` (or Virtual Threads)!

### Request Pipeline: Filters vs. Interceptors vs. AOP
1. **Servlet Filter (`OncePerRequestFilter`):** Runs *before* Spring MVC (logging MDC `requestId`, security, raw headers, `ShallowEtagHeaderFilter`).
2. **`DispatcherServlet` → `HandlerInterceptor`:** Runs around controller invocation with MVC handler metadata.
3. **Spring AOP (`@Aspect`):** Wraps bean method calls (`@Transactional`, timing aspects).
4. **`@RestController`** → Service → Repository.

```mermaid
flowchart LR
    REQ["HTTP Request"] --> FLT["OncePerRequestFilter (MDC / Security)"]
    FLT --> DS["DispatcherServlet"]
    DS --> INT["HandlerInterceptor"]
    INT --> AOP["Spring AOP Proxy (@Transactional)"]
    AOP --> CTRL["@RestController (@Valid DTO)"]
    CTRL --> SVC["@Service"]
    SVC --> REPO["@Repository"]
```

---

## 2. Configuration, Profiles, Compression & Timeouts

- `application.yml` + validated `@ConfigurationProperties` `record`s (`@Validated`).
- Profiles (`dev`, `test`, `prod`) via `SPRING_PROFILES_ACTIVE`, `spring.config.import`, and `spring-boot-devtools` in `dev` only.
- Secrets (`${DB_PASSWORD}`) via environment variables only.
- **Operational Server Defaults:** Enable HTTP response compression (`server.compression.enabled=true`) and explicit Tomcat timeouts (`server.tomcat.connection-timeout`).

---

## 3. REST API Design, Jackson & Edge Cases

### Controllers, Jackson & Clean DTO Mapping
- `@RestController`, `@RequestMapping`, `ResponseEntity` (`201 Created` + `Location`, `204 No Content`), filtering/sorting conventions (`?status=OPEN&sort=createdAt,desc`).
- **Jackson `ObjectMapper` Edge Cases:**
  - `record` support, ISO-8601 `Instant`, `@JsonIgnoreProperties(ignoreUnknown = true)` vs strict payloads.
  - **Polymorphic JSON** for `sealed` hierarchies using `@JsonTypeInfo` + `@JsonSubTypes`.
- **DTO Mapping:** Write explicit static/helper mappers (`EventResponse.from(event)`) or **MapStruct** (compile-time generated; avoid reflection mappers like ModelMapper).

### Real REST Patterns: `PATCH`, Soft Deletes & File Uploads
- **`PUT` vs. `PATCH`:** `PUT` replaces whole resources; `PATCH` updates partial fields carefully so omitted fields aren't reset to `null`.
- **Soft Deletes (`deleted_at`):** Preserve audit history when required (and ensure every read filters `WHERE deleted_at IS NULL`).
- **Multipart Uploads & Streaming Downloads (`Important`):** Enforce `spring.servlet.multipart.max-file-size` / `max-request-size`, validate MIME/content, **never trust `getOriginalFilename()` directly** (path traversal), and stream large downloads via `StreamingResponseBody`.

### Bean Validation & Centralized `ProblemDetail` Errors
- `spring-boot-starter-validation` + `@Valid`, custom `ConstraintValidator<ValidSlug, String>`, and separate `Create`/`Update` `record`s (or validation groups).
- `@RestControllerAdvice` returning RFC 7807 **`ProblemDetail`** JSON for domain exceptions (`404`, `409`), malformed JSON (`HttpMessageNotReadableException` → `400`), and `MethodArgumentNotValidException` (`400` field error map)—zero leaked stack traces.

```mermaid
flowchart TD
    BODY["Request JSON"] --> PARSE{"Valid JSON?"}
    PARSE -->|"Malformed"| E400A["HttpMessageNotReadableException -> 400 ProblemDetail"]
    PARSE -->|"OK"| VAL{"@Valid constraints pass?"}
    VAL -->|"Field errors"| E400B["MethodArgumentNotValidException -> 400 + errors map"]
    VAL -->|"OK"| SVC["Service Logic"]
    SVC -->|"Domain exception"| ADV["@RestControllerAdvice -> 404 / 409 ProblemDetail"]
    SVC -->|"Success"| RES["200 / 201 JSON Response"]
```

### OpenAPI Docs & External HTTP Calls (`RestClient`)
- Auto-generate `/swagger-ui.html` via `springdoc-openapi-starter-webmvc-ui`.
- Use Spring's **`RestClient`** with explicit **connect & read timeouts** and `.onStatus(...)` error mapping so slow third-party APIs can't exhaust server threads.

---

## What to Ignore for Now

| Topic | Why Skip It Here |
| :--- | :--- |
| **Servlets, JSP, JSF, Struts, EJB, SOAP/WSDL** | Legacy Java EE tech—irrelevant for modern REST backends. |
| **XML Spring Configs & `RestTemplate`** | Replaced by Java auto-config and fluent `RestClient`. |
| **`Spring WebFlux` (Reactive)** | Harder to debug; Spring MVC + Virtual Threads covers most backends. |
| **Quarkus, Micronaut, GraphQL, gRPC** | Master Spring Boot + REST first. |

---

## Recommended Resources
- [Spring Boot Reference Documentation](https://docs.spring.io/spring-boot/index.html)
- [Spring Framework — Web MVC](https://docs.spring.io/spring-framework/reference/web/webmvc.html)
- [Spring — `RestClient` Reference](https://docs.spring.io/spring-framework/reference/integration/rest-clients.html)

---

## Real-World Lab & Checkpoint: Event Booking REST API (In-Memory)

Build an **Event & Seat Reservation REST API** (backed temporarily by `ConcurrentHashMap`):
- [ ] Two notification implementations switched via `@ConditionalOnProperty` / `@Qualifier` (zero circular dependencies)
- [ ] `OncePerRequestFilter` logging duration + `ApplicationEventPublisher` emitting `BookingCreatedEvent`
- [ ] Separate `Create`/`Update`/`Response` `record` DTOs, explicit mapper (or MapStruct), polymorphic JSON `@JsonTypeInfo` demo, and custom `ConstraintValidator`
- [ ] `ProblemDetail` JSON for validation (`400`), malformed JSON (`400`), `404`, and `409`
- [ ] External `RestClient` call with explicit connect/read timeouts + Swagger UI enabled

---

**Previous:** [Stage 3 — Backend Infrastructure: Maven, Local Docker, HTTP & SQL/JDBC](./03-maven-docker-dev-and-sql-jdbc.md) | **Next:** [Stage 5 — Persistence, Transactions & Schema Migrations](./05-jpa-transactions-and-flyway.md)
