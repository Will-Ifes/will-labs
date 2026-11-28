---
name: will-art-pipeline
description: Create or improve game assets, 3D models, textures, sprites, characters, vehicles and environments with free/local tools and visual verification.
---
# Art pipeline
1. Inspect the art bible and existing assets. Define silhouette, scale, palette, materials, reference views and target performance budgets. Use user-owned or licensed references.
2. Choose reuse/adapt CC0 asset (Kenney, Quaternius, Poly Haven), local image-to-3D (TripoSR; evaluate TripoSG), hand-authored/procedural Blender or a hybrid. Use local ComfyUI for concept art when configured. Do not use paid APIs or upload assets without authorization. Check model and asset commercial licenses. If local generator is missing, report it; do not pretend a placeholder is a final mesh.
3. Generate or acquire, inspect multiple views, refine topology, UVs, textures, materials, scale, normals and silhouette in Blender. For rigged characters validate deformation. For vehicles separate moving parts, set pivots, align contact points. Use LODs/colliders as needed. Export in engine-compatible format and inspect imports.
4. Render front, side and three-quarter views plus in-game screenshot. Compare with approved references and inspect defects. For complex hero assets, do not accept unrefined primitive assemblies merely because they compile. Procedural geometry is valid when visually appropriate. Iterate on highest-impact defects; flag unresolved quality issues.
5. Record sources, licenses, generator version, asset path, texture sizes, triangle counts and validation evidence. Avoid unbounded generation loops and respect GPU memory. Verify actual performance instead of inventing budgets.
