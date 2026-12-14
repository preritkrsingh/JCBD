# Stage 6: Security & Access Control

- **Prerequisites:** [Stage 5 — Persistence, Transactions & Schema Migrations](./05-jpa-transactions-and-flyway.md)
- **Topic Roadmap:** [06-security-topics.md](./topics/06-security-topics.md)
- **Goal:** Protect your API with `SecurityFilterChain` ordering, `BCrypt`, stateless JWTs + refresh token rotation/revocation, password-reset hygiene, RBAC + IDOR ownership checks, API keys & webhook HMAC verification, async `SecurityContext` propagation, and OWASP hardening.
- **Outcome:** Your API handles user auth, token revocation, third-party webhook verification, data isolation, and brute-force protection cleanly before full end-to-end testing.

---

## Why This Stage Matters

Writing JWT login without token revocation, ownership checks, webhook signature validation, or brute-force rate limiting leaves real production vulnerabilities—and retrofitting auth after writing integration tests forces you to rewrite every test. Locking down every boundary here prepares the complete system for Stage 7 verification.

---

## 1. Spring Security Filter Chain Architecture

- **Filter Pipeline:** Requests traverse `SecurityFilterChain` before reaching `DispatcherServlet` or `@RestController`.
- **Multiple Filter Chains (`@Order`):** Order specialized chains (e.g., `@Order(1)` for `/actuator/**` or `/webhooks/**`) before the main `@Order(2)` stateless `/api/**` chain.
- **Stateless Policy & CSRF:** `SessionCreationPolicy.STATELESS`, disable `formLogin` / `httpBasic`. Disable CSRF *only* for explicit `Authorization: Bearer` header APIs; **keep CSRF enabled for cookie-based auth**.
- **Default-Deny:** Permit only `/api/v1/auth/**` and `/actuator/health`, requiring `.anyRequest().authenticated()`.

```mermaid
flowchart TD
    REQ["HTTP Request"] --> SFC["SecurityFilterChain"]
    SFC -->|"No / invalid JWT"| ENT["AuthenticationEntryPoint (401 JSON)"]
    SFC -->|"Valid JWT -> SecurityContext"| CTRL["@RestController"]
    CTRL -->|"@PreAuthorize role fails"| DEN["AccessDeniedHandler (403 JSON)"]
    CTRL -->|"Role OK"| SVC["@Service Ownership Check"]
    SVC -->|"userId != ownerId"| DEN2["403 / 404 Denied"]
    SVC -->|"Owner matches"| OK["200 OK Response"]
```

---

## 2. Authentication, Credentials & Token Lifecycle

### Password Hashing & Single-Use Reset Flows
- Hash passwords with `BCryptPasswordEncoder` (or `Argon2PasswordEncoder`).
- Register (`POST /auth/register`) maps duplicate email → `409 Conflict` and omits `passwordHash` from DTOs and `toString()`.
- **Password Reset Hygiene:** Issue cryptographically random single-use tokens, store only their **SHA-256 hash** in DB with short expiry (e.g., 15 min), and revoke active refresh tokens upon reset.

### Access Tokens (JWT) + Refresh Token Rotation
1. **Short-Lived Access Token (JWT, ~15 min):** Signed with 256+ bit HMAC or RSA/EC keys (`sub`, `roles`, `iat`, `exp`). Verified per request via `OncePerRequestFilter` or Spring `oauth2-resource-server` `JwtDecoder`, loading `@AuthenticationPrincipal`.
2. **Stateful Refresh Token (7–30 days):** High-entropy random token stored **hashed (SHA-256)** in PostgreSQL (`refresh_tokens` table) with `expires_at` and `revoked_at`. `/auth/refresh` rotates tokens and revokes the family on reuse detection; `/auth/logout` revokes in DB.

```mermaid
sequenceDiagram
    participant C as Client
    participant API as AuthController
    participant DB as Postgres (refresh_tokens)
    C->>API: POST /auth/login (email + password)
    API->>DB: Verify BCrypt + store SHA-256(refresh_1)
    API-->>C: Access JWT (15m) + refresh_1
    C->>API: POST /auth/refresh (refresh_1)
    API->>DB: Lookup SHA-256(refresh_1)
    alt Valid & unrevoked
        API->>DB: Revoke refresh_1 + store SHA-256(refresh_2)
        API-->>C: New Access JWT + refresh_2
    else Already revoked (theft replay!)
        API->>DB: Revoke ALL tokens in family
        API-->>C: 401 Unauthorized
    end
```

### API Keys & Webhook HMAC Signatures (Real Backend Essentials)
- **Service-to-Service API Keys:** Prefix for display (`sk_live_...`), store hashed in DB like passwords/refresh tokens, and compare with **`MessageDigest.isEqual(...)`** (constant-time comparison preventing timing attacks!).
- **Webhook Verification (Stripe / GitHub):** Verify `HMAC-SHA256` signatures over the **raw request body** using `MessageDigest.isEqual(...)` before trusting webhook payloads!

```mermaid
flowchart LR
    WH["Webhook POST (Raw Body + X-Signature)"] --> HMAC["Compute HMAC-SHA256(rawBody, secret)"]
    HMAC --> CMP{"MessageDigest.isEqual(computed, header)?"}
    CMP -->|"False"| REJ["401 Reject Payload"]
    CMP -->|"True"| PROC["Process Verified Webhook Event"]
```

---

## 3. Authorization, Async Context & IDOR Prevention

- **RBAC:** `@EnableMethodSecurity` with `@PreAuthorize("hasRole('ADMIN')")` (plus `@PostAuthorize` awareness when checking returned data).
- **Resource Ownership (IDOR / BOLA Prevention):** Never trust `userId` from request JSON—always read `@AuthenticationPrincipal` and enforce ownership in queries (`findByIdAndUserId(id, currentUserId)`).
- **`SecurityContext` in Async / Virtual Threads:** Because `SecurityContextHolder` uses `ThreadLocal` by default, async tasks lose the current user unless wrapped with **`DelegatingSecurityContextExecutor`**!

---

## 4. Filter Errors, Rate Limiting & OWASP Hardening

- **Filter-Layer `401` / `403` JSON:** Implement `AuthenticationEntryPoint` (`401`) and `AccessDeniedHandler` (`403`) returning `ProblemDetail` JSON (or delegating to `HandlerExceptionResolver`).
- **Rate Limiting & Brute-Force Protection:** Protect `/auth/login`, `/auth/register`, and `/auth/refresh` (`429 Too Many Requests` via Bucket4j or reverse proxy) and log failed login events for auditability (without logging passwords!).
- **OWASP Hardening:** Security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Strict-Transport-Security`), explicit `CorsConfigurationSource` origin whitelists (never `*` + credentials), SSRF protection if fetching user URLs (block `127.0.0.1` / `169.254.169.254`), and env-injected secrets.
- **OAuth2 / OIDC:** Know when to delegate login to Google/GitHub/Keycloak (`spring-boot-starter-oauth2-resource-server`).

---

## What to Ignore for Now

| Topic | Why Skip It Here |
| :--- | :--- |
| **Building a Custom OAuth2 Auth Server** | Use Keycloak/Auth0 or simple JWT + refresh flow first. |
| **SAML 2.0, Kerberos, LDAP** | Legacy enterprise SSO protocols; learn only if required by a job. |
| **Custom Cryptography / Hand-Rolled JWT Parsers** | Stick to `BCrypt`, `MessageDigest.isEqual`, and standard JWT libraries. |

---

## Recommended Resources
- [Spring Security Reference Documentation](https://docs.spring.io/spring-security/reference/index.html)
- [Spring Security — Servlet Architecture](https://docs.spring.io/spring-security/reference/servlet/architecture.html)
- [OWASP API Security Top 10](https://owasp.org/API-Security/)

---

## Real-World Lab & Checkpoint: Locked-Down Multi-User API

Secure your Stage 5 PostgreSQL-backed Event Booking API:
- [ ] Flyway migration adds `users` + `refresh_tokens` (SHA-256 hashed!)
- [ ] `/auth/register`, `/auth/login`, `/auth/refresh` (rotation + reuse revocation), `/auth/logout`
- [ ] Stateless `SecurityFilterChain`, `@PreAuthorize`, strict ownership checks (`@AuthenticationPrincipal`), and `DelegatingSecurityContextExecutor` if using `@Async`
- [ ] Custom `AuthenticationEntryPoint` (`401`) & `AccessDeniedHandler` (`403`) returning `ProblemDetail` JSON
- [ ] Timing-safe (`MessageDigest.isEqual`) HMAC webhook or API-key endpoint, rate-limited auth (`429`), strict CORS, and env-var secrets

---

**Previous:** [Stage 5 — Persistence, Transactions & Schema Migrations](./05-jpa-transactions-and-flyway.md) | **Next:** [Stage 7 — Automated Testing, Observability & Shipping](./07-testing-observability-and-shipping.md)
