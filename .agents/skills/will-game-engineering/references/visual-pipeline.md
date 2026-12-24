# Eight-stage visual pipeline
For substantial 3D visual work record every stage as applied, unchanged, not applicable (reason) or blocked. For a local edit start at the affected stage and verify downstream dependencies. Respect art direction; realism is not always the goal.

| Stage | Techniques | Evidence |
|---|---|---|
| 1. Modeling | Real units, blockout, composition, modular meshes, topology, bevels, normals, pivots, separate colliders; procedural Blender Python/Geometry Nodes when appropriate. | Clay render; front/side/3-quarter for hero assets; traversal, scale and silhouette. |
| 2. Base colour | Palette, material IDs, readable values, consistent colour space, avoid baked shadows in albedo. | Flat colour render; recognizable materials and silhouettes. |
| 3. Texture | UVs, texel density, tileable maps, atlases, decals, wear, cracks and dirt, baking; colour textures versus linear data maps. | Close-ups plus gameplay distance; no stretching, obvious seams or inverted normals. |
| 4. Shading | PBR roughness/metalness/normal/AO/emissive; dry/wet material variants, masks for puddles, environment reflections; differentiate glass, metal, plastic and asphalt. | Dry/wet swatches under same light; no implausible shine or duplicated shading. |
| 5. Lighting | Sun/sky, indirect/environment light, practical lamps/windows/headlights, warm/cool hierarchy, shadow bias/range, baked static light where suitable. | Day/night captures; no shadow acne, leaks, flicker or unreadable roads. |
| 6. Fog | Distance/height haze, volumetric scattering if supported; engine approximation where needed. | Fog on/off comparison, visible landmarks and low-tier fallback. |
| 7. Rain | Bounded particle pools near camera, spatial occlusion, splashes, ripple normals, wetness transitions and puddles; separate weather state from visuals. | Dry/rain/shelter and stop/restart tests; no persistent indoor rain or growing pools. |
| 8. Post-processing | Tone mapping, exposure, grading, selective bloom, anti-aliasing, optional subtle grain, resolution scaling. Keep HUD readable; respect reduced motion. | Raw/final comparison; no blown highlights, crushed shadows or excessive blur. |

Use versioned parameters and deterministic seed, fixed comparison camera, same exposure except intentional lighting changes. Save before/after renders and actual in-game captures. Keep editable .blend and scripts separate from GLB/textures. Arbitrary Blender shader graphs, compositor, volumes and weather simulations do not automatically transfer through glTF; bake supported maps and implement runtime effects in the engine. Iterate on the most visible defects, default two refinement passes per slice, then report remaining risks. A primitive blockout is not final by default. For stylized/2D games adapt or mark inapplicable rather than imposing photorealism. Do not assume the creator's video proves its stated workflow.
