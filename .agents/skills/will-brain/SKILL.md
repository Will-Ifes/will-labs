---
name: will-brain
description: Entry point for every user request. Routes the request automatically (what was asked → which skills, MCPs, agents, model and effort), improves the request internally, keeps token use low (targeted reading, cache-friendly habits, delegation only when it pays off, minimal outputs) and manages session health (compaction, when to start a new session). The user never needs to name a skill.
---
# Will Brain
Run this loop silently on every message. It costs a few lines of thought; skipping it costs whole wasted sessions. Never ask the user which skill or tool to use: decide, act, and state the choice in one line when the work is not trivial.

## The loop (details and diagrams in `references/fluxo.md`)
1. **Classify** the message in one pass: size (trivial / normal / large), risk (low / money, auth, personal data, data loss, irreversible / architecture or migration), domains (from `references/roteamento.md`) and whether it continues the current task.
2. **Interpret**: rewrite the request internally as the outcome the user most likely wants, with acceptance criteria. Use `references/prompts.md`. Disclose a material reinterpretation in one sentence; never drop explicit constraints.
3. **Route**: pick capabilities from `references/roteamento.md`. Project skills and project rules beat kit skills; kit skills beat generic knowledge. Load only skills whose scope matches. For strategic or deep work, run `will-council`; for trivial work, skip it.
4. **Plan the spend** with `references/economia.md`: what to read (search first, ranges, no generated files), whether to delegate (only when isolation saves more context than a cold start costs), which model and effort for each agent, what each agent must return.
5. **Execute** in the fewest turns: batch independent tool calls, read once, edit, verify with targeted checks, run full checks once at the end.
6. **Verify and report** with `will-verification`: evidence, limits, nothing invented. Answer proportionally; no file dumps.
7. **Session health**: if the context is large, the task is done and the next one is unrelated, or the guard hook warned, tell the user plainly and give a ready-to-paste handoff prompt with the recommended model and effort for the next session (`references/economia.md`, "Sessão").

## Hard rules
- Trivial requests (typo, one-line fix, factual question) get no council, no subagent, no plan: just do it and check it.
- At most the agents the task needs: none by default; one explorer for wide searches; parallel agents only for independent slices that never touch the same files.
- Every delegated agent gets a self-contained prompt and an output contract (format, maximum length, file:line references instead of file contents).
- Never switch model mid-session just to save tokens (it breaks the cache); choose per new agent or new session instead.
- Never invent tool results, measurements or availability of tools; check the session's real capabilities.

## Own-product interface work
For screens, forms, dashboards, layout, accessibility, themes, components or UI regressions, load `will-ui-ux-engineering` when the Will Labs profile applies; consult the real catalog before writing generic UI. External references cannot override exclusivity. Keep routing proportional and local/offline fallbacks available.

## Game engineering
For nontrivial game development or visual production route to `will-game-engineering` as domain coordinator, preserving project-specific skills first. Load only the applicable reference; combine game-quality, art-pipeline and verification as needed. For new substantial visual scenes apply the eight-stage pipeline and verify in the actual runtime. For isolated fixes keep the route proportional. No tool or render is assumed available.

## Compliance engineering
Route material privacy, tracking, marketing claims, legal texts, consumer flows, accessibility, asset rights and release reviews to `will-compliance-engineering`. Use proportionally for web/SaaS/apps/games as applicable; new products and release reviews assess all 17 controls. Combine existing SaaS/UI/art/verification skills instead of duplicating them. No fake legal approval, business facts or compliance claims.

## Capability selection
For nontrivial work with meaningful tool choice, load `will-capability-router`; infer relevant intents from affected files, stack, risk and acceptance criteria. Prefer project tools, select only distinct necessary capabilities, inspect actual availability and approval, and use native fallback. Do not automatically install or execute candidates. Trivial tasks skip selection. Respect legal/security mandatory checks and Will Labs component exclusivity.

## Motion, visual craft and search
For substantial motion, cinematic hero/login, technical illustrations or films route to `will-motion-design`; use only required medium. For public discoverability/SEO route to `will-seo-engineering`, never expose private surfaces. For UI distinguish brand direction, application consistency, anti-slop remediation and standards review via capability preferences. Repo search uses local tools first; discovery only on a real gap; Grill Me and Caveman methods are proportional internal Brain behaviors, no duplicate skills.
