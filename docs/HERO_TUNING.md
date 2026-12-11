# Hero Tuning Guide

Every tunable constant lives in `src/config.ts` under `avatar`.
Change → save → the dev server hot-reloads the scene instantly.

## Camera & framing

| Constant | Default | Effect |
|---|---|---|
| `avatar.camera.fov` | `30` | Lower = more compressed, "telephoto" look. Keep 28–36. |
| `avatar.camera.position` | `[0, 1.45, 3.55]` | Camera height (y) and distance (z). Raising y looks down on the subject. |
| `avatar.camera.lookAtY` | `0.95` | Vertical aim point. Lower = subject appears higher in frame. |
| `avatar.camera.visibleHeightChoices` | `[1.75, 1.95, 2.2]` | Framing presets at arrival — pick with `?cam=1` (tight), `?cam=2` (default), `?cam=3` (loose) in the URL. |
| `avatar.targetHeight` | `1.85` | Physical world-height the avatar is scaled to (auto-measured from the GLB bounding box). |
| `avatar.fitHeightFraction` | — | Unused; height comes from `targetHeight` vs measured bbox. |

## The walk

| Constant | Default | Effect |
|---|---|---|
| `avatar.walk.startZ` | `-18` | Vanishing-point depth. More negative = smaller start. |
| `avatar.walk.startDelay` | `0.3` | Seconds after page paint before the walk begins. |
| `avatar.walk.duration` | `4.8` | Total walk time. HUD counter and floor scroll share it. |
| `avatar.walk.strideSpeed` | `1.27` | Meters/second of the Walk clip at timeScale 1. TimeScale is driven per-frame from actual ground speed ÷ this — stride stays matched to the floor, no foot sliding. **If feet slide, lower this; if the stride looks frantic, raise it.** |
| `avatar.walk.timeScaleClamp` | `[0.6, 3.5]` | Min/max playback speed during the walk. |
| `avatar.walk.crossfade` | `0.4` | Seconds of walk→idle blend on arrival. |
| `avatar.walk.leftFraction` | `0.08` | Final horizontal position: 0.08 = 8% from the stage's left edge. |
| `avatar.walk.driftStart` | `0.75` | Progress (0–1) at which he starts drifting left while still walking forward. |
| `avatar.walk.bodyTurn` | `0.18` | Radians of body yaw applied during the drift (positive = turns toward the text). |

## HUD & floor

| Constant | Default | Effect |
|---|---|---|
| `avatar.hud.startDistance` | `24` | The counter's starting meters; decays to 0.0 in sync with the walk. |
| `avatar.hud.unit` / labels | `"m"` / `"Approaching"` / `"Arrived"` | HUD copy. |

Floor scroll distance is a constant in
`src/components/hero/stage/use-entrance.ts` → `FLOOR_SHIFT_PX` (`180`,
three 60 px cells). Grid cell size is `60px` in
`.stage-floor-perspective` (`src/app/globals.css`).

## Lights

| Constant | Default | Effect |
|---|---|---|
| `avatar.lights.keyIntensity` | `1.1` | Soft key light, front-right-high. |
| `avatar.lights.fillIntensity` | `0.5` | Gentle fill from the camera side so the face stays readable. |
| `avatar.lights.rimIntensity` | `1.6` | Faint red rim light behind the right shoulder. |
| `avatar.lights.rimColor` | `#e8442e` | Rim light color (matches the site accent). |
| `avatar.lights.envIntensity` | `0.35` | Studio IBL preset intensity (`<Environment preset="studio">`). |

Ambient (0.35) is inline in
`src/components/hero/stage/avatar-scene.tsx`.

## Head follow

| Constant | Default | Effect |
|---|---|---|
| `avatar.headFollow.maxYaw` | `0.35` | Max horizontal head turn (~20°). |
| `avatar.headFollow.maxPitch` | `0.17` | Max vertical head tilt (~10°). |
| `avatar.headFollow.damp` | `4` | Smoothing. Higher = snappier tracking. |

Disabled automatically on touch devices and for reduced-motion users.

## Stage DOM

- Stage height: `h-[460px] lg:h-[560px]` in `stage.tsx` (mobile/desktop).
- Horizon line + glow position: `top-[38%]` in `stage.tsx`.
