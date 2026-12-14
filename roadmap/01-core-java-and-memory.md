# Stage 1: Toolchain, Core Java & JVM Mental Model

- **Prerequisites:** None
- **Topic Roadmap:** [01-core-java-topics.md](./topics/01-core-java-topics.md)
- **Goal:** Build complete, gap-free fluency in Core Java—toolchain (`JShell`, `CLASSPATH`), variables, all 8 primitive types, operators, strings, arrays, control flow, methods, packages, memory model, all 4 OOP pillars, practical SOLID principles, nested classes, and exceptions.
- **Outcome:** You understand every fundamental Java construct, read stack traces from bottom to top, apply `interface` vs `abstract class` vs composition cleanly, and avoid the reference, mutability, and equality traps that break real backend systems.

---

## Why This Stage Matters

Most beginner backend bugs aren't caused by Spring Boot or PostgreSQL—they happen because a developer used `double` for money, compared `Integer` objects with `==`, called `obj.toString()` on `null`, misunderstood inheritance/polymorphism, or forgot `hashCode()` when overriding `equals()`. Mastering core fundamentals *together* with real engineering habits prevents production bugs before frameworks even enter the picture.

---

## 1. Real Development Environment & Workflow

### JDK Setup, `CLASSPATH` & `JShell`
- Install **Java 21+ (LTS)** using [SDKMAN!](https://sdkman.io/) or Eclipse Temurin (`winget`/`brew`).
- Understand the toolchain:
  - `javac` compiles `.java` source files into `.class` bytecode.
  - `java` starts the **JVM**, locates classes via the **classpath** (`-cp`), and executes bytecode (interpreting + JIT-compiling hot paths). Knowing classpath resolution explains `ClassNotFoundException` vs `NoClassDefFoundError`.
  - **`jshell`:** Built-in JDK REPL for testing Java expressions, APIs, and `record`s interactively in seconds.
- **CLI I/O:** `System.out.printf`, `System.err`, and `Scanner` (inside `try-with-resources`).

```mermaid
flowchart LR
    SRC["Source (.java)"] -->|"javac"| BYTE["Bytecode (.class)"]
    BYTE -->|"java -cp ... (Classpath)"| CL["JVM ClassLoader"]
    CL --> EXEC["Interpreter + JIT Compiler"]
    REPL["JShell (Interactive REPL)"] -.->|"Quick experiments"| EXEC
```

### IntelliJ IDEA & Git Hygiene
- **Debugger:** Breakpoints + **conditional breakpoints**, **Step Over (`F8`)**, **Step Into (`F7`)**, **Resume (`F9`)**, evaluating expressions, and inspecting the **Call Stack**.
- **Navigation & Refactoring:** Go to declaration (`Ctrl+B` / `Cmd+B`), safe rename (`Shift+F6`), extract method (`Ctrl+Alt+M` / `Cmd+Opt+M`).
- **Git:** `init`, `status`, `diff`, `add`, `commit`, `log --oneline`, `branch`, `switch`, and `.gitignore` (`.idea/`, `*.iml`, `target/`, `*.class`, `.env`).

---

## 2. Variables, Data Types, Scope & Operators

### Variables, Constants, Defaults & Scope
- **Declaration & Initialization:** `int retryCount = 3;`
- **`final`:** `final int maxRetries = 5;` prevents reassignment. Defaulting locals/parameters to `final` (or keeping them effectively final) prevents accidental mutation bugs.
- **Default Values vs. Uninitialized Locals:** Instance/static fields receive defaults (`0`, `0L`, `0.0`, `false`, `\u0000`, `null`); **local variables have NO defaults** and fail to compile if read uninitialized.
- **Scope:** Block `{ ... }` scope, method parameters, instance fields (heap), and `static` class fields (shared across the JVM—avoid mutable `static` state in backends).

### All 8 Primitive Types & Real-World Rules
| Type | Size | Typical Backend Use | Watch Out For |
| :--- | :--- | :--- | :--- |
| `byte` | 8-bit | Binary I/O buffers, file streams | Signed (`-128` to `127`) |
| `short` | 16-bit | Rare in app logic | Narrow range (`-32,768` to `32,767`) |
| `int` | 32-bit | Counters, page sizes | Overflows silently past `2,147,483,647` |
| `long` | 64-bit | DB IDs, epoch ms, money in minor units (`cents`) | Suffix literals with `L` (`100_000L`, never `l`); underscores allowed (`1_000_000L`) |
| `float` | 32-bit | Graphics/ML | Binary floating-point rounding error |
| `double` | 64-bit | Non-financial metrics/rates | **NEVER use for money** (`0.1 + 0.2 != 0.3`); watch `NaN`/`Infinity` (`Double.isNaN`) |
| `boolean` | logical | Flags, predicates (`isActive`, `hasAccess`) | Name as clear predicates |
| `char` | 16-bit UTF-16 | Single characters | `'a' + 1 == 98` (numeric promotion!); use `String` + `codePoints()` for Unicode text |

> **Real Development Rule — Money & Rounding:** Represent money as **`long` minor units** (cents) or **`BigDecimal`** (`new BigDecimal("19.99")`, constructed from `String`, never `double`) with explicit `setScale(2, RoundingMode.HALF_UP)`.

### Type Casting, Numeric Promotion & Wrapper Traps
- **Integer Division Trap:** `5 / 2 == 2`, not `2.5`. Cast or use `5.0 / 2` when fractions matter.
- **Widening vs. Narrowing:** `int` → `long` is automatic; `long` → `int` requires `(int)` and truncates silently (use `Math.toIntExact(value)` to fail safely).
- **`+=` Implicit Cast Quirk:** `short s = 1; s += 2;` compiles (auto-casts), whereas `s = s + 2;` fails (`s + 2` promotes to `int`).
- **Wrapper Classes (`Integer`, `Long`, `Boolean`, `Double`):**
  - **Unboxing NPE:** `Integer count = null; int x = count;` throws `NullPointerException`.
  - **`==` Cache Bug:** `Integer` caches `-128..127`. `Integer.valueOf(100) == 100` is `true`, while `1000 == 1000` is `false`! **Always compare wrappers with `.equals()` or `Objects.equals(a, b)`.**

### Operators & Precedence
- Arithmetic (`+`, `-`, `*`, `/`, `%`), unary (`++i` vs `i++`), relational (`==`, `!=`, `<`, `<=`, `>`, `>=`), ternary (`cond ? a : b`—never nest).
- **Logical Short-Circuiting (`&&`, `||`) vs Non-Short-Circuit (`&`, `|`):** `&&`/`||` stop early and enable null guards (`user != null && user.isActive()`); `&`/`|` evaluate both sides (and perform bitwise operations on integers).
- **`Math` Helpers:** `Math.min`, `Math.max`, `Math.abs`, `Math.clamp`, `Math.round`.

---

## 3. Strings, Arrays & Control Flow

### `String` Deep Dive
- **Immutable & Pooled:** Every modification allocates a new `String`.
- **Null-Safe Conversions & Comparisons:**
  - Compare with `.equals()`, `.equalsIgnoreCase()`, or `Objects.equals(a, b)` (never `==`).
  - Use **`String.valueOf(obj)`** instead of `obj.toString()` when `obj` might be `null`!
  - Watch left-to-right concatenation (`"Sum: " + 1 + 2` → `"Sum: 12"`).
- **Essential Methods:** `isEmpty()` vs `isBlank()`, `strip()` (Unicode-aware) vs `trim()`, `length()`, `substring()`, `indexOf()`, `split()`, `replace()`, `String.join(", ", items)`, `formatted(...)`.
- **`StringBuilder`:** Always use `StringBuilder` inside loops instead of `+`.
- **Text Blocks (`"""..."""`):** Multiline SQL and JSON templates.

### Arrays (`[]`)
- 1D & 2D arrays (`int[]`, `int[][]`), zero-indexed, fixed-length (`ArrayIndexOutOfBoundsException`).
- `java.util.Arrays`: `toString()`, `deepToString()`, `copyOf()`, `sort()`, `equals()`.

### Control Flow
- `if` / `else if` / `else` — prefer **early-return guard clauses**.
- `for`, enhanced `for-each`, `while`, `do-while`, `break`, `continue` (extract a method instead of tangled labeled breaks).
- **Modern `switch` Expressions (Java 14–21):**
  ```java
  int feeBps = switch (tier) {
      case FREE -> 250;
      case PRO, TEAM -> 100;
      case ENTERPRISE -> 50;
  };
  ```
  *(Gotcha: `switch (str)` throws `NullPointerException` if `str` is `null` unless you explicitly handle `case null -> ...` in Java 21+.)*

---

## 4. Methods, Packages, Access Control, `static` & Initialization

### Methods, `this`, Overloading & Varargs
- Method signature = name + parameter types; overloading; varargs (`String... tags`).
- **`this` keyword:** Disambiguates fields, chains constructors (`this(id, Currency.USD)`), or passes current instance.
- **`Objects.requireNonNull(arg, "arg must not be null")`** + static imports (`import static java.util.Objects.requireNonNull;`) for crisp constructor validation.

### Packages, Access Modifiers & `static`
- Reverse-domain packages: `com.acme.ledger.{model,service,repository}`.
- **Access Modifiers:** `private`, package-private (default), `protected`, `public`. Keep fields `private`; keep internal helpers package-private.
- **`static` vs Instance & Initialization Order:** `static` fields/`static {}` blocks (once at class load) → instance fields/blocks → constructor body.

---

## 5. The JVM & Memory Mental Model

### Stack vs. Heap, Pass-by-Value & Copying
- **Stack:** Per-thread frames holding local primitives and **object references**.
- **Heap:** Shared object storage reclaimed by Garbage Collection when unreachable.
- **Pass-by-Value:** Mutating a passed object affects the caller; reassigning the local reference does not.

```mermaid
flowchart LR
    subgraph STACK["Thread Stack (Frame)"]
        P["int bonus = 100"]
        REF["Account acc (ref 0x4A)"]
    end
    subgraph HEAP["Shared Heap"]
        OBJ["Account Object (0x4A) balance = 500"]
    end
    REF -->|"Points to heap object"| OBJ
```
- **Shallow vs. Deep Copy:** Copying a reference or top-level list shares nested mutable objects. Use **copy constructors** or `List.copyOf`—never use `Object.clone()` (broken design).

### Immutability & the `Object` Contract (`toString`, `equals`, `hashCode`)
- **Manual Immutability:** `final class`, `private final` fields, no setters, defensive copies.
- **`Object` Methods:**
  - `toString()` for readable debug logs (omit secrets!).
  - **`equals()` & `hashCode()` Contract:** If `a.equals(b)`, `a.hashCode() == b.hashCode()` **must** hold.
  - **`instanceof` vs `getClass()` in `equals()`:** Prefer `instanceof` (or pattern matching) rather than `getClass() != o.getClass()`, because Hibernate runtime proxies are generated *subclasses* of your entity!

---

## 6. All 4 OOP Pillars, Practical SOLID, Nested Classes & Exceptions

### 1. Encapsulation
Hide mutable state behind `private` fields and validate invariants in constructors/methods (avoid anemic getter/setter bags).

### 2. Abstraction (`interface` vs. `abstract class`)
Expose **what** an operation does while hiding **how** it works:
- **`interface` (Default Boundary Choice):** Pure capability contracts (`PaymentGateway`, `LedgerRepository`); supports multiple implementations, `default` / `static` / `private` methods.
- **`abstract class` (Shared State / Template Method):** Cannot be instantiated; shares common fields, constructors, and skeletal methods alongside `abstract` hooks.

### 3. Inheritance (`extends`, `super`, Overriding & Composition)
- Subclasses inherit via `extends`, invoke `super(...)` first in constructors, and annotate overrides with `@Override`.
- **`final` class/method:** Blocks subclassing (`String`) or overriding.
- **Composition Over Inheritance:** Prefer `OrderService` *has-a* `PaymentGateway` interface over fragile `extends` trees.

### 4. Polymorphism (Static vs. Dynamic Dispatch)
- **Compile-time:** Method overloading.
- **Runtime Dynamic Dispatch:** `PaymentGateway gw = new StripeGateway(); gw.charge(amount);` executes the concrete subtype at runtime—the backbone of Spring DI.

```mermaid
classDiagram
    class LedgerService {
        -LedgerRepository repo
        +deposit(id, cents)
    }
    class LedgerRepository {
        <<interface>>
        +findById(id)
        +save(account)
    }
    class InMemoryLedgerRepository {
        +findById(id)
        +save(account)
    }
    class FileLedgerRepository {
        +findById(id)
        +save(account)
    }
    LedgerService --> LedgerRepository : depends on abstraction
    LedgerRepository <|.. InMemoryLedgerRepository : implements
    LedgerRepository <|.. FileLedgerRepository : implements
```
- **Safe Downcasting:** Use pattern matching `if (gw instanceof StripeGateway stripe)` rather than unchecked casts.

### Practical SOLID Principles (Connecting Stage 1 to Spring DI)
- **S (Single Responsibility):** One cohesive reason to change (don't cram HTTP parsing, tax math, and SQL in one class).
- **O (Open/Closed):** Add a new payment provider by implementing `PaymentGateway`, not rewriting a giant `if/else`.
- **L (Liskov Substitution):** Subtypes must honor parent contracts without surprising exceptions.
- **I (Interface Segregation):** Keep interfaces small and focused rather than 20-method god interfaces.
- **D (Dependency Inversion):** High-level services depend on abstractions (`LedgerRepository`), not concrete DB implementations.

### Nested, Inner & Anonymous Classes + `enum`s
- **`static` nested classes** (`Order.Builder`) vs non-static inner classes (hold hidden outer reference) vs **anonymous classes** (precursor to Stage 2 lambdas).
- **`enum`s with fields & methods** (`Currency.USD.decimalPlaces()`).

### Exceptions, Stack Traces & Resource Safety
- **Hierarchy:** `Throwable` → `Error` (never catch) vs checked `Exception` vs `RuntimeException`.
- **Backend Convention:** Custom unchecked `RuntimeException`s for domain errors; wrap checked I/O exceptions preserving root cause (`super(msg, cause)`).
- **Reading Stack Traces:** Always scan down to the **`Caused by:`** root exception first, then trace up to the first line in *your* package!
- **Multi-catch & Suppressed Exceptions:** `catch (IOException | SQLException e)` and deterministic cleanup via **`try-with-resources`** (`AutoCloseable`).

```mermaid
flowchart TD
    TRY["Enter try (AutoCloseable res)"] --> BODY["Execute block"]
    BODY -->|"Normal exit"| CLOSE1["Auto res.close()"]
    BODY -->|"Throws primary exception"| CLOSE2["Auto res.close()"]
    CLOSE2 -->|"close() also throws"| SUPP["Attached as Suppressed Exception"]
    CLOSE2 -->|"close() succeeds"| CATCH["Matching catch / propagate"]
    SUPP --> CATCH
```
- **`assert` Trap:** Never use Java's `assert` keyword for production validation—it is **disabled** unless `-ea` is passed to the JVM! Use `if (...) throw` or `Objects.requireNonNull`.

---

## What to Ignore for Now

| Topic | Why Skip It Here |
| :--- | :--- |
| **Swing, AWT, JavaFX, Applets** | Desktop GUI frameworks; unused in server-side Java. |
| **Legacy `Date`, `Calendar`, `Vector`, `Hashtable`, `clone()`** | Replaced by `java.time`, modern Collections, and copy constructors/`record`s. |
| **GC Tuning Flags & Custom `ClassLoader`s** | Premature optimization before running real services. |
| **Java Module System (`module-info.java`)** | Uncommon in typical Spring Boot application repos. |

---

## Recommended Resources
- [dev.java — Java Language Basics](https://dev.java/learn/language-basics/)
- [dev.java — Classes and Objects](https://dev.java/learn/classes-objects/)
- [dev.java — Inheritance & Interfaces](https://dev.java/learn/inheritance/)
- [dev.java — Exceptions](https://dev.java/learn/exceptions/)

---

## Real-World Lab & Checkpoint: Multi-Package CLI Ledger

Build a **CLI Account Ledger** (`com.example.ledger.{model,service,repository,exception}`):
- [ ] Money modeled with `long` cents or `BigDecimal` + `RoundingMode.HALF_UP` (zero `double`s) and `Currency` `enum`
- [ ] Demonstrates all 4 OOP pillars + SOLID: `LedgerRepository` interface with two implementations (`InMemoryLedgerRepository`, `FileLedgerRepository`), plus an `abstract class` or template helper where shared state applies
- [ ] Uses `Objects.requireNonNull`, defensive copying (no `clone()`), proper `equals()`/`hashCode()` (using `instanceof`), and `try-with-resources`
- [ ] Tested in `jshell` for quick expressions and stepped through in **IntelliJ Debugger** (including reading a chained `Caused by:` stack trace)

---

**Next:** [Stage 2 — Modern Java, Collections & Concurrency Basics](./02-modern-java-and-concurrency-basics.md)
