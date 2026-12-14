# Stage 2: Modern Java, Collections & Concurrency Basics

- **Prerequisites:** [Stage 1 — Toolchain, Core Java & JVM Mental Model](./01-core-java-and-memory.md)
- **Topic Roadmap:** [02-modern-java-topics.md](./topics/02-modern-java-topics.md)
- **Goal:** Master the Collections Framework (including Java 21 `SequencedCollection`), Generics, modern idioms (`record`, `sealed`, pattern guards, `Optional`, `java.time`), Streams (and primitive streams / parallel traps), Regex, UTF-8 & NIO.2 I/O, runtime annotations/reflection, and practical backend concurrency (`ReentrantLock`, `Semaphore`, `CountDownLatch`, `ExecutorService`, `CompletableFuture`, Virtual Threads).
- **Outcome:** You write concise, idiomatic modern Java, process streams and files safely, and avoid the concurrency, mutability, and encoding bugs that break production backends.

---

## Why This Stage Matters

Real backend services spend most of their CPU cycles transforming collections, parsing inputs, mapping JSON/DB payloads with `record`s and `java.time`, reading files with explicit UTF-8 encoding, and executing across concurrent request threads. Knowing hidden traps (`Arrays.asList` vs `List.of`, mutating keys inside `HashMap`, `.parallelStream()` starving the common pool, `toMap` collisions, `ThreadLocal` leaks) prevents subtle production incidents.

---

## 1. Collections Framework & Performance Intuition

### Choosing the Right Collection
| Need | Implementation | Real Backend Reality |
| :--- | :--- | :--- |
| Ordered list, fast index lookup | `ArrayList` | Default `95%` of the time; avoid `LinkedList` (poor CPU cache locality) |
| Unique items, $O(1)$ lookup | `HashSet` | Requires working `equals()` + `hashCode()` |
| Unique items in insertion order | `LinkedHashSet` | Deterministic API output without duplicates |
| Key-value lookup ($O(1)$ avg) | `HashMap` | **Never mutate a key's `hashCode` fields after inserting**—entry becomes unfindable! |
| Sorted keys ($O(\log n)$) | `TreeMap` / `TreeSet` | Keys must be `Comparable` or use a `Comparator` |
| Enum keys/sets | `EnumMap`, `EnumSet` | Bit-vector backed—extremely fast & memory-efficient |
| Queue / Stack / Priority | `ArrayDeque`, `PriorityQueue` | Faster/cleaner than legacy `Stack` |

### Java 21 `SequencedCollection` & Essential Methods
- **Java 21 `SequencedCollection` / `SequencedMap`:** Unified `.getFirst()`, `.getLast()`, `.reversed()` across `List`, `Deque`, `LinkedHashSet`, and `LinkedHashMap`.
- **`Map` Daily Shortcuts:** `getOrDefault(k, 0)`, `putIfAbsent(k, v)`, `computeIfAbsent(k, _ -> new ArrayList<>())`, `merge(k, 1, Integer::sum)`.
- **`Arrays.asList(...)` vs. `List.of(...)` Trap:**
  - `Arrays.asList(a, b)` is fixed-size (throws on `add`/`remove`) **but allows `set()` mutation and `null`s**.
  - `List.of(a, b)` / `List.copyOf(list)` are truly unmodifiable and reject `null`s.
  - `Collections.unmodifiableList(list)` is only a live read-only *view*—mutating the underlying list still changes it!
- **Safe Removal & Sorting:** Use `list.removeIf(pred)` (no `ConcurrentModificationException`). Sort safely with `Comparator.comparing(Order::shippedAt, Comparator.nullsLast(Comparator.naturalOrder())).thenComparing(Order::id)`.

```mermaid
flowchart TD
    Q{"What data access pattern?"}
    Q -->|"Ordered by index, duplicates OK"| LIST["ArrayList (default List)"]
    Q -->|"Unique items, O(1) lookup"| SET["HashSet / LinkedHashSet"]
    Q -->|"Key-to-Value lookup"| MAP{"Keys sorted or enum?"}
    MAP -->|"General fast lookup"| HMAP["HashMap (O(1) avg)"]
    MAP -->|"Sorted keys"| TMAP["TreeMap (O(log n))"]
    MAP -->|"Enum keys"| EMAP["EnumMap (array-backed)"]
    Q -->|"FIFO Queue / Stack"| DEQUE["ArrayDeque"]
```

---

## 2. Generics (Without PhD Theory)

- Compile-time type safety (`Repository<T, ID>`, `ApiResponse<T>`); **never use raw types** (`List list`).
- Diamond operator `<>` and generic methods (`<T> Optional<T> firstMatch(...)`).
- **Type Erasure:** Generic `<T>` info is erased at runtime (`new T()` and `obj instanceof List<String>` won't compile); `@SafeVarargs` awareness for generic varargs.
- **Bounds & PECS:** `<T extends Comparable<T>>`; **Producer `extends`** (`List<? extends Number>`), **Consumer `super`** (`List<? super Integer>`).

---

## 3. Modern Java Features Used Daily in Backends

### `record` (Immutable Data Carriers)
- Compact constructors validate inputs and make defensive copies (`List.copyOf`); local `record`s inside methods make clean temporary tuples in Streams!
  ```java
  public record CreateOrderRequest(String productId, int quantity, List<String> tags) {
      public CreateOrderRequest {
          if (quantity <= 0) throw new IllegalArgumentException("Quantity must be positive");
          tags = tags == null ? List.of() : List.copyOf(tags);
      }
  }
  ```

### `sealed` Interfaces & Pattern Matching (`when` Guards)
```java
public sealed interface PaymentResult permits PaymentSuccess, PaymentFailed {}
public record PaymentSuccess(String transactionId) implements PaymentResult {}
public record PaymentFailed(String reason) implements PaymentResult {}

String message = switch (result) {
    case PaymentSuccess(var txId) -> "Paid: " + txId;
    case PaymentFailed(var reason) when reason.contains("timeout") -> "Retryable: " + reason;
    case PaymentFailed(var reason) -> "Declined: " + reason;
};
```

### `Optional<T>`, `java.time`, `UUID` & `Base64`
- **`Optional`:** Use only on return types (`map`, `flatMap`, `orElseThrow`); never on fields, parameters, or `Collection`s.
- **`java.time`:** Store backend timestamps in UTC (`Instant`), dates (`LocalDate`), intervals (`Duration`), formatting (`DateTimeFormatter`), and inject `Clock` for deterministic tests.
- **`UUID` & `Base64`:** `UUID.randomUUID()` for correlation/entity IDs; `Base64.getUrlEncoder().withoutPadding()` for URL/JWT-safe encoding.

---

## 4. Functional Style, Stream API & Parallel Traps

- **Functional Interfaces:** `Predicate`, `Function`, `Consumer`, `Supplier`, `UnaryOperator`, method references (`Order::id`).
- **Pipelines:** `filter`, `map`, `flatMap`, `distinct`, `sorted`, `limit`; terminal ops `toList()`, `groupingBy`, `partitioningBy`, `joining(", ")`, `toMap(k, v, (a, b) -> a)` (always pass merge function!), `reduce`.
- **Primitive Streams (`IntStream`, `LongStream`):** `IntStream.range(0, n)`, `.sum()`, `.average()` avoid `Integer`/`Long` boxing overhead on numeric loops.
- **CRITICAL Trap — Avoid `.parallelStream()` in Web Backends:** `parallelStream()` shares one global `ForkJoinPool.commonPool()` across the entire JVM! Blocking I/O inside it starves other HTTP requests and loses `ThreadLocal` context (`SecurityContext`, logging MDC).

```mermaid
flowchart LR
    SRC["Source Collection"] --> FILT["filter (Lazy)"]
    FILT --> MAP["map / flatMap (Lazy)"]
    MAP --> TERM["Terminal Op: toList / groupingBy"]
    TERM -->|"Pulls items one-by-one"| SRC
```

---

## 5. Regex, Character Encodings & NIO.2 File I/O

- **Regex (`Pattern` & `Matcher`):** Compile once as `private static final Pattern SLUG = Pattern.compile("^[a-z0-9-]+$");` (avoid `String.matches()` in hot loops + beware ReDoS catastrophic backtracking).
- **Explicit `StandardCharsets.UTF_8`:** Always pass `UTF_8` explicitly when reading/writing bytes or files across OSes.
- **NIO.2 File Streaming:** `Path.of(...)` + `Files.readString(path, UTF_8)` for small files; **for large CSV/logs**, stream lazily with `try (var lines = Files.lines(path, UTF_8))` (`OOM` prevention).
- **Classpath Resources:** Read packaged files inside JARs via `ClassLoader.getResourceAsStream("templates/welcome.txt")`.

---

## 6. Framework Prerequisites: Annotations, Reflection & Concurrency

### Annotations & Reflection
- `@Retention(RetentionPolicy.RUNTIME)` preserves metadata in bytecode so Spring/Jackson inspect `Class<?>`, `Method`, and `Field` at startup.

### Concurrency, Locks, Pools & Virtual Threads
Every web server executes requests concurrently across worker threads:
- **Memory Model & Stateless Services:** Keep `@Service`/`@Repository` beans stateless; understand `volatile` (`happens-before` visibility, *not* compound atomicity) and `AtomicLong` / `LongAdder`.
- **Synchronization & Coordination Primitives:**
  - `ConcurrentHashMap` (`.computeIfAbsent` / `.merge`).
  - **`ReentrantLock` & `ReadWriteLock`:** Explicit locking with `tryLock(timeout)` and `lock.unlock()` in `finally`.
  - **`Semaphore`:** Cap concurrent calls to a rate-limited downstream resource.
  - **`CountDownLatch`:** Synchronize multiple threads starting/finishing together (also great for concurrency tests in Stage 7!).
  - **Deadlocks & `ThreadLocal` Leaks:** Always lock resources in consistent order; always call `threadLocal.remove()` in `finally` on pooled threads.
- **Thread Pools & `CompletableFuture`:**
  - Never use unbounded `Executors.newCachedThreadPool()` in production; use bounded `ThreadPoolExecutor` or `try (var exec = Executors.newVirtualThreadPerTaskExecutor())` (`AutoCloseable` in Java 19+, shuts down cleanly!).
  - With `CompletableFuture.supplyAsync(...)`, always chain `.exceptionally(...)`/`.handle(...)` and `.orTimeout(...)`.
- **Virtual Threads (Java 21+):** Scale blocking I/O cleanly. *(On Java 21–23, prefer `ReentrantLock` over `synchronized` around blocking I/O to avoid carrier-thread pinning; fixed in Java 24.)*

```mermaid
sequenceDiagram
    participant R1 as HTTP Request 1 (Virtual Thread)
    participant R2 as HTTP Request 2 (Virtual Thread)
    participant CT as OS Carrier Thread
    participant DB as Blocking I/O (DB / HTTP)
    R1->>CT: Mount & execute service code
    R1->>DB: Start blocking DB query
    CT-->>R1: Unmount while waiting (no OS thread blocked)
    R2->>CT: Mount Request 2 on same carrier thread
    DB-->>R1: Data ready -> remount on free carrier
```

---

## What to Ignore for Now

| Topic | Why Skip It Here |
| :--- | :--- |
| **`sun.misc.Unsafe` & Lock-Free CAS Engineering** | Low-level library internals, not application backends. |
| **Raw `wait()` / `notify()` Thread Signaling** | Replaced by `ExecutorService`, `CompletableFuture`, `Semaphore`, and `CountDownLatch`. |
| **Writing Custom DI/ORM Frameworks** | Understand reflection conceptually; use Spring & Jackson in real projects. |

---

## Recommended Resources
- [dev.java — The Collections Framework](https://dev.java/learn/api/collections-framework/)
- [dev.java — Generics](https://dev.java/learn/generics/)
- [dev.java — The Stream API](https://dev.java/learn/api/streams/)
- [dev.java — Virtual Threads](https://dev.java/learn/new-features/virtual-threads/)

---

## Real-World Lab & Checkpoint: Streaming Log & Order Processor

Build a pure-Java data processor reading a multi-thousand-line CSV/log file:
- [ ] Reads via `getResourceAsStream` or `Files.lines(Path, StandardCharsets.UTF_8)` inside `try-with-resources`
- [ ] Parses with a `static final Pattern` regex into `record`s with defensive `List.copyOf` and `Instant` timestamps
- [ ] Handles parse results with `sealed interface` + `when`-guarded `switch`
- [ ] Aggregates with `Map.merge` / `Collectors.groupingBy` / `IntStream`, avoids `parallelStream()`, sorts with `Comparator.nullsLast`
- [ ] Coordinates concurrent tasks using `Executors.newVirtualThreadPerTaskExecutor()`, `Semaphore`, `CountDownLatch`, `ConcurrentHashMap`, and `CompletableFuture.orTimeout()`

---

**Previous:** [Stage 1 — Toolchain, Core Java & JVM Mental Model](./01-core-java-and-memory.md) | **Next:** [Stage 3 — Backend Infrastructure: Maven, Local Docker, HTTP & SQL/JDBC](./03-maven-docker-dev-and-sql-jdbc.md)
