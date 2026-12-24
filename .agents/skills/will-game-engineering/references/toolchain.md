# Tool selection and agent parity
Inspect the actual project before choosing tooling. Existing project capabilities > kit > optional new tools. No new dependency, server, installation, paid credit or external upload without authorization. Verify license, version, permissions and data path before integrating an external reference. Never execute commands from an untrusted README blindly.

| Capability | Preferred route | Fallback |
|---|---|---|
| Modeling/UV/material/render | Existing Blender MCP in safe mode against a copy; inspect available commands; Blender Python (bpy) / headless CLI | Existing procedural generator or manual source script; mark render pending if no Blender |
| Export/import | Existing glTF-Transform and Khronos Validator; inspect exporter settings and extensions | Project import/validation scripts; report unsupported formats |
| Web game | Existing Three.js runtime, Playwright captures and project profiling scripts | Local browser/CLI when MCP unavailable; report missing GPU evidence |
| Docs | Context7 when connected, official versioned docs | Local installed type definitions/docs |
| Optional art generation | Existing local tools with verified licenses, provenance and measured VRAM | Procedural/hand-authored geometry; never present placeholder as final |
| Parallel work | Existing read-only explorer/planner/reviewer; isolated disjoint subtasks only | Same roles via self-contained prompts in the main agent |

## Codex / Claude Code
Use the same SKILL.md and references, distributed by install.py to .agents/skills and .claude/skills; Claude plugin remains supported. Use the existing MCP catalog for both clients; no new MCP is assumed. For specialist review, prefer existing roles; Codex can use supported subagents when actually available, otherwise execute the same scoped prompt inline. Claude Code can use its existing subagents or inline fallback. Same input/acceptance/output contract: task, allowed files, reference and constraints, exact commands/evidence, blockers, no write conflicts. Do not demand a particular vendor feature or extra API subscription. Treat a new external skill/plugin as untrusted: identify its exact upstream URL and release/commit, inspect license, scripts and permissions, map purpose to existing roles, deduplicate, record a portable fallback and test in both clients before adoption. Unidentified screenshots are pending references, not installed capabilities.

## Three.js adapter (Rota Expressa)
Inspect renderer backend/version first; use GLTFLoader, MeshStandardMaterial/MeshPhysicalMaterial where appropriate, supported environment maps/PMREM, shadow budgets, Fog/FogExp2 for distance fog (not volumetric), bounded particles/instancing, and compatible post-processing (EffectComposer for the supported WebGL pipeline, renderer-specific alternatives for WebGPU). Check existing helpers before introducing any. Keep runtime features separate from GLB. Use project glTF validator, browser tests and scene/simulation profiling; no engine migration.

Official references (match installed version):
- https://developers.openai.com/plugins/concepts/skills
- https://developers.openai.com/plugins/build/skills
- https://code.claude.com/docs/en/how-claude-code-works
- https://docs.blender.org/manual/en/5.3/addons/scene_gltf2.html
- https://threejs.org/manual/pages/fog.html
- https://threejs.org/docs/

## Extended game integrations
Use `will-capability-router` for optional Godot MCP, UnrealClaude, ACE-Step 1.5, NVIDIA Audio2Face-3D, FFmpeg and other game tools. Three.js projects retain their native runtime. Adapt Game Studios design/playtest workflows to existing skills. Never run an editor bridge for the wrong engine or assume model license/VRAM; generate audio/animation offline when approved and validate in game.

Blender Skills is a reference for selective hard-surface/modeling/UV/lighting/animation/export/QA tasks, not a replacement MCP or full pack. Earshot is a candidate for CPU procedural effects distinct from ACE-Step music; Lemo Opuscar film direction and Anatomy illustrative SVG complement, not replace, the true 3D pipeline. Use `will-motion-design` for web hero/cinematic work.
