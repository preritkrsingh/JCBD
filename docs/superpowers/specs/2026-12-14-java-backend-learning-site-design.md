# Design Spec: Java Backend Learning & Understanding Static Website

**Date:** 2026-12-14
**Workspace:** `/home/raizo410/Desktop/Backend 26`

---

## 1. Intent & Why

Build a **pure reading, learning, and deep-understanding static website** for Java backend development—inspired by `dev.java/learn`'s clean editorial readability—using the existing 18 Markdown files in `roadmap/` and `roadmap/topics/` as the single source of truth.

Instead of a checklist tracker or social app, the site focuses entirely on **clarity and mental models**: structured stage guides, topic-by-topic breakdowns, real production traps, explicit "What to Ignore" guardrails, and **abundant independent workflow & architecture diagrams** embedded directly where concepts click visually.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **100% Static Output:** Compiles to static HTML/CSS/JS (`dist/`) with zero backend runtime or database required.
- **Single Source of Truth:** Renders `roadmap/*.md` and `roadmap/topics/*.md` directly via VitePress (`srcDir: 'roadmap'`) without duplicating Markdown content.
- **Diagram-First Clarity:** Embed independent Mermaid workflow, sequence, state, and architecture diagrams throughout all 8 stages so every complex mechanism (JVM memory, Spring proxies, HTTP pipeline, JPA states, JWT refresh rotation, Testcontainers, Docker multi-stage builds, Outbox/Resilience) is immediately visual.
- **Editorial Readability (`dev.java`-inspired):** Light editorial theme by default with a built-in dark-mode toggle, clean typography, syntax-highlighted copyable code blocks, left stage sidebar, right "On this page" TOC, Prev/Next navigation, and local full-text search.
- **Clear Guardrails:** Visually distinct **"What to Ignore for Now"** callouts and a consolidated `Ignore for Now` reference page.

### Non-Goals
- User accounts, login, backend APIs, or database storage.
- Interactive progress persistence (`localStorage` trackers, gamification, streaks).
- In-browser Java compiler / code execution sandbox.

### Anti-Goals
- **Broken cross-links:** Relative links between `roadmap/` and `roadmap/topics/` must work identically in raw Markdown and in VitePress routes.
- **Giant unreadable diagrams:** Never cram 30 nodes into one diagram—split into focused, single-concept diagrams (`6`–`12` nodes each).
- **Raw unrendered Mermaid code blocks** in the built static site or broken contrast in dark/light mode.

---

## 3. Constraints & Deployment Target

- **Runtime available:** Node `v22.22.1`, npm `9.2.0` on Linux.
- **Hosting target:** GitHub repository `https://github.com/preritkrsingh/JCBD` → GitHub Pages subpath `https://preritkrsingh.github.io/JCBD/`.
  - VitePress configured with `base: '/JCBD/'` and `cleanUrls: true` (works natively on both GitHub Pages and `npm run preview`).
  - Include a `.github/workflows/deploy.yml` workflow for automated static builds and GitHub Pages deployment on push to `main`.
- **Existing content:** 18 Markdown files already exist under `roadmap/` (`00-overview.md`, `01`–`08` guides, `topics/00-topics-index.md`, `topics/01`–`08` topic roadmaps), all using standard Markdown + Mermaid fenced blocks (` ```mermaid `).

---

## 4. Approaches Considered

| Approach | Description | Tradeoff | Decision |
| :--- | :--- | :--- | :--- |
| **1. VitePress Static Site (`srcDir: 'roadmap'`)** | Uses VitePress + Mermaid plugin + built-in local search directly over `roadmap/`. | Structured docs layout rather than arbitrary bespoke app UI; easy to theme and zero content duplication. | **Chosen** |
| **2. Custom Static HTML/CSS/JS Build** | Hand-built Markdown parser, syntax highlighter, search index, and Mermaid renderer. | Total layout control, but reimplements solved docs plumbing with high maintenance cost. | Rejected |
| **3. Full-Stack React + Spring Boot App** | User accounts + DB-backed progress + server rendering. | Overkill for a pure reading/learning static site; violates zero-backend goal. | Rejected |

---

## 5. Architecture & Design Decisions

### Project Layout
```text
Backend 26/
├── .github/workflows/deploy.yml    # GitHub Actions build + Pages deploy
├── package.json                    # VitePress + vitepress-plugin-mermaid + mermaid
├── .vitepress/
│   ├── config.mts                  # srcDir: 'roadmap', nav, sidebar, local search, Mermaid config
│   └── theme/
│       ├── index.ts                # Extends VitePress DefaultTheme
│       └── custom.css              # Editorial typography, Java-inspired palette, diagram & callout styling
├── docs/superpowers/specs/         # Design documentation
└── roadmap/                        # srcDir (all content lives here)
    ├── index.md                    # Home landing page (Hero + 8 Stage cards + Quick Links)
    ├── ignore-for-now.md           # Consolidated "What to Ignore & When to Revisit" guide
    ├── 00-overview.md              # Full 8-stage overview & flow
    ├── 01-*.md ... 08-*.md         # 8 Deep Stage Guides (enriched with independent diagrams)
    └── topics/
        ├── 00-topics-index.md
        └── 01-*.md ... 08-*.md     # 8 Topic-by-Topic Roadmaps
```

### Navigation & Theme (Default Calls Made)
- **Theme:** Light editorial default (`appearance: true` so readers can switch to dark mode), inspired by `dev.java`'s clean white/slate surfaces with warm Java-orange/terracotta & navy accents.
- **Top Nav:** `Overview` (`/00-overview`), `Stages` (`/01-core-java-and-memory`), `Topic Maps` (`/topics/00-topics-index`), `What to Ignore` (`/ignore-for-now`).
- **Sidebar:** Organized into 8 collapsible Stage groups (`Stage 1` through `Stage 8`), each containing its **Deep Guide** and **Topic Roadmap**, plus an **Introduction & Reference** group (`Overview`, `Topics Index`, `What to Ignore`).
- **Local Search:** Enabled via VitePress built-in `search: { provider: 'local' }`.

### Independent Workflow & Architecture Diagrams Plan
Each stage guide (`01`–`08`) will embed **independent, focused Mermaid diagrams** (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`) wherever visual flow aids understanding, in addition to the existing overview/topic flowcharts:
- **Stage 1 (`01-core-java-and-memory.md`):**
  1. `javac` → `.class` bytecode → JVM Classloader/Execution workflow
  2. Stack vs. Heap pass-by-value memory diagram
  3. OOP Abstraction & Runtime Polymorphism (`LedgerService` → `LedgerRepository` interface → implementations)
  4. Exception propagation & `try-with-resources` flow
- **Stage 2 (`02-modern-java-and-concurrency-basics.md`):**
  1. Collection decision tree (`List` vs `Set` vs `Map` vs `Queue`)
  2. Stream pipeline lazy execution flow (`source → filter → map → collect`)
  3. Concurrent HTTP worker threads vs stateless `@Service` + Virtual Threads I/O parking
- **Stage 3 (`03-maven-docker-dev-and-sql-jdbc.md`):**
  1. Maven build lifecycle & repository resolution (`src` → `~/.m2` → `target/*.jar`)
  2. Local dev architecture: Host Java App (`localhost:5432`) → Docker Compose Postgres container + named volume
  3. HTTP Request/Response & Status Code decision flow (`400`/`401`/`403`/`404`/`409`)
  4. HikariCP connection pool + JDBC `PreparedStatement` transaction (`commit` / `rollback`) flow
- **Stage 4 (`04-spring-boot-and-rest-apis.md`):**
  1. HTTP Request Pipeline architecture (`OncePerRequestFilter` → `DispatcherServlet` → `HandlerInterceptor` → `@Aspect` Proxy → `@RestController` → `@Service` → `@Repository`)
  2. Dynamic Proxy self-invocation trap (`External caller → Proxy → Target` vs `this.method()`)
  3. DTO Validation & `ProblemDetail` (`@RestControllerAdvice`) error-handling flow
- **Stage 5 (`05-jpa-transactions-and-flyway.md`):**
  1. Flyway startup & schema validation workflow (`V1..Vn` SQL → `flyway_schema_history` → Hibernate `validate`)
  2. Hibernate Entity Lifecycle state machine (`Transient` ↔ `Managed` ↔ `Detached` ↔ `Removed`)
  3. N+1 Queries vs. DTO Projection / `JOIN FETCH` sequence comparison
  4. External API call *outside* `@Transactional` + `AFTER_COMMIT` event workflow
- **Stage 6 (`06-security-and-access-control.md`):**
  1. Spring Security `SecurityFilterChain` → `AuthenticationEntryPoint` (`401`) / `AccessDeniedHandler` (`403`) → `@PreAuthorize` / Ownership flow
  2. JWT Access Token + Hashed Refresh Token Rotation & Reuse Detection sequence diagram
  3. Webhook `HMAC-SHA256` verification flow (`Raw body` + `MessageDigest.isEqual`)
- **Stage 7 (`07-testing-observability-and-shipping.md`):**
  1. Backend Testing Pyramid architecture (Unit → `@WebMvcTest` → `@DataJpaTest` → `@SpringBootTest` + `Testcontainers` + `WireMock`)
  2. MDC Correlation ID & Structured JSON Logging request lifecycle
  3. Multi-Stage Docker Build pipeline (`maven:3.9` build stage → `eclipse-temurin:21-jre-alpine` non-root runtime stage + `HEALTHCHECK`)
- **Stage 8 (`08-capstone-and-scale-unlocks.md`):**
  1. Capstone Multi-Tenant / E-Commerce end-to-end architecture diagram (Client → Filter/JWT → Controller → Service → Postgres + External Gateway)
  2. Transactional Outbox + Kafka/RabbitMQ async decoupling architecture
  3. Expand-and-Contract zero-downtime migration workflow across rolling deploys

---

## 6. Verification & What's Left to the Builder

### Verification Criteria
- `npm run build` completes cleanly with zero broken-link errors (`deadLink` checks enabled in VitePress).
- Every stage page, topic roadmap, `ignore-for-now`, and `index.md` renders cleanly with working Mermaid diagrams (verified in light and dark mode).
- Local search indexes all pages and returns accurate results.

### Left to the Builder
- Exact npm package versions compatible with VitePress and `vitepress-plugin-mermaid` on Node 22.
- Fine-grained CSS color tokens, font stack, and Mermaid theme variables for crisp contrast in both light and dark modes.
- Writing the `.vitepress/config.mts`, custom CSS, landing/ignore pages, and inserting the clean, verified Mermaid diagrams into Stages 1–8.
