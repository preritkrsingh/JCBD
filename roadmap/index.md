---
layout: home

hero:
  name: Java Backend Guide
  text: Learn Modern Java Backend Cleanly
  tagline: A pure reading, mental-model, and architecture guide—from Core Java 21+ and SQL to Spring Boot, Security, Testcontainers, and Docker, with zero legacy bloat.
  actions:
    - theme: brand
      text: Start Stage 1
      link: /01-core-java-and-memory
    - theme: alt
      text: Full 8-Stage Overview
      link: /00-overview
    - theme: alt
      text: What to Ignore
      link: /ignore-for-now

features:
  - title: "Stage 1: Core Java & JVM Model"
    details: Variables, all 8 primitives, money precision, Strings, Stack vs Heap, equals/hashCode, all 4 OOP pillars, SOLID, and exceptions.
    link: /01-core-java-and-memory
  - title: "Stage 2: Modern Java & Concurrency"
    details: Collections, Generics, record/sealed types, Streams, Regex, NIO.2 UTF-8 files, annotations, locks, and Virtual Threads.
    link: /02-modern-java-and-concurrency-basics
  - title: "Stage 3: Maven, Docker Dev & SQL/JDBC"
    details: Maven BOMs, Compose Postgres, HTTP caching/cookies, PostgreSQL modeling, MVCC, EXPLAIN ANALYZE, and transactional JDBC.
    link: /03-maven-docker-dev-and-sql-jdbc
  - title: "Stage 4: Spring Boot & REST APIs"
    details: IoC, constructor injection, dynamic proxies, Filters vs Interceptors vs AOP, DTOs, Bean Validation, ProblemDetail, and RestClient.
    link: /04-spring-boot-and-rest-apis
  - title: "Stage 5: JPA, Transactions & Flyway"
    details: Flyway migrations, open-in-view=false, EnumType.STRING, N+1 fixes, Specification filtering, SEQUENCE batching, and @Version locking.
    link: /05-jpa-transactions-and-flyway
  - title: "Stage 6: Security & Access Control"
    details: SecurityFilterChain, BCrypt, JWT + hashed refresh-token rotation, RBAC + IDOR protection, HMAC webhooks, rate limiting, and OWASP.
    link: /06-security-and-access-control
  - title: "Stage 7: Testing, Observability & Docker"
    details: Unit, @WebMvcTest, @DataJpaTest, Testcontainers, WireMock, Awaitility, MDC JSON logging, Actuator metrics, and multi-stage Dockerfiles.
    link: /07-testing-observability-and-shipping
  - title: "Stage 8: Capstone & Scale Unlocks"
    details: End-to-end backend specs plus on-demand unlocks—Redis, Resilience4j, ShedLock, Kafka/Outbox, Expand-and-Contract, and Virtual Threads.
    link: /08-capstone-and-scale-unlocks
  - title: "Topic Maps & Ignore Guardrails"
    details: Browse granular topic-by-topic flowcharts or jump straight to the consolidated list of legacy and premature topics to skip.
    link: /topics/00-topics-index
---
