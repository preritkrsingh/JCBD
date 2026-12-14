# Stage 6 Topic Roadmap: Security & Access Control

- **Deep Guide:** [06-security-and-access-control.md](../06-security-and-access-control.md)
- **Stage Goal:** Master `SecurityFilterChain` ordering, `BCrypt`, JWT access + hashed refresh rotation, HMAC webhook/API-key validation (`MessageDigest.isEqual`), RBAC + IDOR protection, `DelegatingSecurityContextExecutor`, rate limiting, and OWASP hardening.

---

## Visual Topic Flow

```mermaid
flowchart TD
    T1["6.1 SecurityFilterChain, @Order & Stateless Policy"] --> T2["6.2 BCrypt, Registration & Password Reset Hygiene"]
    T2 --> T3["6.3 JWT Access Tokens & Refresh Token Rotation"]
    T3 --> T4["6.4 API Keys & HMAC Webhook Verification"]
    T4 --> T5["6.5 RBAC, IDOR Ownership & Async SecurityContext"]
    T5 --> T6["6.6 Filter 401/403, Rate Limiting & OWASP Hardening"]
    T6 --> CP["Checkpoint: Locked-Down Multi-User API"]
```

---

## Detailed Topic Roadmap

### 6.1 `SecurityFilterChain`, `@Order` & Stateless Policy (`Core`)
- [ ] Servlet filter execution before `DispatcherServlet` / `@RestController`
- [ ] `SessionCreationPolicy.STATELESS`, disabling form/Basic auth, ordering multiple chains (`@Order(1)` vs `@Order(2)`)
- [ ] CSRF rule: Bearer-header APIs vs cookie-auth APIs
- [ ] Default-deny routing (`.anyRequest().authenticated()`)
- **Mastery Check:** Separate a public/webhook chain (`@Order(1)`) from your JWT `/api/**` chain (`@Order(2)`).

### 6.2 `BCrypt`, Registration & Password-Reset Hygiene (`Core`)
- [ ] `BCryptPasswordEncoder` (or `Argon2`), duplicate email `409 Conflict`, omitting `passwordHash` from DTOs/`toString()`
- [ ] Single-use, short-lived, SHA-256 hashed password-reset tokens + revoking active sessions on reset (`Important`)
- **Mastery Check:** Verify Postgres stores a BCrypt password hash and hashed reset/refresh tokens—never raw secrets.

### 6.3 Stateless JWTs & Refresh Token Rotation (`Core`)
- [ ] Short-lived JWTs (`sub`, `roles`, `iat`, `exp`) + `OncePerRequestFilter` / `JwtDecoder` + `@AuthenticationPrincipal`
- [ ] Stateful SHA-256 hashed refresh tokens in Postgres (`expires_at`, `revoked_at`)
- [ ] `/auth/refresh` rotation + reuse-detection revocation & `/auth/logout` revocation
- **Mastery Check:** Replay an already-rotated refresh token and confirm the server revokes the token family.

### 6.4 API Keys & Webhook HMAC Verification (`Important`)
- [ ] Hashed service API keys (`X-API-Key`) compared with constant-time **`MessageDigest.isEqual(...)`**
- [ ] Verifying third-party `HMAC-SHA256` webhook signatures over raw request bytes with `MessageDigest.isEqual`
- **Mastery Check:** Reject a webhook payload whose HMAC signature differs by 1 byte without leaking timing differences.

### 6.5 RBAC, IDOR Ownership & Async SecurityContext (`Core`)
- [ ] `@EnableMethodSecurity`, `@PreAuthorize("hasRole('ADMIN')")` (plus `@PostAuthorize` awareness)
- [ ] **IDOR / BOLA Prevention:** Enforce `findByIdAndUserId(id, currentUserId)` on every user resource route
- [ ] Propagating auth across `@Async`/Virtual Threads with `DelegatingSecurityContextExecutor` (`Important`)
- **Mastery Check:** Verify User A gets `404`/`403` on User B's booking ID and async tasks retain `@AuthenticationPrincipal`.

### 6.6 Filter Errors, Rate Limiting & OWASP Hardening (`Core`)
- [ ] Custom `AuthenticationEntryPoint` (`401`) & `AccessDeniedHandler` (`403`) returning `ProblemDetail` JSON
- [ ] Rate-limiting `/auth/*` (`429 Too Many Requests` via Bucket4j / proxy) + failed-login audit logs (`Important`)
- [ ] Explicit CORS whitelist, OWASP headers (`nosniff`, `DENY`, `HSTS`), SSRF private-IP blocking, env-var secrets, OAuth2/OIDC mental model
- **Mastery Check:** Trigger `401` JSON, `403` JSON, and `429` rate limiting on auth endpoints.

---

### Skip in Stage 6 (`Ignore`)
- Building a custom OAuth2 Authorization Server from scratch
- SAML 2.0, Kerberos, LDAP
- Hand-rolled cryptography or custom JWT signing code

---

**Previous:** [Stage 5 Topic Roadmap](./05-persistence-topics.md) | **Next:** [Stage 7 Topic Roadmap — Testing, Observability & Docker](./07-testing-ops-docker-topics.md)
