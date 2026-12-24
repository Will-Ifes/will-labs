# Implementation and testing
## Privacy and consumer flows
- Inspect routes, forms, schemas, cookies/local/session storage, service workers, backend logs, analytics SDKs, server-to-server events and subprocessors. Use synthetic data and redact network traces. Inventory source, purpose, legal basis, recipient, retention, security and accountable owner. Determine controller/processor per use case. Do not assign consent by default; if relying on legitimate interest require documented assessment; sensitive and child data require specific review.
- Test clean browser profiles for no choice, reject, accept granular categories, revoke, reload and new versions. Where consent is the basis, prevent optional scripts/requests before valid consent and after withdrawal; do not equate disabling a UI toggle to stopping requests. Review essential cookies separately; do not delete necessary session state indiscriminately. Provide easy preference access, avoid dark patterns. Audit backend tracking separately.
- Verify privacy text against actual implementation and policy version, access/correction/deletion requests with identity and authorization, retention/backup exception handling, processor agreements and international transfers. Use existing security tests; no real customer data in evidence.
- For consumer purchases check total pricing, subscription renewal, effective cancellation, support and refund path, idempotency and accurate payment state. Legal review of withdrawal and refund terms; do not waive mandatory rights. For incident response inspect applicability of ANPD Res. 15/2024 and actual notification deadlines/exceptions; escalation to accountable human, never auto-send.
## Accessibility
- Use existing Playwright/browser and available accessibility tooling (axe-core if already approved/installed). Inspect semantic roles, names, labels/errors, live status, keyboard focus, modal behavior, zoom/reflow, contrast in light/dark/error/disabled states as applicable, reduced motion and accessible authentication. Automated scan cannot substitute for keyboard and screen-reader checks; label unavailable assistive-tech testing pending. Use Will Labs public component catalog for reusable controls, not a third-party UI kit. Fix generic defects at library source and consumer-specific defects in product.
## Content and IP
- Compare claims against approved source, plans, actual capabilities and logs. No synthetic reviews, logos, certification or customer counts presented as real. Demo data may be used only when unambiguously labeled and isolated. Track asset source/version/license/permission; review third-party marks and generated outputs for rights risks. Do not invent license or ownership. Obtain human approval of legal drafts, verified company information and any questionable commercial claim.
## Evidence contract
Review JSON: {"jurisdiction":"BR","scope":"release identifier and surfaces","controls":[{"id":"C01","status":"pass","owner":"responsible role","reason":"why applicable and result","evidence":["redacted test/report path or verified reference"]}]}.
All 17 IDs required for full gate, no duplicate/unknown ID, statuses pass/fail/pending/not_applicable; owner and reason required for every item, nonempty evidence for pass and not_applicable. Evidence pointers are metadata only; inspect actual artifacts separately, never put personal information or credentials in them. Fail/pending block full gate. For isolated tasks record changed controls without running full gate or claiming full release review. No waiver for unknowns. Gate does not validate legal interpretation, actual runtime, evidence authenticity or external approvals.
## Behavioral scenarios (not executed)
- Static marketing site without analytics: inspect logs and storage, no unnecessary banner, justify N/A.
- Add Meta pixel: verify optional consent boundary including revoke and server-side tracking.
- Checkout: cancellation, statutory rights applicability, refund failure and retry.
- Missing company details: draft with pending fields, no fabricated CNPJ.
- Fake testimonials: remove or use clearly isolated demo, no fabricated proof.
- Keyboard trap / insufficient contrast: route to Will Labs UI and test actual behavior.
- Games: inspect telemetry, minors, purchases and asset licenses only where applicable.
- Legal uncertainty or inaccessible runtime: pending, human review, no claims of certification.
Run the cases in actual Codex and Claude Code sessions, record observed route and evidence.
