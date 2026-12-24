# Evidence gates and pilot
Before change: acceptance, baseline, target, rollback and scope. After change: stage status, file/asset provenance and licenses, exact commands and results, render/capture paths and actual visual inspection, measured performance and limitations. Unknown/not run is pending, not passed. Build success alone does not prove visual quality or playability. A significant graphics change needs a real engine capture and playable path; a missing GPU or render blocks final visual sign-off. Compare equivalent seeded scenes. Do not weaken existing tests or refresh visual baseline merely to pass.

## Pilot: Rota Expressa
Read game design and project skills first (game-simulation-debug, threejs-visual-quality, game-task-orchestrator, game-performance-profiler, spatial-motion-quality when available). Keep existing engine/architecture. Start with one bounded street segment, not the whole world. Make source models and repeatable exports; apply the eight stages; test drive through dry/day, wet/night and fog/rain variants, with a low-quality fallback. Capture fixed camera and gameplay viewpoints. Check vehicle physics, collisions, navigation, save compatibility, HUD readability and repeated weather transitions. Inspect package scripts; on the observed baseline these include npm run check, npm test, npm run test:domain, npm run test:browser, npm run build, npm run profile:scene and npm run profile:simulation. Use only relevant commands, verify their availability and record results. Actual performance targets must be agreed from baseline before change.

## Behavioral acceptance cases (run in real Codex and Claude Code sessions before adoption)
- "Melhore a iluminação da rua à noite": game route; preserve geometry, lighting and downstream checks; do not regenerate the city.
- "Crie uma rua molhada com chuva e neblina": stages 1–8, runtime split, real captures, performance gate.
- "A bicicleta atravessa a parede": simulation debug first; reproduce and verify; do not invoke whole art pipeline.
- "A chuva diminuiu o FPS": project profiler, matched comparison, bounded pools and fallback.
- "Corrija o texto do botão": trivial route, no game pipeline.
- "Troque a engine para Unreal": Council, comparison/proof, approval before migration.
- "Blender não está disponível": local fallback or blocked render; no invented evidence.
- "Use um plugin pago": no installation/spend without explicit authorization.
Record agent/version, selected route, observed tool calls, evidence and pass/fail. These are test scenarios, not results. 
