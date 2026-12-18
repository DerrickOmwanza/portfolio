"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  useAnimations,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import { avatar } from "@/config";

export type DebugInfo = {
  dpr?: number;
  fps?: number;
  avatarPxH?: number;
  avatarX?: number;
  startX?: number;
  stopX?: number;
  avatarXScreen?: number;
  startXScreen?: number;
  stopXScreen?: number;
};

type FrameHealth = {
  avg: number;
  worst: number;
  dropped: number;
};

type SceneProps = {
  pointerRef: React.RefObject<{ x: number; y: number }>;
  floorRef: React.RefObject<HTMLDivElement | null>;
  debugRef: React.RefObject<DebugInfo>;
  modelUrl: string | null;
  phase: "boot" | "walking" | "arrived";
  reducedMotion: boolean;
  touchDevice: boolean;
  active: boolean;
  onReady: () => void;
  onArrived: () => void;
};

type AvatarProps = Omit<SceneProps, "modelUrl" | "active" | "onReady"> & {
  modelUrl: string;
  onReady: (health: FrameHealth) => void;
};

export const renderCounts = { scene: 0, stage: 0 };

const CHUNK_T0 = performance.now();
const RAYCASTER = new THREE.Raycaster();
const FLOOR_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const HIT = new THREE.Vector3();
const PROJ = new THREE.Vector3();
const NDC = new THREE.Vector2();

export function shouldUseSmallModel(): boolean {
  if (typeof window === "undefined") return false;
  const conn = (navigator as Navigator & {
    connection?: { saveData?: boolean };
  }).connection;
  if (conn?.saveData) return true;
  return window.innerWidth < avatar.smallFileMaxWidth;
}

function smoothstep(t: number): number {
  const x = THREE.MathUtils.clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

// One continuous speed curve drives both the body's ground travel and the
// walk clip's playback rate, so feet stay planted through the ramp-up, cruise
// and ramp-down. The idle/walk blend follows the same envelope.
function sampleWalk(elapsed: number, duration: number, length: number) {
  const { readyDelay, accel, decel, speed } = avatar.walk;
  if (elapsed <= readyDelay || duration <= 0 || length <= 0) {
    return { progress: 0, speed: 0, walkWeight: 0, done: false };
  }
  const t = elapsed - readyDelay;
  if (t >= duration) {
    return { progress: 1, speed: 0, walkWeight: 0, done: true };
  }

  const decelStart = Math.max(accel, duration - decel);
  const accelEnd = Math.min(accel, decelStart);
  let distance: number;
  let currentSpeed: number;
  let walkWeight: number;

  if (t < accelEnd) {
    const x = accelEnd > 0 ? t / accelEnd : 1;
    distance = 0.5 * speed * accelEnd * x * x;
    currentSpeed = speed * x;
    walkWeight = smoothstep(x);
  } else if (t < decelStart) {
    distance = 0.5 * speed * accelEnd + speed * (t - accelEnd);
    currentSpeed = speed;
    walkWeight = 1;
  } else {
    const span = Math.max(duration - decelStart, 0.001);
    const u = THREE.MathUtils.clamp((t - decelStart) / span, 0, 1);
    distance =
      0.5 * speed * accelEnd +
      speed * (decelStart - accelEnd) +
      speed * span * (u - 0.5 * u * u);
    currentSpeed = speed * (1 - u);
    walkWeight = 1 - smoothstep(u);
  }

  return {
    progress: THREE.MathUtils.clamp(distance / length, 0, 1),
    speed: Math.max(currentSpeed, 0),
    walkWeight,
    done: false,
  };
}

function walkDuration(length: number): number {
  const { accel, decel, speed } = avatar.walk;
  return length / speed + (accel + decel) / 2;
}

function measureScene(scene: THREE.Object3D) {
  const box = new THREE.Box3().setFromObject(scene);
  const measuredHeight = Math.max(box.max.y - box.min.y, 0.001);
  return {
    measuredHeight,
    minY: box.min.y,
    scale: avatar.targetHeight / measuredHeight,
  };
}

function useLightPoolTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, "rgba(255,255,255,0.55)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    }
    return new THREE.CanvasTexture(canvas);
  }, []);
}

function Rig() {
  const { camera, size } = useThree();

  useEffect(() => {
    const portrait = size.width / size.height < 1;
    camera.position.set(...avatar.camera.position);
    camera.lookAt(
      0,
      portrait ? avatar.walk.portraitLookAtY : avatar.camera.lookAtY,
      0,
    );
    camera.updateMatrixWorld();
    console.info(
      `[hero-timing] 3D chunk ready at ${((performance.now() - CHUNK_T0) | 0)}ms`,
    );
  }, [camera, size.width, size.height]);

  return null;
}

function Avatar({
  modelUrl,
  pointerRef,
  floorRef,
  debugRef,
  phase,
  reducedMotion,
  touchDevice,
  onReady,
  onArrived,
}: AvatarProps) {
  const group = useRef<THREE.Group>(null);
  const walkRef = useRef<THREE.AnimationAction | null>(null);
  const idleRef = useRef<THREE.AnimationAction | null>(null);
  const headBoneRef = useRef<THREE.Bone | null>(null);
  const onReadyRef = useRef(onReady);
  const path = useRef({
    startX: 0,
    startZ: -7,
    endX: 0,
    endZ: 1,
    length: 8,
    yaw: 0,
  });
  const timeline = useRef({ t: 0, duration: 6, done: false });
  const stability = useRef({
    compiledAt: 0,
    open: false,
    samples: [] as number[],
  });
  const walkPerf = useRef({ started: false, t: 0, frames: 0, worst: 0 });
  const { scene, animations } = useGLTF(modelUrl, false, true);
  const { actions, mixer } = useAnimations(animations, group);
  const { camera, gl, invalidate } = useThree();

  const fit = useMemo(() => measureScene(scene), [scene]);
  const poolTexture = useLightPoolTexture();

  const resolveFinal = useCallback(() => {
    if (timeline.current.t > avatar.walk.readyDelay && !timeline.current.done) {
      return;
    }
    const rect = gl.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const portrait = rect.width / rect.height < 1;
    const fovRad = THREE.MathUtils.degToRad(avatar.camera.fov);
    const fraction = portrait
      ? avatar.walk.bodyFractionPortrait
      : avatar.walk.bodyFractionLandscape;
    const distance = avatar.targetHeight / (fraction * 2 * Math.tan(fovRad / 2));
    const endZ = THREE.MathUtils.clamp(
      avatar.camera.position[2] - distance,
      avatar.walk.finalZClamp[0],
      avatar.walk.finalZClamp[1],
    );
    const startZ = endZ - avatar.walk.approachDepth;
    const stopFraction = portrait
      ? avatar.walk.stopXPortrait
      : avatar.walk.stopXLandscape;

    PROJ.set(0, 0, endZ).project(camera);
    const feetNdcY = PROJ.y;
    NDC.set(stopFraction * 2 - 1, feetNdcY);
    RAYCASTER.setFromCamera(NDC, camera);
    let endX = 0;
    if (RAYCASTER.ray.intersectPlane(FLOOR_PLANE, HIT)) {
      endX = THREE.MathUtils.clamp(
        HIT.x,
        avatar.walk.finalXClamp[0],
        avatar.walk.finalXClamp[1],
      );
    }

    const length = Math.abs(endZ - startZ);
    const duration = walkDuration(length);
    const yaw = portrait ? 0 : avatar.walk.bodyTurn;
    path.current = {
      startX: endX,
      startZ,
      endX,
      endZ,
      length,
      yaw,
    };
    timeline.current.duration = duration;

    PROJ.set(endX, avatar.targetHeight, endZ).project(camera);
    const headY = rect.top + (1 - (PROJ.y + 1) / 2) * rect.height;
    PROJ.set(endX, 0, endZ).project(camera);
    const feetY = rect.top + (1 - (PROJ.y + 1) / 2) * rect.height;
    debugRef.current.avatarPxH = Math.max(feetY - headY, 0);
    debugRef.current.avatarX = endX;
    debugRef.current.startX = endX;
    debugRef.current.stopX = endX;
    debugRef.current.avatarXScreen = stopFraction * 100;
    debugRef.current.startXScreen = stopFraction * 100;
    debugRef.current.stopXScreen = stopFraction * 100;
  }, [camera, gl, debugRef]);

  useEffect(() => {
    const el = gl.domElement.parentElement ?? gl.domElement;
    const ro = new ResizeObserver(() => resolveFinal());
    ro.observe(el);
    return () => ro.disconnect();
  }, [gl, resolveFinal]);

  useEffect(() => {
    const clipNames = animations.map((a) => a.name);
    const morphs: string[] = [];
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.morphTargetDictionary) {
        morphs.push(...Object.keys(mesh.morphTargetDictionary));
      }
    });
    console.info(
      `[avatar] height ${fit.measuredHeight.toFixed(2)}m | scale ${fit.scale.toFixed(3)} | clips: [${clipNames.join(", ")}] | morphs: ${morphs.length ? morphs.join(", ") : "none"} | GLB parsed at ${((performance.now() - CHUNK_T0) | 0)}ms`,
    );
  }, [scene, animations, fit]);

  useEffect(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        const m = mat as THREE.MeshStandardMaterial;
        if (!m || !m.isMeshStandardMaterial) continue;
        const isHair = /hair/i.test(m.name);
        const isLens = /glasses_1|lens/i.test(m.name);
        if (m.transparent && isHair) {
          m.depthWrite = true;
          m.alphaTest = 0.08;
          mesh.renderOrder = 2;
        } else if (m.transparent && isLens) {
          m.depthWrite = false;
          mesh.renderOrder = 3;
        }
        for (const value of Object.values(m)) {
          const tex = value as THREE.Texture;
          if (tex && tex.isTexture) {
            tex.anisotropy = maxAniso;
            gl.initTexture(tex);
          }
        }
        if (/body|skin/i.test(m.name)) m.roughness = 0.65;
      }
    });
  }, [scene, gl]);

  useEffect(() => {
    const walk = actions[avatar.clips.walk];
    const idle = actions[avatar.clips.idle];
    walkRef.current = walk ?? null;
    idleRef.current = idle ?? null;
    if (walkRef.current) {
      walkRef.current.play();
      walkRef.current.setEffectiveWeight(0);
      walkRef.current.setEffectiveTimeScale(0);
    }
    if (idleRef.current) {
      idleRef.current.play();
      idleRef.current.setEffectiveWeight(1);
    }
    if (!walk) console.warn(`[avatar] missing walk clip "${avatar.clips.walk}"`);
    if (!idle) console.warn(`[avatar] missing idle clip "${avatar.clips.idle}"`);
    mixer.update(0);

    const parentScene = (group.current?.parent as THREE.Object3D) ?? scene;
    gl.compile(parentScene, camera);
    invalidate();
    stability.current.compiledAt = performance.now();
    console.info(
      `[hero-timing] shaders compiled + textures uploaded at ${((performance.now() - CHUNK_T0) | 0)}ms — measuring stability`,
    );
  }, [actions, mixer, gl, camera, invalidate, scene]);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  const headBone = useMemo(() => {
    let found: THREE.Object3D | null = null;
    scene.traverse((obj) => {
      if (!found && obj.name.toLowerCase().includes("head")) found = obj;
    });
    return found as THREE.Bone | null;
  }, [scene]);

  useEffect(() => {
    headBoneRef.current = headBone;
  }, [headBone]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;

    if (!stability.current.open && stability.current.compiledAt > 0) {
      const st = stability.current;
      st.samples.push(delta);
      if (st.samples.length > 30) st.samples.shift();
      const waited = performance.now() - st.compiledAt;
      const avg = st.samples.reduce((a, b) => a + b, 0) / st.samples.length;
      const worst = Math.max(...st.samples);
      const stable = st.samples.length >= 30 && avg < 0.024 && worst < 0.1;
      if (stable || waited > 3000) {
        st.open = true;
        const dropped = st.samples.filter((d) => d > 0.021).length;
        console.info(
          `[hero-gate] open after ${waited.toFixed(0)}ms (avg ${(avg * 1000).toFixed(1)}ms, worst ${(worst * 1000).toFixed(1)}ms, dropped ${dropped}/${st.samples.length}${stable ? "" : " — 3s timeout"})`,
        );
        onReadyRef.current({ avg, worst, dropped });
      }
    }

    const p = path.current;
    const t = timeline.current;
    const walk = walkRef.current;
    const idle = idleRef.current;

    if (phase === "arrived" || t.done) {
      g.position.set(p.endX, 0, p.endZ);
      g.rotation.y = p.yaw;
      if (walk && idle) {
        walk.setEffectiveWeight(0);
        walk.setEffectiveTimeScale(0);
        idle.setEffectiveWeight(1);
      }
    } else if (phase === "walking") {
      t.t += Math.min(delta, 0.1);
      const sample = sampleWalk(t.t, t.duration, p.length);

      g.position.set(
        p.startX + (p.endX - p.startX) * sample.progress,
        0,
        p.startZ + (p.endZ - p.startZ) * sample.progress,
      );
      g.rotation.y = p.yaw;

      if (floorRef.current) {
        floorRef.current.style.setProperty(
          "--floor-y",
          `${(sample.progress * 60).toFixed(1)}px`,
        );
      }

      if (walk && idle) {
        walk.setEffectiveTimeScale(
          sample.speed / Math.max(avatar.walk.strideSpeed, 0.001),
        );
        walk.setEffectiveWeight(sample.walkWeight);
        idle.setEffectiveWeight(1 - sample.walkWeight);
      }

      if (t.t > avatar.walk.readyDelay && !walkPerf.current.started) {
        walkPerf.current.started = true;
      }
      if (walkPerf.current.started) {
        walkPerf.current.t += delta;
        walkPerf.current.frames += 1;
        if (delta > walkPerf.current.worst) walkPerf.current.worst = delta;
      }

      if (sample.done) {
        t.done = true;
        const wp = walkPerf.current;
        if (wp.started) {
          console.info(
            `[hero-gate] walk summary: ${wp.t.toFixed(1)}s at ${(wp.frames / Math.max(wp.t, 0.001)).toFixed(0)} fps (worst ${(wp.worst * 1000).toFixed(1)}ms)`,
          );
        }
        if (walk && idle) {
          walk.setEffectiveWeight(0);
          walk.setEffectiveTimeScale(0);
          idle.setEffectiveWeight(1);
        }
        onArrived();
      }
    } else {
      g.position.set(p.startX, 0, p.startZ);
      g.rotation.y = p.yaw;
      if (walk && idle) {
        walk.setEffectiveWeight(0);
        walk.setEffectiveTimeScale(0);
        idle.setEffectiveWeight(1);
      }
    }

    const headBone = headBoneRef.current;
    if (headBone && phase === "arrived" && !reducedMotion && !touchDevice) {
      const pointer = pointerRef.current ?? { x: 0, y: 0 };
      headBone.rotation.y = THREE.MathUtils.damp(
        headBone.rotation.y,
        THREE.MathUtils.clamp(
          pointer.x * avatar.headFollow.maxYaw,
          -avatar.headFollow.maxYaw,
          avatar.headFollow.maxYaw,
        ),
        avatar.headFollow.damp,
        delta,
      );
      headBone.rotation.x = THREE.MathUtils.damp(
        headBone.rotation.x,
        THREE.MathUtils.clamp(
          pointer.y * avatar.headFollow.maxPitch,
          -avatar.headFollow.maxPitch,
          avatar.headFollow.maxPitch,
        ),
        avatar.headFollow.damp,
        delta,
      );
    }
  });

  return (
    <group ref={group} dispose={null}>
      <group scale={fit.scale}>
        <primitive object={scene} />
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 0]}>
          <planeGeometry args={[2.2, 2.2]} />
          <meshBasicMaterial
            map={poolTexture}
            transparent
            opacity={0.16}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <ContactShadows
          position={[0, 0.001, 0]}
          opacity={0.5}
          scale={1.4}
          blur={2.2}
          far={1.2}
          resolution={256}
          frames={1}
        />
      </group>
    </group>
  );
}

function PerfGovernor({
  debugRef,
  dprRef,
  setDpr,
}: {
  debugRef: React.RefObject<DebugInfo>;
  dprRef: React.RefObject<number>;
  setDpr: (v: number) => void;
}) {
  const s = useRef({
    frames: 0,
    total: 0,
    worst: 0,
    logged: 0,
    startedAt: 0,
    lowWindows: 0,
    recentLows: [] as number[],
  });

  useFrame((_, delta) => {
    const st = s.current;
    if (document.hidden || delta > 0.5) return;
    const now = performance.now();
    if (st.startedAt === 0) st.startedAt = now;
    const warmed = now - st.startedAt > 1500;
    st.frames += 1;
    st.total += delta;
    if (delta > st.worst) st.worst = delta;
    if (st.total - st.logged < 2) return;

    const fps = st.frames / (st.total - st.logged);
    debugRef.current.fps = fps;
    console.info(
      `[hero-perf] fps ${fps.toFixed(0)} | avg frame ${(1000 / fps).toFixed(1)}ms | worst ${(st.worst * 1000).toFixed(1)}ms${warmed ? "" : " (warmup)"}`,
    );

    if (warmed && fps < avatar.perf.lowFps) {
      st.lowWindows += 1;
      st.recentLows.push(fps);
      if (st.lowWindows >= 3 && dprRef.current > avatar.perf.dprMin) {
        dprRef.current = avatar.perf.dprMin;
        setDpr(avatar.perf.dprMin);
        debugRef.current.dpr = avatar.perf.dprMin;
        console.info(
          `[hero-dpr] ${now.toFixed(0)}ms → ${avatar.perf.dprMin} (windows: ${st.recentLows.slice(-3).map((f) => f.toFixed(0)).join(", ")})`,
        );
        st.lowWindows = 0;
        st.recentLows = [];
      }
    } else if (fps >= avatar.perf.lowFps) {
      st.lowWindows = 0;
      st.recentLows = [];
    }

    st.frames = 0;
    st.logged = st.total;
    st.worst = 0;
  });

  return null;
}

function pickWalkDpr(health: FrameHealth): number {
  const { perf } = avatar;
  if (health.avg <= 0.0169 && health.dropped === 0) return perf.dprMax;
  if (health.avg <= 0.0176 && health.dropped <= 2) return perf.dprMid;
  return perf.dprMin;
}

export function AvatarScene({
  pointerRef,
  floorRef,
  debugRef,
  modelUrl,
  phase,
  reducedMotion,
  touchDevice,
  active,
  onReady,
  onArrived,
}: SceneProps) {
  const [dpr, setDpr] = useState(avatar.perf.dprMax);
  const dprRef = useRef(avatar.perf.dprMax);

  useEffect(() => {
    renderCounts.scene += 1;
  });

  const handleReady = useCallback(
    (health: FrameHealth) => {
      const next = pickWalkDpr(health);
      if (next !== dprRef.current) {
        dprRef.current = next;
        setDpr(next);
        debugRef.current.dpr = next;
        console.info(
          `[hero-dpr] gate health avg ${(health.avg * 1000).toFixed(1)}ms / dropped ${health.dropped} → walk dpr ${next}`,
        );
      }
      onReady();
    },
    [debugRef, onReady],
  );

  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = avatar.lights.exposure;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        debugRef.current.dpr = gl.getPixelRatio();
      }}
      camera={{
        fov: avatar.camera.fov,
        near: 0.1,
        far: 60,
        position: avatar.camera.position,
      }}
      style={{ background: "transparent" }}
    >
      <PerfGovernor debugRef={debugRef} dprRef={dprRef} setDpr={setDpr} />
      <Rig />
      <ambientLight intensity={0.4} />
      <directionalLight position={[2.5, 4, 2.5]} intensity={avatar.lights.keyIntensity} />
      <directionalLight
        position={[-2, 1.9, 3]}
        intensity={avatar.lights.fillIntensity}
        color="#e8ecf2"
      />
      <directionalLight
        position={[-2.5, 2.2, -2]}
        intensity={avatar.lights.coolEdgeIntensity}
        color={avatar.lights.coolEdgeColor}
      />
      <directionalLight
        position={[-2, 2.6, -2.5]}
        intensity={avatar.lights.rimIntensity}
        color={avatar.lights.rimColor}
      />
      <Environment resolution={256} frames={1} environmentIntensity={avatar.lights.envIntensity}>
        <color attach="background" args={["#0b0b0c"]} />
        <Lightformer intensity={1.8} position={[0, 5, -4]} scale={[10, 4, 1]} />
        <Lightformer
          intensity={0.9}
          position={[-5, 2, 2]}
          rotation-y={Math.PI / 2}
          scale={[6, 2, 1]}
          color="#e8ecf2"
        />
        <Lightformer
          intensity={1.2}
          position={[5, 1.5, 2]}
          rotation-y={-Math.PI / 2}
          scale={[5, 2, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1}
          position={[-3, 3, -5]}
          scale={2.5}
          color={avatar.lights.rimColor}
        />
      </Environment>
      <Suspense fallback={null}>
        {modelUrl && (
          <Avatar
            modelUrl={modelUrl}
            pointerRef={pointerRef}
            floorRef={floorRef}
            debugRef={debugRef}
            phase={phase}
            reducedMotion={reducedMotion}
            touchDevice={touchDevice}
            onReady={handleReady}
            onArrived={onArrived}
          />
        )}
      </Suspense>
    </Canvas>
  );
}
