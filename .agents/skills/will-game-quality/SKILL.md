---
name: will-game-quality
description: Develop game mechanics, levels, characters, physics, animation, game UI, progression or engine features; validate playability and performance.
---
# Game quality
Read the game design, art direction and actual runtime. Preserve character identity, core loop, saves and supported platforms. For new mechanics define controls, feedback, state transitions, failure/recovery and acceptance tests. Prefer a playable vertical slice before a major migration.
- Run the real game and exercise new mechanics through player input where possible, including failure paths, restart, mobile input and save/load when relevant.
- Inspect screenshots or recordings; test clipping, camera, collision, animation, feedback and UI. Do not judge fun solely by automated tests. Measure frame time and memory on available targets; distinguish desktop from actual Android results.
- Use `will-art-pipeline` for assets; keep art assets separate from physics colliders and gameplay logic. Never claim that a build alone proves playability.
