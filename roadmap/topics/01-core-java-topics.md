# Stage 1 Topic Roadmap: Toolchain, Core Java & JVM Mental Model

- **Deep Guide:** [01-core-java-and-memory.md](../01-core-java-and-memory.md)
- **Stage Goal:** Master every Core Java building block in exact learning order—toolchain (`JShell`, `CLASSPATH`, IntelliJ Debugger), variables, all 8 primitives, operators, strings, arrays, control flow, methods, memory model, all 4 OOP pillars, practical SOLID, nested classes, and exceptions.

---

## Visual Topic Flow

```mermaid
flowchart TD
    T1["1.1 JDK, CLASSPATH, JShell, Debugger & Git"] --> T2["1.2 Variables, Defaults, Scope & Constants"]
    T2 --> T3["1.3 All 8 Primitives, Casting & Money Rules"]
    T3 --> T4["1.4 Wrappers, Operators & Precedence"]
    T4 --> T5["1.5 Strings, Null-Safe Text & Arrays"]
    T5 --> T6["1.6 Control Flow & Switch Expressions"]
    T6 --> T7["1.7 Methods, Packages, Access & Static"]
    T7 --> T8["1.8 JVM Memory, Copying & Object Contract"]
    T8 --> T9["1.9 Encapsulation, Abstraction & Inheritance"]
    T9 --> T10["1.10 Polymorphism, Composition & Practical SOLID"]
    T10 --> T11["1.11 Enums & Nested/Anonymous Classes"]
    T11 --> T12["1.12 Exceptions, Stack Traces & Try-With-Resources"]
    T12 --> CP["Checkpoint: Multi-Package CLI Ledger"]
```

---

## Detailed Topic Roadmap

### 1.1 JDK, `CLASSPATH`, `JShell`, Debugger & Git (`Core`)
- [ ] Install Java 21+ LTS (`SDKMAN!` / Temurin), verify `java -version`, `javac -version`, `JAVA_HOME`
- [ ] `javac` → `.class` bytecode vs `java` JVM execution & classpath (`ClassNotFoundException` vs `NoClassDefFoundError`)
- [ ] `jshell` interactive REPL for quick expression testing + basic CLI I/O (`printf`, `System.err`, `Scanner`)
- [ ] IntelliJ Debugger: breakpoints, conditional breakpoints, `F8`/`F7`/`F9`, Call Stack
- [ ] Git init, `status`, `diff`, `commit`, `branch`, `.gitignore`
- **Mastery Check:** Test a `BigDecimal` snippet in `jshell` and inspect a Call Stack frame via a conditional breakpoint in IntelliJ.

### 1.2 Variables, Defaults, Scope & Constants (`Core`)
- [ ] Declaration vs initialization vs reassignment
- [ ] Field defaults (`0`, `false`, `null`) vs uninitialized local compile error
- [ ] Block scope, method params, instance fields, `static` fields (and why mutable `static` breaks concurrency)
- [ ] `final` locals/params & `static final` constants
- **Mastery Check:** Explain why uninitialized local variables fail to compile while instance fields default to `0`/`null`.

### 1.3 All 8 Primitives, Casting & Money Rules (`Core`)
- [ ] Integer primitives (`byte`, `short`, `int`, `long` with `L` & underscores `1_000_000L`, silent overflow)
- [ ] Floating-point (`float`, `double` + `NaN`/`Infinity` via `Double.isNaN`) + `boolean` + `char` (`'a' + 1` promotion, UTF-16/`codePoints()`)
- [ ] Integer division trap (`5 / 2 == 2`), widening vs narrowing casts, `Math.toIntExact`
- [ ] Money rule: `long` cents or `new BigDecimal("19.99")` + `RoundingMode.HALF_UP` (never `double`)
- **Mastery Check:** Compute a 7.5% tax on `$19.99` using `BigDecimal` + `RoundingMode.HALF_UP` with zero drift.

### 1.4 Wrappers, Operators & Precedence (`Core`)
- [ ] `Integer`, `Long`, `Boolean`, `Double`, unboxing NPE, `-128..127` cache trap (`==` vs `.equals()` / `Objects.equals()`)
- [ ] Arithmetic, compound (`+=` implicit narrowing cast quirk), unary (`++i` vs `i++`), relational, ternary
- [ ] Short-circuit `&&`/`||` vs non-short-circuit `&`/`|` (bitwise vs null-guard trap)
- [ ] Operator precedence & `Math` helpers (`min`, `max`, `abs`, `clamp`, `round`)
- **Mastery Check:** Explain why `Integer.valueOf(127) == 127` is `true` while `128 == 128` is `false` and why `short s = 1; s += 2;` compiles.

### 1.5 Strings, Null-Safe Text & Arrays (`Core`)
- [ ] `String` immutability, String Pool, `.equals()` / `.equalsIgnoreCase()` vs `==`
- [ ] `String.valueOf(obj)` (null-safe) vs `obj.toString()` (NPE), left-to-right `+` trap (`"Sum: " + 1 + 2`)
- [ ] `isBlank()`/`isEmpty()`, `strip()` vs `trim()`, `substring`, `indexOf`, `split`, `String.join`, `formatted`
- [ ] `StringBuilder` inside loops + Text blocks (`"""..."""`)
- [ ] 1D & 2D arrays (`int[]`, `int[][]`), `Arrays.toString()`, `deepToString()`, `copyOf()`, `sort()`, `equals()`
- **Mastery Check:** Safely format a nullable object and join 1,000 items in a loop using `StringBuilder`.

### 1.6 Control Flow & Modern `switch` (`Core`)
- [ ] `if`/`else` with **early-return guard clauses**
- [ ] `for`, enhanced `for-each`, `while`, `do-while`, `break`, `continue`
- [ ] Modern `switch` expressions (`->`, `yield`, exhaustiveness, and `case null` trap in Java 21+)
- **Mastery Check:** Handle a nullable `String` cleanly in a Java 21 `switch` expression without an NPE.

### 1.7 Methods, Packages, Access Control, `static` & Init Order (`Core`)
- [ ] Signatures, overloading, varargs (`String...`), `this` / `this(...)` chaining
- [ ] `Objects.requireNonNull` + static imports
- [ ] Reverse-domain packages, `private` / package-private / `protected` / `public`
- [ ] `static` vs instance & class init order (`static` block → instance fields → constructor)
- **Mastery Check:** Trace exact execution order of a class with a `static` block, instance initializer, and chained constructor.

### 1.8 JVM Memory, Copying & `Object` Contract (`Core`)
- [ ] Stack vs Heap, GC reachability, pass-by-value reference trace
- [ ] Shallow vs deep copy (copy constructors / `List.copyOf`; avoid broken `Object.clone()`)
- [ ] Manual immutability (`final class`, `private final` fields, defensive copies)
- [ ] `toString()`, `equals()`, `hashCode()` contract, and `instanceof` vs `getClass()` (proxy compatibility!)
- **Mastery Check:** Write an immutable class with a defensive copy constructor and working `equals`/`hashCode`.

### 1.9 Encapsulation, Abstraction & Inheritance (`Core`)
- [ ] Encapsulation (`private` state + invariant methods, no anemic getter/setter bags)
- [ ] **Abstraction:** `interface` (`default`/`static`/`private` methods) vs `abstract class` (shared state + template methods)
- [ ] **Inheritance:** `extends`, `Object` root, `super(...)`, `@Override`, `final` classes/methods, Liskov Substitution Principle
- **Mastery Check:** Build a `LedgerRepository` interface and explain when an `abstract class` is justified instead.

### 1.10 Polymorphism, Composition & Practical SOLID (`Core`)
- [ ] **Polymorphism:** static overloading vs runtime dynamic dispatch (`PaymentGateway gw = new StripeGateway()`)
- [ ] Safe downcasting (`if (gw instanceof StripeGateway s)`)
- [ ] **Composition over Inheritance** + practical **SOLID** (`SRP`, `OCP`, `LSP`, `ISP`, `DIP`)
- **Mastery Check:** Swap `InMemoryLedgerRepository` for `FileLedgerRepository` via constructor-injected interface polymorphism.

### 1.11 `enum`s & Nested/Anonymous Classes (`Important`)
- [ ] `enum`s with fields, constructors, methods (`Currency.USD.decimalPlaces()`)
- [ ] `static` nested classes (`Builder`) vs non-static inner classes vs anonymous classes
- **Mastery Check:** Implement an `enum` with per-constant strategy methods and a `static` nested `Builder` class.

### 1.12 Exceptions, Stack Traces & Resource Safety (`Core`)
- [ ] `Throwable` → `Error` vs checked `Exception` vs `RuntimeException`
- [ ] Custom unchecked domain exceptions preserving cause (`super(msg, cause)`)
- [ ] Reading chained **`Caused by:`** stack traces bottom-to-top
- [ ] Multi-catch (`catch (A | B e)`), **`try-with-resources`** (`AutoCloseable`), and why `assert` must NEVER be used for production validation
- **Mastery Check:** Wrap a checked `IOException` into a custom domain `RuntimeException`, clean up with `try-with-resources`, and locate the root cause in the stack trace.

---

### Skip in Stage 1 (`Ignore`)
- Swing, AWT, JavaFX, Applets
- Legacy `java.util.Date`, `Calendar`, `Vector`, `Hashtable`, `Object.clone()`
- GC tuning flags, custom `ClassLoader`s, `module-info.java`

---

**Next:** [Stage 2 Topic Roadmap — Modern Java, Collections & Concurrency Basics](./02-modern-java-topics.md)
