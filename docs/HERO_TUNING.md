# Hero Tuning Guide (V2 — full-bleed canvas, diagonal entrance)

Every tunable constant lives in `src/config.ts` under `avatar`.
Change → save → the dev server hot-reloads the scene instantly.

## Camera & framing

| Constant | Default | Effect |
|---|---|---|
| `avatar.camera.fov` | `30` | Telephoto look. Keep 28–36. |
| `avatar.camera.position` | `[0, 1.1, 6.5]` | Level, full-body framing. Distance is consumed by the size target below. |
| `avatar.camera.lookAtY` | `1.05` | Aim height. Near-level keeps the horizon near mid-frame. |
| `avatar.targetHeight` | `1.85` | Physical world-height (auto-measured from GLB bbox, scaled to this). |

## Arrival size & position

| Constant | Default | Effect |
|---|---|---|
| `avatar.walk.bodyFractionDesktop` | `0.52` | Avatar height as fraction of viewport height at arrival. **The main size knob.** |
| `avatar.walk.bodyFractionMobile` | `0.6` | Same, for the stacked mobile stage. |
| `avatar.walk.gapFraction` | `0.05` | Gap between the text column's right edge and his final x (min 90px). |
| `avatar.walk.finalXClamp` / `finalZClamp` | `[-3,3]` / `[-2,1.2]` | Safety bounds for the raycast-derived final position. |

## The walk

| Constant | Default | Effect |
|---|---|---|
| `avatar.walk.startXDesktop` | `2.6` | Back-right spawn (world x). |
| `avatar.walk.startXMobile` | `0` | Center spawn on mobile. |
| `avatar.walk.startZ` | `-16` | Spawn depth near the horizon. |
| `avatar.walk.startDelay` | `0.25` | Delay after the entrance is released (post shader-compile). |
| `avatar.walk.durationDesktop` | `3.5` | Walk time desktop (decel over last 0.5s). |
| `avatar.walk.durationMobile` | `3` | Walk time mobile. |
| `avatar.walk.strideSpeed` | `1.27` | Clip speed (m/s) at timeScale 1; timeScale = ground speed ÷ this per frame. **Foot-slide knob.** |
| `avatar.walk.timeScaleClamp` | `[0.6, 3.5]` | Playback speed bounds. |
| `avatar.walk.crossfade` | `0.4` | Walk→idle blend on arrival. |
| `avatar.walk.turnDuration` | `0.6` | Yaw damp time to face camera at arrival. |
| `avatar.walk.finalYaw` | `-0.3` | Final facing (≈17° turn toward the text). |

## HUD & floor

| Constant | Default | Effect |
|---|---|---|
| `avatar.hud.startDistance` | `24` | Counter start; decays along the same profile as the walk. |
| `avatar.hud.acquiring / approaching / arrived` | — | HUD status copy per phase. |

Floor scroll distance: `FLOOR_SHIFT_PX` (`180`) in
`use-entrance.ts`; grid cell `60px` in `.stage-floor-perspective`
(`globals.css`). Horizon line + glow: `top-[38%]` in `hero-stage.tsx`.

## Lights

| Constant | Default | Effect |
|---|---|---|
| `avatar.lights.keyIntensity` | `1.1` | Soft key, front-right-high. |
| `avatar.lights.fillIntensity` | `0.5` | Camera-side fill for the face. |
| `avatar.lights.rimIntensity` | `1.6` | Faint red rim behind right shoulder. |
| `avatar.lights.rimColor` | `#e8442e` | Rim color = site accent. |
| `avatar.lights.envIntensity` | `0.35` | Procedural Lightformer studio IBL (zero network). |

## Head follow

| Constant | Default | Effect |
|---|---|---|
| `avatar.headFollow.maxYaw` | `0.35` | Max horizontal head turn (~20°). |
| `avatar.headFollow.maxPitch` | `0.17` | Max vertical tilt (~10°). |
| `avatar.headFollow.damp` | `4` | Smoothing. |

Driven by a window-level mousemove (the canvas is pointer-events-none).
Disabled on touch devices and for reduced-motion users.

## Entrance policy

- Plays on **every fresh page load / reload** (module-scope flag only
  suppresses it on in-app navigations within the same document).
- `?replay=1` forces it; the ↻ Replay button re-runs it.
- Starts only after shaders are compiled (`gl.compile`) — never mid-pop-in.
