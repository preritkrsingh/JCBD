# Stage 2 Topic Roadmap: Modern Java, Collections & Concurrency Basics

- **Deep Guide:** [02-modern-java-and-concurrency-basics.md](../02-modern-java-and-concurrency-basics.md)
- **Stage Goal:** Master Collections (`SequencedCollection`, `Arrays.asList` vs `List.of`), Generics, Java 21+ idioms, Streams (including primitive streams & parallel traps), Regex, UTF-8/NIO.2, runtime annotations, and backend concurrency (`ReentrantLock`, `Semaphore`, `CountDownLatch`, `CompletableFuture`, Virtual Threads).

---

## Visual Topic Flow

```mermaid
flowchart TD
    T1["2.1 Collections, Sequenced API & HashMap Traps"] --> T2["2.2 Generics, Erasure & PECS"]
    T2 --> T3["2.3 Records, Sealed Types & Pattern Guards"]
    T3 --> T4["2.4 Optional, java.time, UUID & Base64"]
    T4 --> T5["2.5 Streams, Primitive Streams & Parallel Trap"]
    T5 --> T6["2.6 Regex, UTF-8, Classpath & NIO.2 Files"]
    T6 --> T7["2.7 Annotations & Reflection Basics"]
    T7 --> T8["2.8 Concurrency, Locks, Latch, CompletableFuture & Virtual Threads"]
    T8 --> CP["Checkpoint: Concurrent Log/Order Processor"]
```

---

## Detailed Topic Roadmap

### 2.1 Collections, `SequencedCollection` & Traps (`Core`)
- [ ] `ArrayList` vs `LinkedList`, `HashSet`/`LinkedHashSet`/`TreeSet`, `HashMap`/`LinkedHashMap`/`TreeMap`, `ArrayDeque`, `PriorityQueue`, `EnumMap`/`EnumSet`
- [ ] Java 21 `SequencedCollection` / `SequencedMap` (`.getFirst()`, `.getLast()`, `.reversed()`)
- [ ] `List.of`/`List.copyOf` vs `Arrays.asList` (mutable elements + nulls) vs `Collections.unmodifiableList` (live view trap)
- [ ] `Map` shortcuts (`getOrDefault`, `putIfAbsent`, `computeIfAbsent`, `merge`) & **never mutating `HashMap` key fields**
- [ ] Safe removal (`removeIf`) & `Comparator.comparing(...).thenComparing(...).nullsLast(...)`
- **Mastery Check:** Show how mutating a key's field after `map.put(key, val)` breaks `map.get(key)`.

### 2.2 Generics, Erasure & PECS (`Core`)
- [ ] Generic classes/interfaces (`Repository<T, ID>`) & generic methods (never raw types!)
- [ ] Diamond operator `<>`, compile-time type erasure, `@SafeVarargs` awareness
- [ ] Bounded parameters (`<T extends Comparable<T>>`) & PECS (`? extends` producer, `? super` consumer)
- **Mastery Check:** Implement `InMemoryRepository<T, ID>` and explain type erasure limitations.

### 2.3 `record`, `sealed` Types & `when` Pattern Guards (`Core`)
- [ ] `record` compact constructors (validation + `List.copyOf`), local `record`s in methods
- [ ] `var` readability rules
- [ ] `sealed interface` / `permits` + `switch` pattern matching with `when` guards
- **Mastery Check:** Model `PaymentResult` with a `when` guard matching timeout errors separately.

### 2.4 `Optional`, `java.time`, `UUID` & `Base64` (`Core`)
- [ ] `Optional` return conventions (`map`, `flatMap`, `orElse`, `orElseThrow`) & anti-patterns
- [ ] `Instant` (UTC), `LocalDate`, `ZonedDateTime`, `Duration`, `Period`, `DateTimeFormatter`, injected `Clock`
- [ ] `UUID.randomUUID()` & `Base64.getUrlEncoder().withoutPadding()`
- **Mastery Check:** Write a deterministic token expiry check using `Instant` and an injected `Clock`.

### 2.5 Functional Style, Streams & Parallel Trap (`Core`)
- [ ] `Predicate`, `Function`, `Consumer`, `Supplier`, `UnaryOperator`, method references
- [ ] `filter`, `map`, `flatMap`, `distinct`, `sorted`, `limit`; `toList()`, `groupingBy`, `partitioningBy`, `joining`, `toMap` (with merge!), `reduce`
- [ ] Primitive streams (`IntStream`, `LongStream`) avoiding boxing overhead
- [ ] **Why to avoid `.parallelStream()`** in web backends (shared `ForkJoinPool.commonPool()`, lost `ThreadLocal`)
- **Mastery Check:** Sum order totals using `mapToLong` (`LongStream`) and explain why `.parallelStream()` breaks `ThreadLocal` context.

### 2.6 Regex, UTF-8, Classpath & NIO.2 Files (`Important`)
- [ ] Pre-compiled `static final Pattern` + `Matcher` (vs `String.matches` in loops & ReDoS awareness)
- [ ] Explicit `StandardCharsets.UTF_8` everywhere
- [ ] `Path` + `Files.lines(path, UTF_8)` lazy streaming (OOM prevention) & `ClassLoader.getResourceAsStream`
- **Mastery Check:** Stream a classpath CSV resource lazily in `UTF_8` and parse lines with a compiled `Pattern`.

### 2.7 Annotations & Runtime Reflection Basics (`Important`)
- [ ] `@Override`, `@Deprecated`, `@Retention(RetentionPolicy.RUNTIME)`, `@Target`
- [ ] Conceptual `Class<?>`, `Method`, `Field` inspection (how Spring/Jackson work)
- **Mastery Check:** Write a custom `@NotBlank` annotation and validate fields via reflection.

### 2.8 Concurrency, Locks, Coordination & Virtual Threads (`Core`)
- [ ] Stateless beans vs shared-state race conditions; `volatile` (`happens-before` visibility) vs `AtomicLong` / `LongAdder`
- [ ] `ConcurrentHashMap`, `ReentrantLock` / `ReadWriteLock` (`tryLock` + `finally unlock`), `Semaphore`, `CountDownLatch`
- [ ] Deadlock prevention (lock ordering) & `ThreadLocal.remove()` leak prevention
- [ ] Bounded `ThreadPoolExecutor`, `AutoCloseable` `ExecutorService` (`try-with-resources`), `CompletableFuture` (`.exceptionally()`, `.orTimeout()`)
- [ ] Java 21+ Virtual Threads & `synchronized` pinning awareness (prefer `ReentrantLock` on Java 21–23)
- **Mastery Check:** Throttle 50 virtual-thread tasks to max 5 concurrent executions using `Semaphore` and wait for completion with `CountDownLatch`.

---

### Skip in Stage 2 (`Ignore`)
- `sun.misc.Unsafe`, lock-free CAS engineering, `ForkJoinPool` internals
- Manual `wait()` / `notify()` coordination
- Writing custom DI/ORM frameworks with Reflection

---

**Previous:** [Stage 1 Topic Roadmap](./01-core-java-topics.md) | **Next:** [Stage 3 Topic Roadmap — Backend Infrastructure](./03-infrastructure-topics.md)
