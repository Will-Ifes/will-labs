---
name: will-system-quality
description: Build or review web applications, APIs, databases, permissions, business workflows and integrations; ensure correctness, UX and maintainability. For anything that will run in production with real users, also load will-saas-production.
---
# System quality
Read relevant project architecture and commands; use actual stack versions. Preserve interfaces unless authorized. For Angular, React, Next.js, NestJS or other stacks, consult relevant official docs when uncertain; do not apply framework-specific advice to unrelated stacks.
- Define domain invariants, authz server-side, validation, error and loading states, data integrity, transaction boundaries, concurrency and idempotency where applicable.
- For money and sensitive data, verify permissions, precision, audit trail, rollback and abuse cases; no production secrets or destructive migrations.
- For UI, use existing design tokens, responsiveness, keyboard accessibility and readable empty/error states. Inspect rendered desktop and mobile, not just component code.
- For SaaS, backend, auth, payments, personal data, AI/paid APIs or deploy, also apply `will-saas-production` (security, HTTP contracts, data integrity, operations, LGPD, payments) even when the request does not mention it.
- Add targeted regression tests and avoid speculative abstraction. Use existing lint, typecheck, tests and build. Use relevant third-party skills only if installed and audited (Superpowers, Vercel React for React, security review for sensitive work).
