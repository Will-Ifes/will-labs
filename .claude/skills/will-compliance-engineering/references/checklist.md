# Brazil baseline: 17 controls from the user's checklist
| ID | Control | Evidence or applicability |
|---|---|---|
| C01 | Privacy notice | Compare actual categories, purposes, legal bases, sharing, rights, retention and contact to notice. |
| C02 | Terms of service | Actual contract, responsibilities, subscription conditions, version/acceptance where appropriate; legal review. |
| C03 | Cookies | Inventory storage and purposes; consent where required, reject and change preferences; no forced optional consent. |
| C04 | Refund/cancellation | Determine CDC applicability, remote purchase withdrawal, policy, cancellation and refund execution. |
| C05 | Forms and LGPD | Field-purpose mapping, legal basis, notices, server validation and authorization; no blanket mandatory consent. |
| C06 | Data minimization | Justify each required field, retention and access; remove excess, including logs/analytics. |
| C07 | Tracking scripts | Inventory pixels, SDKs, third parties and network destinations; test pre-choice, rejection, acceptance and revocation. |
| C08 | Accessibility | Applicable LBI; technical target WCAG 2.2 AA; automated and manual checks, document gaps. |
| C09 | Image alternatives | Meaningful alt for informative images, empty alt for decorative, accessible names for functional images. |
| C10 | Contrast | WCAG AA 4.5:1 normal text, 3:1 large text and applicable non-text UI; check actual rendered states/themes and exceptions. |
| C11 | Keyboard | Tab order, visible focus, controls, modal focus/return, escape where appropriate, no unintended traps. |
| C12 | Genuine reviews | Verify source/permission, distinguish demo fixtures from real users; no fabricated ratings or testimonials. |
| C13 | Truthful claims | Evidence for price, discounts, features, uptime, security, metrics and guarantees; no misleading omissions. |
| C14 | Copyright | Provenance and license for images, icons, fonts, music, models, code and AI-generated assets; rights of third parties. |
| C15 | Business identity | Applicable provider identity, CPF/CNPJ as legally required, contact and address; use verified facts only. |
| C16 | LGPD compliance | Data inventory, bases, rights handling, security, processor contracts, transfers, retention and incidents. |
| C17 | Other legal risks | Sector/territory, minors, sensitive data, AI, contracts, consumer law, IP and accessibility; record unknowns and escalation. |

Use applicability by facts rather than universal boilerplate. E.g. a static website without optional tracking does not automatically need a consent banner; confirm hosting/logs and actual requests. A B2B contract is not automatically outside consumer law; evaluate facts. Remote consumer contracts may require the statutory seven-day withdrawal right (CDC art.49); do not invent an exception. Accessibility is not satisfied by a widget or an automated score. A policy is not proof of its implementation. For each not_applicable provide a factual reason; unknown is pending. A release gate is internal quality policy, not a guarantee against legal claims.
