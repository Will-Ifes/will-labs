---
name: will-verification
description: Verify substantive code, visual, game and release changes before declaring completion. Gather test and visual evidence and report limits.
---
# Verification before delivery
Inspect changed files and scope. Compare the result with the acceptance criteria and failure cases defined before implementation; if none were written, write them now from the request (not from the code) and test against them, because tests derived from the implementation repeat its misreadings. Run relevant regression tests, static checks and build commands defined in the repo. Exercise user paths for UI or gameplay and inspect actual screenshots/renders when available. For security or financial changes include negative cases and permission boundaries (another tenant's id, missing auth, invalid input, duplicate and concurrent requests, upstream timeout). For SaaS/backend changes run `will-saas-production/scripts/saas_audit.py` and address each high finding. Re-run failed checks after fixes; do not suppress failure or weaken tests to pass.

Report concise evidence: what changed; commands/results; screenshots or paths if applicable; limitations, assumptions and remaining risks. Label untested targets. Do not imply tests, device performance, deployment or visual quality that were not observed. Keep delivery proportional to task; for trivial work a direct targeted check is enough.

## Will Labs profile
For UI work run the installed `will-ui-ux-engineering/scripts/will_ui.py audit` and inspect migration debt separately from introduced violations. Component changes require public-contract and consumer evidence. Use the evidence gate for significant visual work; missing screenshots/comparisons, accessibility checks or attributed assessments remain pending. Never refresh baselines automatically or claim optional integrations are operational from catalog presence.

## Game engineering
For substantial game art/graphics or gameplay changes apply `will-game-engineering/references/quality-gates.md` when available. Require actual in-engine captures for visual sign-off, matched profiling for performance claims, and playable paths for gameplay. Missing evidence remains pending; do not equate an offline Blender render with runtime correctness.

## Compliance engineering
For release-wide reviews use `will-compliance-engineering/scripts/compliance_gate.py` on the evidence metadata and independently verify underlying artifacts. Failed/pending controls block internal release sign-off; metadata completeness is not legal certification. For isolated changes verify affected controls and report scope only.

For selected capabilities distinguish reference/candidate from operational. Verify underlying evidence, deduplicate findings and test required gates with actual tools. A routing plan is not an executed check. Report pending prerequisites and risks explicitly.

For significant motion use actual playback evidence and key frames, reduced-motion/failure fallback, immediate controls, performance and resource cleanup; for SEO verify public/private route boundaries, rendered metadata and actual observed indexing separately. Never infer success from catalog presence.
