# Java Backend Learning Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and verify a `dev.java`-inspired static learning website in VitePress (`dist/`) serving all `roadmap/` guides, topic roadmaps, a custom home & "What to Ignore" page, and 27+ independent workflow/architecture Mermaid diagrams, configured for GitHub Pages (`https://preritkrsingh.github.io/JCBD/`).

**Architecture:** VitePress runs from the repository root with `srcDir: 'roadmap'` so the existing 18 Markdown files remain the single source of truth without duplication. `vitepress-plugin-mermaid` renders inline workflow, sequence, state, and architecture diagrams, while VitePress's built-in local search and custom CSS deliver an editorial light-default theme with dark-mode support.

**Tech Stack:** Node `v22.22.1`, npm `9.2.0`, VitePress `1.6.x`, `vitepress-plugin-mermaid` `2.0.x`, `mermaid` `11.x`, `jsdom` `25.x`, GitHub Actions (`actions/deploy-pages`).

**Spec:** [docs/superpowers/specs/2026-12-14-java-backend-learning-site-design.md](../specs/2026-12-14-java-backend-learning-site-design.md)

## Global Constraints

- Hosting target: GitHub repository `https://github.com/preritkrsingh/JCBD` → GitHub Pages subpath `https://preritkrsingh.github.io/JCBD/`.
- VitePress configuration: `srcDir: 'roadmap'`, `base: '/JCBD/'`, `cleanUrls: true`, `appearance: true` (light editorial default with dark-mode toggle), `search: { provider: 'local' }`.
- Zero content duplication: `roadmap/*.md` and `roadmap/topics/*.md` are rendered directly; relative links between Markdown files must remain valid in both raw Markdown and VitePress.
- Diagram quality: Every Mermaid diagram must stay focused and readable (`6`–`12` nodes each; never giant 30-node spaghetti graphs).
- Pure static site only: No backend server, no user accounts, no `localStorage` progress trackers.

## Review Focus

- **Unescaped angle-bracket generics (`<T>`) in Markdown:** VitePress compiles Markdown as Vue templates; any unescaped `<T>` outside backticks crashes `vitepress build` (tested via `npm run build` in Tasks 1, 3, and 4).
- **Subpath asset/nav 404s under `/JCBD/`:** Missing `base: '/JCBD/'` or malformed leading-slash links break CSS/JS/search on GitHub Pages (tested via built HTML inspection in Tasks 1 and 4).
- **Invalid Mermaid syntax in new diagrams:** Unquoted parentheses/arrows or malformed edge syntax silently breaks diagram rendering in the browser (tested via `jsdom`-backed `mermaid.parse()` verification across all Markdown files in Tasks 3 and 4).
- **Missing or mismatched `cleanUrls` routes:** Top-nav links (`/00-overview`, `/ignore-for-now`, `/topics/00-topics-index`) must resolve to built `.html` outputs in `.vitepress/dist/` (tested in Tasks 2 and 4).
- **Secrets/build artifacts committed to Git:** `node_modules/`, `.vitepress/dist/`, `.vitepress/cache/`, and `.env` must be excluded before committing (tested via `git status` in Task 1).

---

### Task 1: VitePress Scaffolding, Theme, Git Init & GitHub Pages Workflow

**Files:**
- Create: `.gitignore`
- Create: `package.json`
- Create: `.vitepress/config.mts`
- Create: `.vitepress/theme/index.ts`
- Create: `.vitepress/theme/custom.css`
- Create: `.github/workflows/deploy.yml`

**Interfaces:**
- Produces: `npm run dev`, `npm run build`, `npm run preview`; VitePress config serving `srcDir: 'roadmap'` at `base: '/JCBD/'` with `cleanUrls: true`, `withMermaid(...)`, top nav (`Overview`, `Stages`, `Topic Maps`, `What to Ignore`), and 9 sidebar groups (`Introduction & Reference` + `Stage 1`..`Stage 8`).

- [ ] **Step 1: Initialize Git and create `.gitignore`**

Initialize Git (`git init -b main`), commit existing `roadmap/` + `docs/`, branch `feat/vitepress-site`, and write `.gitignore` excluding `node_modules/`, `.vitepress/dist/`, `.vitepress/cache/`, `.idea/`, `.vscode/`, `*.log`, `.env`, and `.env.*`.

- [ ] **Step 2: Create `package.json` and install dependencies**

Create `package.json` with scripts (`"dev": "vitepress dev"`, `"build": "vitepress build"`, `"preview": "vitepress preview"`) and `devDependencies` (`jsdom`, `mermaid`, `vitepress`, `vitepress-plugin-mermaid`), then run `npm install`.

- [ ] **Step 3: Write `.vitepress/config.mts`**

Configure `defineConfig` wrapped with `withMermaid(...)`:
- `srcDir: 'roadmap'`, `base: '/JCBD/'`, `cleanUrls: true`, `appearance: true`, `lastUpdated: true`
- `title: 'Java Backend Guide'`, `description: 'Modern Java 21+ & Spring Boot learning guide with architecture diagrams and clear guardrails.'`
- `themeConfig.search = { provider: 'local' }`
- `themeConfig.nav`: `Overview` (`/00-overview`), `Stages` (`/01-core-java-and-memory`), `Topic Maps` (`/topics/00-topics-index`), `What to Ignore` (`/ignore-for-now`)
- `themeConfig.sidebar`: `Introduction & Reference` group + 8 collapsible `Stage N` groups pairing each Deep Guide with its exact topic filename (`01-core-java-topics`, `02-modern-java-topics`, `03-infrastructure-topics`, `04-spring-boot-topics`, `05-persistence-topics`, `06-security-topics`, `07-testing-ops-docker-topics`, `08-capstone-unlocks-topics`), plus `outline: { level: [2, 3], label: 'On this page' }`.
- `mermaid: { theme: 'neutral' }` and `vite: { optimizeDeps: { include: ['mermaid'] }, ssr: { noExternal: ['vitepress-plugin-mermaid', 'mermaid'] } }` to prevent Vite SSR CJS/ESM bundling failures.

- [ ] **Step 4: Create `.vitepress/theme/index.ts` and `.vitepress/theme/custom.css`**

Extend VitePress `DefaultTheme` in `index.ts` and import `./custom.css` defining:
- `dev.java`-inspired warm Java accent tokens (`--vp-c-brand-1: #c2410c` / `--vp-c-brand-2: #ea580c`) + readable `.dark` tokens
- Centered responsive `.mermaid` container styling and `.dark .mermaid svg { filter: invert(0.9) hue-rotate(180deg); }` for dark-mode SVG legibility
- Distinct styling for `.vp-doc .custom-block.warning` guardrail callouts.

- [ ] **Step 5: Create `.github/workflows/deploy.yml`**

Add GitHub Pages workflow on `push` to `main` with explicit OIDC permissions (`contents: read`, `pages: write`, `id-token: write`) and `concurrency: { group: pages, cancel-in-progress: false }`, running `npm ci`, `npm run build`, `actions/upload-pages-artifact@v3` (`.vitepress/dist`), and `actions/deploy-pages@v4`.

- [ ] **Step 6: Run pre-flight Vue-generic check, build, and verify base path**

Run a pre-flight check for unescaped `<T>` generics outside code blocks/inline backticks in `roadmap/`, then run:
```bash
npm run build
grep -q '/JCBD/assets/' .vitepress/dist/00-overview.html && echo "BASE_OK"
```
Expected: Pre-flight finds `0` unescaped generic tags, `npm run build` exits `0`, and prints `BASE_OK`.

- [ ] **Step 7: Commit scaffolding**

```bash
git add .gitignore package.json package-lock.json .vitepress .github
git commit -m "chore: scaffold VitePress learning site with Mermaid and GitHub Pages deploy"
```

---

### Task 2: Home Landing Page & Consolidated "What to Ignore" Reference

**Files:**
- Create: `roadmap/index.md`
- Create: `roadmap/ignore-for-now.md`
- Modify: `roadmap/00-overview.md` (add link to `ignore-for-now.md` if missing)

**Interfaces:**
- Consumes: VitePress `layout: home` and sidebar/nav links from `.vitepress/config.mts` (`/` and `/ignore-for-now`).
- Produces: Landing page `/` and consolidated `/ignore-for-now` reference page.

- [ ] **Step 1: Write `roadmap/index.md`**

Create VitePress `layout: home` page with:
- Hero (`name: Java Backend Guide`, `text: Learn Modern Java Backend Cleanly`, `tagline` highlighting Java 21+, Spring Boot, PostgreSQL, Security, Testing, and visual diagrams)
- Primary actions: `Start Stage 1` → `/01-core-java-and-memory`, `Full Overview` → `/00-overview`, `What to Ignore` → `/ignore-for-now`
- Features grid: 8 Stage cards linking to each stage guide, plus a card for Topic-by-Topic Roadmaps (`/topics/00-topics-index`) and Guardrails (`/ignore-for-now`).

- [ ] **Step 2: Write `roadmap/ignore-for-now.md`**

Create a structured reference page grouping everything beginners should skip by category (Legacy Java/Jakarta EE, Desktop GUIs, Premature Distributed Systems, Reactive/Framework Hopping, Over-Engineering/Patterns) and mapping **when** each deferred item actually becomes relevant (e.g., Stage 8 unlocks or specific job requirements).

- [ ] **Step 3: Verify routes build cleanly**

Run:
```bash
npm run build
test -f .vitepress/dist/index.html && test -f .vitepress/dist/ignore-for-now.html && echo "ROUTES_OK"
```
Expected: Build exits `0` and prints `ROUTES_OK`.

- [ ] **Step 4: Commit landing & ignore pages**

```bash
git add roadmap/index.md roadmap/ignore-for-now.md roadmap/00-overview.md
git commit -m "feat: add home landing page and consolidated ignore-for-now guide"
```

---

### Task 3: Independent Workflow & Architecture Diagrams for Stages 1–4

**Files:**
- Modify: `roadmap/01-core-java-and-memory.md`
- Modify: `roadmap/02-modern-java-and-concurrency-basics.md`
- Modify: `roadmap/03-maven-docker-dev-and-sql-jdbc.md`
- Modify: `roadmap/04-spring-boot-and-rest-apis.md`

**Interfaces:**
- Consumes: `vitepress-plugin-mermaid` fenced ` ```mermaid ` blocks configured in Task 1.
- Produces: 14 focused independent Mermaid diagrams embedded directly beside the concepts they illustrate across Stages 1–4.

- [ ] **Step 1: Embed 4 diagrams in `roadmap/01-core-java-and-memory.md`**
  1. `javac` → `.class` bytecode → JVM Classloader/JIT execution (`flowchart LR`)
  2. Stack vs. Heap pass-by-value reference trace (`flowchart LR`)
  3. OOP Abstraction & Runtime Polymorphism (`classDiagram` or `flowchart TD` showing `LedgerService` → `LedgerRepository` interface → implementations)
  4. Exception propagation & `try-with-resources` flow (`flowchart TD`)

- [ ] **Step 2: Embed 3 diagrams in `roadmap/02-modern-java-and-concurrency-basics.md`**
  1. Collection selection decision flow (`flowchart TD` for `List`, `Set`, `Map`, `Queue`)
  2. Stream pipeline lazy execution (`flowchart LR`: Source → `filter` → `map` → `collect`)
  3. Concurrent HTTP worker threads vs stateless `@Service` + Virtual Threads I/O parking (`sequenceDiagram` or `flowchart LR`)

- [ ] **Step 3: Embed 4 diagrams in `roadmap/03-maven-docker-dev-and-sql-jdbc.md`**
  1. Maven build & repository resolution (`flowchart LR`: `pom.xml` + `~/.m2` → `target/*.jar`)
  2. Local dev architecture: Host Java App (`localhost:5432`) → Docker Compose Postgres container + named volume (`flowchart LR`)
  3. HTTP Status Code decision flow (`flowchart TD`: Auth? → Valid? → Exists? → Conflict? → `200`/`201`)
  4. HikariCP pool + JDBC `PreparedStatement` transaction `commit` / `rollback` (`sequenceDiagram`)

- [ ] **Step 4: Embed 3 diagrams in `roadmap/04-spring-boot-and-rest-apis.md`**
  1. Request Pipeline architecture (`flowchart LR`: Client → `OncePerRequestFilter` → `DispatcherServlet` → `HandlerInterceptor` → `@Aspect` Proxy → `@RestController` → `@Service` → `@Repository`)
  2. Dynamic Proxy self-invocation trap (`sequenceDiagram` comparing external bean call through proxy vs `this.method()` bypass)
  3. DTO Validation & `@RestControllerAdvice` (`ProblemDetail`) flow (`flowchart TD`)

- [ ] **Step 5: Verify VitePress build & Mermaid syntax for Stages 1–4**

Run:
```bash
npm run build
node --input-type=module -e '
import fs from "node:fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM("<!DOCTYPE html><body></body>");
globalThis.window = dom.window;
globalThis.document = dom.window.document;
Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true });
const { default: mermaid } = await import("mermaid");
mermaid.initialize({ startOnLoad: false });
const files = [
  "roadmap/01-core-java-and-memory.md",
  "roadmap/02-modern-java-and-concurrency-basics.md",
  "roadmap/03-maven-docker-dev-and-sql-jdbc.md",
  "roadmap/04-spring-boot-and-rest-apis.md"
];
let total = 0;
for (const f of files) {
  const blocks = [...fs.readFileSync(f, "utf8").matchAll(/```mermaid\r?\n([\s\S]*?)```/g)];
  for (const [idx, b] of blocks.entries()) {
    try { await mermaid.parse(b[1]); total++; }
    catch (err) { console.error(`Mermaid error in ${f} #${idx + 1}:`, err.message); process.exit(1); }
  }
}
console.log("VALID_DIAGRAMS:", total);
'
```
Expected: Build passes with `0` errors and script prints `VALID_DIAGRAMS: 14` (or greater).

- [ ] **Step 6: Commit Stage 1–4 diagrams**

```bash
git add roadmap/01-core-java-and-memory.md roadmap/02-modern-java-and-concurrency-basics.md roadmap/03-maven-docker-dev-and-sql-jdbc.md roadmap/04-spring-boot-and-rest-apis.md
git commit -m "docs: add independent architecture and workflow diagrams to Stages 1-4"
```

---

### Task 4: Independent Diagrams for Stages 5–8 & Full End-to-End Site Verification

**Files:**
- Modify: `roadmap/05-jpa-transactions-and-flyway.md`
- Modify: `roadmap/06-security-and-access-control.md`
- Modify: `roadmap/07-testing-observability-and-shipping.md`
- Modify: `roadmap/08-capstone-and-scale-unlocks.md`

**Interfaces:**
- Consumes: `vitepress-plugin-mermaid` and all routes configured in Task 1 & Task 2.
- Produces: 13 focused independent Mermaid diagrams across Stages 5–8 + verified static site build in `.vitepress/dist/`.

- [ ] **Step 1: Embed 4 diagrams in `roadmap/05-jpa-transactions-and-flyway.md`**
  1. Flyway startup & Hibernate `ddl-auto=validate` workflow (`flowchart LR`)
  2. Hibernate Entity Lifecycle (`stateDiagram-v2`: `Transient` → `Managed` ↔ `Detached` → `Removed`)
  3. N+1 Query problem vs. DTO Projection / `JOIN FETCH` (`sequenceDiagram`)
  4. External API call *outside* `@Transactional` + `AFTER_COMMIT` event workflow (`sequenceDiagram`)

- [ ] **Step 2: Embed 3 diagrams in `roadmap/06-security-and-access-control.md`**
  1. Spring Security `SecurityFilterChain` → `401`/`403` handlers → `@PreAuthorize` + IDOR ownership check (`flowchart TD`)
  2. JWT Access Token + Hashed Refresh Token Rotation & Reuse Detection (`sequenceDiagram`)
  3. Webhook `HMAC-SHA256` raw-body verification flow (`flowchart LR`)

- [ ] **Step 3: Embed 3 diagrams in `roadmap/07-testing-observability-and-shipping.md`**
  1. Testing Pyramid architecture (`flowchart TD`: Unit → `@WebMvcTest` → `@DataJpaTest` → `@SpringBootTest` + `Testcontainers` + `WireMock`)
  2. MDC Correlation ID & Structured JSON Logging request lifecycle (`sequenceDiagram`)
  3. Multi-Stage Docker Build pipeline (`flowchart LR`: `maven:3.9` build → `eclipse-temurin:21-jre-alpine` non-root runtime + `HEALTHCHECK`)

- [ ] **Step 4: Embed 3 diagrams in `roadmap/08-capstone-and-scale-unlocks.md`**
  1. Capstone end-to-end architecture (`flowchart LR`: Client → Security Filter → Controller → Service → Postgres + External Gateway)
  2. Transactional Outbox + Kafka/RabbitMQ async decoupling (`flowchart LR`)
  3. Expand-and-Contract zero-downtime migration workflow across rolling deploys (`flowchart TD`)

- [ ] **Step 5: Run full static build, route completeness, and Mermaid parse verification**

Run:
```bash
npm run build
node --input-type=module -e '
import fs from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";
const dom = new JSDOM("<!DOCTYPE html><body></body>");
globalThis.window = dom.window;
globalThis.document = dom.window.document;
Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true });
const { default: mermaid } = await import("mermaid");
mermaid.initialize({ startOnLoad: false });
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : path.join(dir, e.name)
  );
}
const mdFiles = walk("roadmap").filter((f) => f.endsWith(".md"));
let diagrams = 0;
for (const f of mdFiles) {
  const blocks = [...fs.readFileSync(f, "utf8").matchAll(/```mermaid\r?\n([\s\S]*?)```/g)];
  for (const [idx, b] of blocks.entries()) {
    try { await mermaid.parse(b[1]); diagrams++; }
    catch (err) { console.error(`Mermaid parse error in ${f} (diagram #${idx + 1}):`, err.message); process.exit(1); }
  }
  const relHtml = f.replace(/^roadmap[\\/]/, "").replace(/\.md$/, ".html");
  if (!fs.existsSync(path.join(".vitepress/dist", relHtml))) {
    throw new Error("Missing built HTML route: " + relHtml);
  }
}
console.log("ALL_FILES:", mdFiles.length, "VALID_DIAGRAMS:", diagrams);
'
```
Expected: `npm run build` exits `0` with zero dead-link errors, all Markdown pages map to existing `.vitepress/dist/*.html` routes, and `VALID_DIAGRAMS` reports all parsed diagrams (`>= 36` total including existing overview/topic flowcharts).

- [ ] **Step 6: Commit Stage 5–8 diagrams and verify clean working tree**

```bash
git add roadmap/05-jpa-transactions-and-flyway.md roadmap/06-security-and-access-control.md roadmap/07-testing-observability-and-shipping.md roadmap/08-capstone-and-scale-unlocks.md
git commit -m "docs: add independent architecture and workflow diagrams to Stages 5-8"
git status
```
Expected: Clean working tree (`nothing to commit, working tree clean`).
