---
name: will-saas-production
description: Use whenever building, changing or reviewing a SaaS, web app, API, backend, database, login/auth, multi-tenant data, payments, subscriptions, personal data (LGPD), AI/paid-API integration, deploy or production setup. Applies production defaults for stack choice, security, HTTP contracts, data integrity, operations, LGPD, payments and product quality without the user having to ask.
---
# SaaS production defaults
These are defaults, not optional extras: apply them in every change that touches the areas below, even when the request does not mention them. Scale depth to risk (a copy fix needs none; auth, money or personal data need all of the relevant checks). Project rules and existing architecture win over this skill; when they conflict with a security or integrity default, say so instead of silently following either.

## Before writing code
1. Write acceptance criteria and failure cases first (who may do what, what must never happen, what happens on retry, timeout, duplicate or concurrent request). Tests come from these criteria, not from your own implementation, so a misread business rule cannot be confirmed by tests written with the same misreading. When a rule is ambiguous, state your reading and ask if it changes money, permissions or data.
2. Read only the reference files that match the work:
   - Stack, architecture, new dependency or "add X technology": `references/arquitetura.md`
   - Login, sessions, permissions, tenants, secrets, user input, uploads, CORS: `references/seguranca.md`
   - Endpoints, errors, pagination, external/AI/paid APIs, rate limits: `references/api.md`
   - Schema, migrations, money, stock, concurrency, queries, backups: `references/dados.md`
   - Environments, CI/CD, deploy, observability, scaling, rollback, cost: `references/operacao.md`
   - Personal data, LGPD, payments, webhooks, subscriptions: `references/lgpd-e-pagamentos.md`
   - Screens, onboarding, errors shown to users, accessibility, pricing/unit economics: `references/produto.md`
3. Prefer the simplest design that satisfies the criteria. Every new technology must name the concrete problem it solves now.

## While implementing
- Enforce authorization on the server for every object access, scoped to the current tenant/owner. Hiding UI is never protection.
- Validate input at the boundary with a schema, return correct HTTP status with RFC 9457 Problem Details (`application/problem+json`) unless the project already has an error format, and never leak stack traces or secrets. Keep strict typing at boundaries (typed request user/tenant, no `any`).
- Keep integrity in the database (constraints, transactions, row locks or atomic updates), not only in the frontend or app code. Money is integer cents or fixed decimal, never float.
- Make retried operations idempotent (payments, webhooks, job handlers, "create" endpoints that clients may resend).
- Never put secrets in the repo, logs, prompts, client bundles or `NEXT_PUBLIC_*`/`VITE_*` variables. Never send real customer data to AI tools without authorization.
- Migrations must be versioned and compatible with the previous app version so code rollback stays possible.

## Before delivering
- Run `python <this skill folder>/scripts/saas_audit.py <repo>` (no dependencies, read-only). Fix or explain each finding; it is a tripwire, not a full review.
- Test the failure paths from step 1: other tenant's id (expect 403/404), missing auth (401), invalid input (400/422), duplicate/concurrent request, upstream timeout.
- Report which defaults were applied, which do not apply and why, and what remains a production risk (backups not restore-tested, no rate limit on a paid API, LGPD basis undefined, etc.). Do not claim "secure", "production-ready" or "LGPD compliant" without evidence; list what was verified.
- Challenge the request when needed: if the user asks for something that adds risk or unnecessary complexity (microservices for an MVP, float for money, client-side-only permission), say so with a simpler or safer alternative before implementing.

For material personal-data, consumer, tracking, legal-document or release changes, coordinate with `will-compliance-engineering` for contextual controls and actual evidence; retain existing security and payment requirements.

Use the capability router proportionally for API contract tests, DB integration, CI/IaC, observability and security. Adapt Matt Pocock TDD, Ponytail simplicity and Cloudflare/Trail of Bits review methods; independently validate findings. No production load/scan/deploy by automatic routing.
