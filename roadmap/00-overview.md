# Java Backend Learning Roadmap — Complete Overview

A dependency-driven, modern-first curriculum for going from zero to production-ready Java backend engineering. Built from three perspectives (**Java Specialist**, **Senior Backend Expert**, and **Learner Advocate**) so every topic appears only when you actually have the prerequisites to use it.

---

## Learning Flow

```mermaid
flowchart LR
    S1["1. Core Java & Memory"] --> S2["2. Modern Java & Concurrency Basics"]
    S2 --> S3["3. Maven, Docker Dev & SQL/JDBC"]
    S3 --> S4["4. Spring Boot & REST APIs"]
    S4 --> S5["5. JPA, Transactions & Flyway"]
    S5 --> S6["6. Security & Access Control"]
    S6 --> S7["7. Testing, Observability & Shipping"]
    S7 --> S8["8. Capstone & Scale Unlocks"]
```

---

## Stage Index

| Stage | Title | Core Focus | Deep Guide | Topic Roadmap |
| :--- | :--- | :--- | :--- | :--- |
| **Stage 1** | Toolchain, Core Java & JVM Mental Model | JDK 21+, Git, syntax, stack/heap, `equals`/`hashCode`, practical OOP, exceptions | [01-core-java-and-memory.md](./01-core-java-and-memory.md) | [01-core-java-topics.md](./topics/01-core-java-topics.md) |
| **Stage 2** | Modern Java, Collections & Concurrency Basics | Collections, Generics, `record`, `Optional`, Streams, `java.time`, annotations, thread-safety | [02-modern-java-and-concurrency-basics.md](./02-modern-java-and-concurrency-basics.md) | [02-modern-java-topics.md](./topics/02-modern-java-topics.md) |
| **Stage 3** | Backend Infrastructure: Maven, Local Docker, HTTP & SQL/JDBC | Maven, Postgres via `docker compose`, HTTP/JSON, SQL, ACID, plain JDBC | [03-maven-docker-dev-and-sql-jdbc.md](./03-maven-docker-dev-and-sql-jdbc.md) | [03-infrastructure-topics.md](./topics/03-infrastructure-topics.md) |
| **Stage 4** | Spring Boot Core & REST API Design | IoC, constructor injection, dynamic proxies, Spring Web MVC, DTOs, `@Valid`, `ProblemDetail` | [04-spring-boot-and-rest-apis.md](./04-spring-boot-and-rest-apis.md) | [04-spring-boot-topics.md](./topics/04-spring-boot-topics.md) |
| **Stage 5** | Persistence, Transactions & Schema Migrations | Spring Data JPA, relationships, N+1 fixes, `@Transactional`, `@Version`, pagination, Flyway | [05-jpa-transactions-and-flyway.md](./05-jpa-transactions-and-flyway.md) | [05-persistence-topics.md](./topics/05-persistence-topics.md) |
| **Stage 6** | Security & Access Control | `SecurityFilterChain`, `BCrypt`, JWT, roles & resource ownership, CORS, `401`/`403` | [06-security-and-access-control.md](./06-security-and-access-control.md) | [06-security-topics.md](./topics/06-security-topics.md) |
| **Stage 7** | Automated Testing, Observability & Shipping | `JUnit 5`, `Mockito`, `MockMvc`, `Testcontainers`, structured logs, Actuator, multi-stage `Dockerfile` | [07-testing-observability-and-shipping.md](./07-testing-observability-and-shipping.md) | [07-testing-ops-docker-topics.md](./topics/07-testing-ops-docker-topics.md) |
| **Stage 8** | Capstone Project & Scale Unlocks | End-to-end backend projects + Redis, Kafka/RabbitMQ, Virtual Threads, CI/CD | [08-capstone-and-scale-unlocks.md](./08-capstone-and-scale-unlocks.md) | [08-capstone-unlocks-topics.md](./topics/08-capstone-unlocks-topics.md) |

See also: [All Topic-by-Topic Roadmaps Index](./topics/00-topics-index.md) | [What to Ignore for Now](./ignore-for-now.md)

---

## Design Principles Behind This Sequence

1. **Language before web theory:** Learn Java cleanly first without mixing HTTP/DNS into day-one setup.
2. **JVM mental model before frameworks:** Understand `equals`/`hashCode`, immutability, thread-safety, and proxies before Spring relies on them under the hood.
3. **Consumer Docker before persistence:** Run PostgreSQL cleanly via `docker compose` in Stage 3; defer writing your own production `Dockerfile` until Stage 7.
4. **Security before full backend testing:** Lock down your API first, then write `MockMvc` and `Testcontainers` tests against the real secured system.
5. **Explicit "Ignore for Now" guardrails:** Every stage names legacy tech and premature complexity to skip so learners don't stall.
