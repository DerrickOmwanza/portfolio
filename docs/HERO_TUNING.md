# Hero Tuning Guide — Two-Scene Architecture

Scene 1 is the sticky introduction (avatar + name/title). Scene 2 is the pitch
(tagline, description, CTAs) and slides over it using native scrolling.
Constants live in `src/config.ts` under `sceneOne`, `hero`, and `avatar`.

## Scene composition

| Constant | Default | Effect |
|---|---|---|
| `sceneOne.name` | `Derrick Omwanza` | H1, hidden until arrival then revealed first |
| `sceneOne.titlePre/Accent/Post` | `Dev` / `Sec` / `Ops Engineer` | Role line, revealed 150ms later; only `Sec` is accented |
| `sceneOne.scrollCue` | `Scroll` | Small cue after arrival |
| `hero.tagline` / `hero.description` | — | Scene 2 copy |
| `hero.buttons.primary.href` | `#projects` | Filled accent CTA in Scene 2 |

## Camera & responsive framing

| Constant | Default | Effect |
|---|---|---|
| `avatar.camera.fov` | `30` | Vertical field of view |
| `avatar.camera.position` | `[0, 1.1, 6.5]` | Level full-body camera |
| `avatar.camera.lookAtY` | `1.05` | Landscape aim height |
| `avatar.walk.portraitLookAtY` | `0.55` | Portrait aim height; places feet near the lower third |
| `avatar.targetHeight` | `1.85` | Physical height after GLB bbox normalization |
| `avatar.walk.bodyFractionLandscape` | `0.65` | Avatar height as fraction of Scene 1 on aspect ratios ≥1 |
| `avatar.walk.bodyFractionPortrait` | `0.53` | Avatar height on aspect ratios <1; keeps the head clear of the nav on short phones |
| `avatar.walk.stopXLandscape` | `0.30` | Stop position as a fraction of canvas width (left-center) |
| `avatar.walk.stopXPortrait` | `0.50` | Centered stop position |
| `avatar.walk.feetRatioLandscape` | `0.88` | Intended feet position guide |
| `avatar.walk.feetRatioPortrait` | `0.70` | Intended feet position guide |

Layout uses the **canvas aspect ratio**, never device names.

## The approach

| Constant | Default | Effect |
|---|---|---|
| `avatar.walk.approachDepth` | `8` | Meters walked from the horizon to the stop |
| `avatar.walk.speed` | `1.45` | Cruise approach speed (≈6s total) |
| `avatar.walk.strideSpeed` | `1.27` | Walk clip ground speed at timeScale 1; timeScale = current speed ÷ this |
| `avatar.walk.readyDelay` | `0.45` | Hold after the stability gate opens |
| `avatar.walk.accel` | `0.35` | Ramp-up: idle→walk blend and speed 0→cruise |
| `avatar.walk.decel` | `0.55` | Ramp-down: walk→idle blend and speed cruise→0 |
| `avatar.walk.bodyTurn` | `0.25` | Slight yaw toward the landscape text |

`sampleWalk` in `avatar-scene.tsx` drives both ground travel and the walk clip
timeScale from one speed curve, so feet stay planted through the ramp-up,
cruise and ramp-down. The idle/walk weights follow the same envelope and reach
idle exactly as the avatar stops. The stability gate requires the last 30 frames
to average <24ms with none >100ms (3s maximum wait).

## Scene 1 text fallback

Text stays in the DOM from the start but is visually hidden. It reveals:
- on arrival;
- after 20 seconds if the stage never starts walking (`sceneOne.revealFallbackMs`);
- after 9.5 seconds of walking if the walk itself stalls (`sceneOne.revealWalkFallbackMs`) — a slow model load never reveals the copy mid-walk;
- immediately for WebGL fallback, `prefers-reduced-motion` or no-JS;
- immediately if the 3D scene throws (e.g. the model fails to load): `SceneErrorBoundary` in `hero-stage.tsx` catches the R3F canvas error, unmounts the canvas, and keeps the static hero (copy, floor, scroll cue).

## Scene 2 handoff

The wrapper is `200svh`: a `100svh` sticky scene followed by the `100svh` pitch.
Coverage = `(viewport height − Scene 2 top) ÷ viewport height`, clamped 0–1.
As coverage rises, Scene 1 fades to 15% opacity and scales to 95%. Rendering
pauses above 70% coverage and resumes when scrolling back. No Lenis or scroll
hijacking; anchor scrolling uses native `scroll-behavior`.

## Performance

- The stability gate measures frame health at 1.5 DPR before the walk and picks
  the walk DPR from it: 1.5 when frames are locked to refresh, 1.25 for light
  jitter, otherwise 1. The chosen DPR holds for the idle loop; it drops to 1
  after 3 consecutive 2s windows under 20fps. Choosing the DPR before the walk
  avoids both stutter during the entrance and a resize hitch afterwards.
- Hidden-tab frames and deltas over 500ms are ignored.
- Contact shadow is rendered once; the light pool is a cheap additive plane.
- The model is fetched once (1.25MB desktop / 0.63MB small-screen or Data Saver).
- Environment lighting is procedural; no runtime CDN fetches.

`?debug=1` shows build ID, sizes, DPR, fps, model progress, avatar height,
stop position, entrance state, and coverage. `?replay=1` forces the entrance.
