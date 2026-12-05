---
name: will-verification
description: Verify substantive code, visual, game and release changes before declaring completion. Gather test and visual evidence and report limits.
---
# Verification before delivery
Inspect changed files and scope. Compare the result with the acceptance criteria and failure cases defined before implementation; if none were written, write them now from the request (not from the code) and test against them, because tests derived from the implementation repeat its misreadings. Run relevant regression tests, static checks and build commands defined in the repo. Exercise user paths for UI or gameplay and inspect actual screenshots/renders when available. For security or financial changes include negative cases and permission boundaries (another tenant's id, missing auth, invalid input, duplicate and concurrent requests, upstream timeout). For SaaS/backend changes run `will-saas-production/scripts/saas_audit.py` and address each high finding. Re-run failed checks after fixes; do not suppress failure or weaken tests to pass.

Report concise evidence: what changed; commands/results; screenshots or paths if applicable; limitations, assumptions and remaining risks. Label untested targets. Do not imply tests, device performance, deployment or visual quality that were not observed. Keep delivery proportional to task; for trivial work a direct targeted check is enough.

## Will Labs profile
For UI work run the installed `will-ui-ux-engineering/scripts/will_ui.py audit` and inspect migration debt separately from introduced violations. Component changes require public-contract and consumer evidence. Use the evidence gate for significant visual work; missing screenshots/comparisons, accessibility checks or attributed assessments remain pending. Never refresh baselines automatically or claim optional integrations are operational from catalog presence.
