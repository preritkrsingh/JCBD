# Stage 4 Topic Roadmap: Spring Boot Core & REST API Design

- **Deep Guide:** [04-spring-boot-and-rest-apis.md](../04-spring-boot-and-rest-apis.md)
- **Stage Goal:** Master Spring's IoC, circular dependency resolution, request pipeline, Spring Events, Jackson edge cases, DTO mapping, custom validation, `ProblemDetail`, and `RestClient`.

---

## Visual Topic Flow

```mermaid
flowchart TD
    T1["4.1 IoC, Constructor Injection, @Qualifier & Cycles"] --> T2["4.2 Auto-Config, Lifecycle, Proxies & Events"]
    T2 --> T3["4.3 Request Pipeline: Filters vs Interceptors vs AOP"]
    T3 --> T4["4.4 Config, Profiles, Compression & Timeouts"]
    T4 --> T5["4.5 Spring Web MVC, Jackson & DTO Mapping"]
    T5 --> T6["4.6 Bean Validation, Custom Validators & Uploads"]
    T6 --> T7["4.7 ProblemDetail, OpenAPI & RestClient"]
    T7 --> CP["Checkpoint: Event Booking REST API"]
```

---

## Detailed Topic Roadmap

### 4.1 IoC Container, Disambiguation & Circular Dependencies (`Core`)
- [ ] `ApplicationContext`, `@RestController`, `@Service`, `@Repository`, `@Configuration` + `@Bean`
- [ ] Constructor injection (`private final`) vs field `@Autowired` anti-pattern
- [ ] Fixing circular dependencies (`BeanCurrentlyInCreationException`) via refactoring/events (not `@Lazy` hacks)
- [ ] `@Primary`, `@Qualifier`, `@ConditionalOnProperty` & singleton statelessness
- **Mastery Check:** Switch implementations via `@ConditionalOnProperty` and resolve a multi-bean injection ambiguity cleanly.

### 4.2 Auto-Config, Proxies, Events & Scheduling (`Core`)
- [ ] `@SpringBootApplication`, `@ConditionalOnClass` / `@ConditionalOnMissingBean`, `@PostConstruct` / `@PreDestroy`
- [ ] Dynamic proxies & self-invocation trap (`this.method()`)
- [ ] Internal monolith decoupling with `ApplicationEventPublisher` + `@EventListener` (`Important`)
- [ ] `@EnableAsync` / `@EnableScheduling` bounded-executor caution (`Important`)
- **Mastery Check:** Emit an internal `BookingCreatedEvent` via `ApplicationEventPublisher` so `NotificationService` reacts without coupling.

### 4.3 Request Pipeline: Filters vs. Interceptors vs. AOP (`Important`)
- [ ] `OncePerRequestFilter` → `DispatcherServlet` → `HandlerInterceptor` → `@Aspect` → `@RestController`
- [ ] `ShallowEtagHeaderFilter` & choosing Filter vs Interceptor vs AOP
- **Mastery Check:** Implement a `OncePerRequestFilter` logging request method, path, status, and latency.

### 4.4 Config, Profiles, Compression & Timeouts (`Core`)
- [ ] `application.yml`, `SPRING_PROFILES_ACTIVE`, `${ENV_VAR}` secrets, `spring-boot-devtools` (dev only)
- [ ] Validated `@ConfigurationProperties` `record`s (`@Validated`)
- [ ] Enabling `server.compression.enabled=true` & Tomcat connection timeouts
- **Mastery Check:** Bind a `@Validated` `@ConfigurationProperties` record and confirm startup fails fast if a required property is missing.

### 4.5 Spring Web MVC, Jackson & DTO Mapping (`Core`)
- [ ] Routing, `ResponseEntity` (`201` + `Location`, `204`), `PUT` vs `PATCH`, soft deletes, filter/sort conventions (`?sort=createdAt,desc`)
- [ ] Jackson `ObjectMapper`: `record`s, ISO-8601 `Instant`, `@JsonIgnoreProperties`, polymorphic `sealed` JSON (`@JsonTypeInfo` / `@JsonSubTypes`)
- [ ] Explicit mappers or **MapStruct** (avoid reflection mappers like ModelMapper)
- **Mastery Check:** Serialize/deserialize a `sealed interface` DTO hierarchy cleanly via `@JsonTypeInfo`.

### 4.6 Bean Validation, Custom Validators & File Uploads (`Core`)
- [ ] `@Valid` + built-in constraints (`@NotBlank`, `@Size`, `@Email`, `@Positive`, `@Future`, nested `@Valid`)
- [ ] Custom `ConstraintValidator` (`@ValidSlug`) & separate `Create`/`Update` DTOs
- [ ] `MultipartFile` size caps, MIME checks, preventing `getOriginalFilename()` path traversal, `StreamingResponseBody` (`Important`)
- **Mastery Check:** Reject an invalid slug via `@ValidSlug` and sanitize an uploaded filename safely.

### 4.7 `ProblemDetail` Error Handling, OpenAPI & `RestClient` (`Core`)
- [ ] `@RestControllerAdvice` returning RFC 7807 `ProblemDetail` for domain errors, validation (`400`), and malformed JSON (`HttpMessageNotReadableException`)
- [ ] `springdoc-openapi` (`/swagger-ui.html`)
- [ ] **`RestClient`** with explicit connect/read timeouts & `.onStatus(...)` error mapping
- **Mastery Check:** Trigger a malformed JSON `400` `ProblemDetail` and configure a `RestClient` with explicit timeouts.

---

### Skip in Stage 4 (`Ignore`)
- Servlets, JSP, JSF, Struts, EJB, SOAP/WSDL, XML Spring configs, `RestTemplate`
- `Spring WebFlux` (reactive programming)
- Quarkus, Micronaut, GraphQL, gRPC

---

**Previous:** [Stage 3 Topic Roadmap](./03-infrastructure-topics.md) | **Next:** [Stage 5 Topic Roadmap — Persistence, JPA & Flyway](./05-persistence-topics.md)
