# What to Ignore for Now (And When to Revisit)

One of the fastest ways to burn out learning Java backend development is trying to study 20 years of legacy enterprise Java and distributed-systems infrastructure before building your first clean Spring Boot API.

::: warning The Core Rule
Skip everything on this page until you have built, secured, tested, and Dockerized at least one solid PostgreSQL-backed Spring Boot REST API (Stages 1–7).
:::

---

## 1. Legacy Java & Old Enterprise Web Tech (Skip Unless Maintaining Legacy Code)

| Skip This | What Replaced It | Revisit Only If... |
| :--- | :--- | :--- |
| **Servlets, JSP, JSF, Struts, EJB** | Spring Boot + REST JSON APIs | You are hired to maintain a legacy Java EE / Jakarta EE codebase |
| **XML-Based Spring Configs** | Java `@Configuration`, `@Bean`, auto-configuration | Maintaining a pre-Spring-Boot XML codebase |
| **SOAP / WSDL** | REST/JSON (or gRPC internally) | Integrating with legacy banking/government SOAP systems |
| **`java.util.Date`, `Calendar`, `Vector`, `Hashtable`** | `java.time` (`Instant`, `LocalDate`) & modern Collections | Reading pre-Java-8 code |
| **`Object.clone()`** | Copy constructors, `List.copyOf()`, `record`s | Never needed in new code |
| **Swing, AWT, JavaFX, Applets** | Web frontends (React/Vue/HTML) | Building desktop GUI apps (not backend) |

---

## 2. Premature Distributed Systems & Infrastructure

| Skip This Early | Why It Slows Beginners Down | When to Revisit |
| :--- | :--- | :--- |
| **Kubernetes (`k8s`), Helm, Istio** | Huge YAML/networking overhead when you only have one service | Stage 8+ when deploying multi-service clusters |
| **Apache Kafka / RabbitMQ / CQRS / Event Sourcing** | Eventual consistency and duplicate-message bugs mask basic SQL/API skills | Stage 8 unlocks when async decoupling is genuinely required |
| **Microservices Architecture** | Distributed debugging, network failures, and tracing hurt before you can structure a clean monolith | After mastering modular monoliths (Spring Modulith) |
| **OpenTelemetry / Jaeger Clusters** | Multi-service tracing infrastructure | When requests cross multiple services |
| **Database Sharding & Multi-Master Replication** | A well-indexed single PostgreSQL instance scales surprisingly far | High-scale data engineering |

---

## 3. Framework Hopping & Premature Alternatives

- **Reactive Programming (`Spring WebFlux` / Project Reactor):** Harder stack traces, viral reactive return types (`Mono`/`Flux`), and unnecessary for most CRUD/transactional apps—especially now that Java 21+ **Virtual Threads** scale standard Spring MVC blocking code cleanly.
- **Quarkus / Micronaut / Helidon:** Great frameworks, but learning three frameworks at once dilutes mastery. Master Spring Boot first; your mental models transfer immediately.
- **Gradle DSL Authoring:** Pick one build tool (**Maven**) first and move forward.
- **GraphQL & gRPC:** Learn HTTP/REST + JSON contracts thoroughly first.
- **NoSQL (MongoDB, Cassandra, DynamoDB):** Master relational modeling, joins, indexes, and PostgreSQL (`+ JSONB`) first.

---

## 4. Over-Engineering & Micro-Optimization Traps

- **All 23 Gang of Four Design Patterns upfront:** Learn patterns (`Strategy`, `Builder`, `Factory`, `Template Method`) naturally as real code calls for them.
- **Boilerplate `FooService` + `FooServiceImpl` pairs** for single-implementation services.
- **H2 in-memory databases in integration tests:** Masks real PostgreSQL SQL/Flyway issues—use `Testcontainers`.
- **GC tuning flags, `sun.misc.Unsafe`, custom `ClassLoader`s, `module-info.java` authoring:** Rarely needed in standard Spring Boot application code.
- **Custom OAuth2 Authorization Servers & SAML/Kerberos/LDAP:** Use simple JWT + hashed refresh tokens, or delegate to Keycloak/Auth0/Google.

---

**Back to:** [Roadmap Overview](./00-overview.md) | **Start Learning:** [Stage 1 — Core Java & JVM Mental Model](./01-core-java-and-memory.md)
