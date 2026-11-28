---
name: will-verification
description: Verify substantive code, visual, game and release changes before declaring completion. Gather test and visual evidence and report limits.
---
# Verification before delivery
Inspect changed files and scope. Run relevant regression tests, static checks and build commands defined in the repo. Exercise user paths for UI or gameplay and inspect actual screenshots/renders when available. For security or financial changes include negative cases and permission boundaries. Re-run failed checks after fixes; do not suppress failure or weaken tests to pass.

Report concise evidence: what changed; commands/results; screenshots or paths if applicable; limitations, assumptions and remaining risks. Label untested targets. Do not imply tests, device performance, deployment or visual quality that were not observed. Keep delivery proportional to task; for trivial work a direct targeted check is enough.
