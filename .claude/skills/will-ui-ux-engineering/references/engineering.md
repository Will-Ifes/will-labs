# Engineering contract
A generic component change records public props (required/default/optional), events, variants, states, semantic tokens, responsive behavior, accessibility, composition, limitations, examples, tests, deprecations and compatibility. Metadata extracted from TypeScript is authoritative for types, not proof of accessibility or visual quality. Request missing design/test evidence rather than fabricate it.

Visual review weights come from policy.json: target 90/100. Record the evaluator, method, artifact, commit and criterion score. Automated checks and heuristic/human assessments are separate. Architecture, broken critical flows, critical accessibility, layout failure, privacy/license/permission violations, unauthorized breaking changes and relevant regressions block regardless of score. Baselines never refresh automatically. A screenshot alone is not a visual comparison or WCAG certification.

State coverage: normal, hover, keyboard focus, press, selected, disabled, read-only and loading/empty/error where applicable. Verify event containment, cursor, focus restore, keyboard paths, touch targets, overflow, reflow/zoom, reduced motion and theme contrast. Keep native semantics inside Will Labs. Use cards for narrow data views, responsive overlays, adjacent pagination controls and scrollable tabs when suited to context. Library API must not contain order, commission or other product rules.

Performance: measure before/after for the same dataset/device; consider visible content first, route splitting, bounded virtualization and cache freshness. Do not add memo/callback or infrastructure without a measured reason. No production claims from one local sample.

Anti-generic review is contextual: check useful density, hierarchy, identity, typography, purposeful motion, meaningful status, excessive nested cards/shadows/gradients and decorative badges. Do not turn aesthetic heuristics into blanket prohibitions.

Migration: inventory every legacy finding with owner, severity, module, evidence, proposed replacement, dependencies and acceptance. Fix safe integration defects first; keep the rest visible in the existing backlog without changing IDs/priorities or declaring full conformity.
