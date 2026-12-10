# Avatar Pipeline — From Selfie to `derrick.glb`

How to produce the real avatar that replaces the stand-in model
(`/public/models/standin-derrick.glb`).

## 1. Create the base avatar

1. Generate a stylized-realistic avatar from a selfie using a
   Ready Player Me / Snapchat-bitmoji-grade generator (full body).
2. Requirements: clean-shaven, closely cropped or shaved hair,
   professional glasses, charcoal tailored suit, white shirt, red tie
   (site accent `#E8442E`), polished black shoes.
3. Export as GLB (full body, humanoid rig).

## 2. Rig for Mixamo

1. Upload the GLB (or FBX) to [mixamo.com](https://www.mixamo.com).
2. Confirm auto-rigging produces a `mixamorig` skeleton.
3. Download in **T-pose** (used as bind pose) as FBX *without skin* if
   you only need the skeleton — otherwise with skin.

## 3. Download animation clips

From Mixamo's animation library:

- **Walking In Place** — must be in-place (no root motion), since the
  site translates the root itself (`src/config.ts` → `avatar.walk`).
- **Idle** (breathing stance, e.g. "Idle" / "Happy Idle" — calm, subtle).

Download both as FBX, "Without Skin", 30 fps.

## 4. Convert + merge to GLB

Option A — Blender:

1. Import the rigged GLB.
2. Import each Mixamo FBX, retarget onto the skeleton, and bake two
   actions named exactly `Walk` and `Idle`.
3. Delete the Mixamo armature duplicates; keep one mesh + one skeleton.
4. Export GLB: +Y up, apply modifiers, no cameras/lights.

Option B — CLI (`gltf-transform`):

```bash
npm i -g @gltf-transform/cli
gltf-transform copy base.glb merged.glb   # then merge clips with Blender if needed
```

Clip names are configured in `src/config.ts` → `avatar.clips`
(`{ walk: "Walk", idle: "Idle" }` — case-sensitive lookup).

## 5. Optimize

Target: **under 5 MB**, textures ≤ 1024 px.

```bash
gltf-transform optimize derrick-raw.glb derrick.glb --compress draco --texture-compress webp --texture-size 1024
```

(Draco needs the decoder — `@gltf-transform/cli` handles it; drei's
`useGLTF` fetches the Draco decoder from a CDN by default.)

## 6. Install

1. Copy the final file to `public/models/derrick.glb`.
2. In `src/config.ts`, set:

```ts
modelPath: "/models/derrick.glb",
clips: { walk: "Walk", idle: "Idle" },
```

3. If your avatar's proportions differ from the stand-in, tune
   `avatar.modelScale` and `avatar.camera.visibleHeightAtArrival`
   (see `docs/HERO_TUNING.md`).

## Notes

- The stand-in (`Xbot.glb`, three.js examples) is a neutral gray
  mannequin with in-place `idle`/`walk` clips — perfect for validating
  choreography before your real model exists.
- Keep one skinned mesh; multiple meshes slow the walk-in rendering.
- If the head bone is named unusually (anything containing "head" is
  auto-detected), head-follow works out of the box.
