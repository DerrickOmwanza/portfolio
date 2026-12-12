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

export type ScreenAnchor = { x: number; y: number } | null;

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

type SceneProps = {
  anchorRef: React.RefObject<ScreenAnchor>;
  pointerRef: React.RefObject<{ x: number; y: number }>;
  floorRef: React.RefObject<HTMLDivElement | null>;
  debugRef: React.RefObject<DebugInfo>;
  modelUrl: string | null;
  phase: "boot" | "walking" | "arrived";
  isMobile: boolean;
  reducedMotion: boolean;
  touchDevice: boolean;
  active: boolean;
  onReady: () => void;
  onArrived: () => void;
};

export const renderCounts = { scene: 0, stage: 0 };

const CHUNK_T0 = performance.now();

export function shouldUseSmallModel(): boolean {
  if (typeof window === "undefined") return false;
  const conn = (navigator as Navigator & {
    connection?: { saveData?: boolean };
  }).connection;
  if (conn?.saveData) return true;
  return window.innerWidth < avatar.smallFileMaxWidth;
}

const RAYCASTER = new THREE.Raycaster();
const FLOOR_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const HIT = new THREE.Vector3();
const PROJ = new THREE.Vector3();
const NDC = new THREE.Vector2();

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
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(...avatar.camera.position);
    camera.lookAt(0, avatar.camera.lookAtY, 0);
    console.info(
      `[hero-timing] 3D chunk ready at ${((performance.now() - CHUNK_T0) | 0)}ms`,
    );
  }, [camera]);

  return null;
}

function Avatar({
  modelUrl,
  anchorRef,
  pointerRef,
  floorRef,
  debugRef,
  phase,
  isMobile,
  reducedMotion,
  touchDevice,
  onReady,
  onArrived,
}: Omit<SceneProps, "modelUrl" | "active"> & {
  modelUrl: string;
}) {
  const group = useRef<THREE.Group>(null);
  const walkRef = useRef<THREE.AnimationAction | null>(null);
  const idleRef = useRef<THREE.AnimationAction | null>(null);
  const headBoneRef = useRef<THREE.Bone | null>(null);
  const onReadyRef = useRef(onReady);
  const path = useRef({
    startX: 2.6,
    startZ: 0.6,
    endX: 0.7,
    endZ: 0.1,
    length: 2,
    yaw: -1.2,
  });
  const timeline = useRef({ t: 0, duration: 3.6, done: false, hudAt: 0 });
  const blend = useRef({
    mode: "idle" as "idle" | "toWalk" | "walking" | "toIdle",
    t: 0,
    walkWeight: 0,
  });
  const processedAnchor = useRef<ScreenAnchor>(null);
  const resolvedRef = useRef(false);
  const walkFrozenRef = useRef(false);
  const pendingResolveRef = useRef(false);
  const stability = useRef({
    compiledAt: 0,
    openedAt: 0,
    open: false,
    samples: [] as number[],
  });
  const walkPerf = useRef({ started: false, t: 0, frames: 0, total: 0, worst: 0 });
  const { scene, animations } = useGLTF(modelUrl, false, true);
  const { actions, mixer } = useAnimations(animations, group);
  const { camera, gl, invalidate } = useThree();

  const fit = useMemo(() => measureScene(scene), [scene]);

  const poolTexture = useLightPoolTexture();

  const resolveFinal = useCallback(
    (override?: ScreenAnchor) => {
    if (walkFrozenRef.current) {
      pendingResolveRef.current = true;
      return;
    }
    const anchor = override ?? anchorRef.current;
    if (!anchor) return;
    const rect = gl.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const fovRad = THREE.MathUtils.degToRad(avatar.camera.fov);
    const fraction = isMobile
      ? avatar.walk.bodyFractionMobile
      : avatar.walk.bodyFractionDesktop;
    const distance = avatar.targetHeight / (fraction * 2 * Math.tan(fovRad / 2));
    const endZ = THREE.MathUtils.clamp(
      avatar.camera.position[2] - distance,
      avatar.walk.finalZClamp[0],
      avatar.walk.finalZClamp[1],
    );
    const startZ = endZ - avatar.walk.depthChange;

    const feetYFor = (z: number) => {
      PROJ.set(0, 0, z).project(camera);
      return rect.top + (1 - (PROJ.y + 1) / 2) * rect.height;
    };

    const raycastX = (screenX: number, screenY: number) => {
      NDC.set(
        ((screenX - rect.left) / rect.width) * 2 - 1,
        -((screenY - rect.top) / rect.height) * 2 + 1,
      );
      RAYCASTER.setFromCamera(NDC, camera);
      if (RAYCASTER.ray.intersectPlane(FLOOR_PLANE, HIT)) {
        return THREE.MathUtils.clamp(
          HIT.x,
          avatar.walk.finalXClamp[0],
          avatar.walk.finalXClamp[1],
        );
      }
      return 0;
    };

    const feetY = feetYFor(endZ);
    const endX = raycastX(anchor.x, feetY);
    const startX = raycastX(
      rect.left + rect.width * avatar.walk.startScreenXFraction,
      feetYFor(startZ),
    );
    const length = Math.hypot(endX - startX, endZ - startZ);
    const duration = length / avatar.walk.speed;
    const yaw =
      Math.atan2(endX - startX, endZ - startZ) +
      avatar.walk.facingTowardCamera;

    PROJ.set(endX, avatar.targetHeight, endZ).project(camera);
    const headY = rect.top + (1 - (PROJ.y + 1) / 2) * rect.height;
    PROJ.set(endX, 0, endZ).project(camera);
    const avatarXScreen = ((PROJ.x + 1) / 2) * 100;
    PROJ.set(startX, 0, startZ).project(camera);
    const startXScreen = ((PROJ.x + 1) / 2) * 100;
    const stopXScreen = avatarXScreen;

    path.current = { startX, startZ, endX, endZ, length, yaw };
    timeline.current.duration = duration;
    timeline.current.done = false;

    const walk = walkRef.current;
    if (walk) {
      walk.timeScale = avatar.walk.speed / avatar.walk.strideSpeed;
    }

    debugRef.current.avatarPxH = Math.max(feetY - headY, 0);
    debugRef.current.avatarX = endX;
    debugRef.current.startX = startX;
    debugRef.current.stopX = endX;
    debugRef.current.avatarXScreen = avatarXScreen;
    debugRef.current.startXScreen = startXScreen;
    debugRef.current.stopXScreen = stopXScreen;

    resolvedRef.current = true;
    processedAnchor.current = anchor ?? null;
  }, [anchorRef, isMobile, camera, gl, debugRef]);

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
      `[avatar] height ${fit.measuredHeight.toFixed(2)}m (feet y=${fit.minY.toFixed(3)}) scale ${fit.scale.toFixed(3)} | clips: [${clipNames.join(", ")}] | morphs: ${morphs.length ? morphs.join(", ") : "none — blink disabled"} | GLB parsed at ${((performance.now() - CHUNK_T0) | 0)}ms`,
    );
  }, [scene, animations, fit]);

  useEffect(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    const report: string[] = [];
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
          }
        }
        if (/body|skin/i.test(m.name)) {
          m.roughness = 0.65;
        }
        report.push(
          `${mesh.name} :: ${m.name} :: transparent=${m.transparent} depthWrite=${m.depthWrite} roughness=${m.roughness.toFixed(2)}`,
        );
      }
    });
    console.info(`[avatar] materials:\n${report.join("\n")}`);
  }, [scene, gl]);

  useEffect(() => {
    const walk = actions[avatar.clips.walk];
    const idle = actions[avatar.clips.idle];
    walkRef.current = walk ?? null;
    idleRef.current = idle ?? null;
    if (walkRef.current) {
      walkRef.current.play();
      walkRef.current.setEffectiveWeight(0);
    }
    if (idleRef.current) {
      idleRef.current.play();
      idleRef.current.setEffectiveWeight(1);
    }
    if (!walk) console.warn(`[avatar] missing walk clip "${avatar.clips.walk}"`);
    if (!idle) console.warn(`[avatar] missing idle clip "${avatar.clips.idle}"`);
    mixer.update(0);

    let uploaded = 0;
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        const m = mat as THREE.MeshStandardMaterial;
        if (!m) continue;
        for (const value of Object.values(m)) {
          const tex = value as THREE.Texture;
          if (tex && tex.isTexture) {
            gl.initTexture(tex);
            uploaded += 1;
          }
        }
      }
    });

    const parentScene = (group.current?.parent as THREE.Object3D) ?? scene;
    gl.compile(parentScene, camera);
    invalidate();
    stability.current.compiledAt = performance.now();
    console.info(
      `[hero-timing] shaders compiled + ${uploaded} textures uploaded at ${((performance.now() - CHUNK_T0) | 0)}ms — measuring stability`,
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

    if (!stability.current.open) {
      const st = stability.current;
      if (st.compiledAt > 0) {
        st.samples.push(delta);
        if (st.samples.length > 30) st.samples.shift();
        const waited = performance.now() - st.compiledAt;
        const avg = st.samples.reduce((a, b) => a + b, 0) / st.samples.length;
        const worst = Math.max(...st.samples);
        const stable =
          st.samples.length >= 30 && avg < 0.024 && worst < 0.1;
        if (stable || waited > 3000) {
          st.open = true;
          st.openedAt = performance.now();
          console.info(
            `[hero-gate] open after ${waited.toFixed(0)}ms (last ${st.samples.length} frames: avg ${(avg * 1000).toFixed(1)}ms, worst ${(worst * 1000).toFixed(1)}ms${stable ? "" : " — 3s timeout, starting anyway"})`,
          );
          onReadyRef.current();
        }
      }
    }

    if (anchorRef.current !== processedAnchor.current) {
      resolveFinal();
    }

    if (
      phase === "walking" &&
      !resolvedRef.current &&
      stability.current.openedAt > 0 &&
      performance.now() - stability.current.openedAt > 1200
    ) {
      const rect = gl.domElement.getBoundingClientRect();
      if (rect.width > 0) {
        console.info(
          `[hero] anchor unresolved 1.2s after gate — walking with stage-fraction fallback`,
        );
        resolveFinal({
          x: rect.left + rect.width * (isMobile ? 0.5 : 0.64),
          y: 0,
        });
      }
    }

    const p = path.current;
    const t = timeline.current;

    if (phase === "arrived" || t.done) {
      if (pendingResolveRef.current) {
        walkFrozenRef.current = false;
        pendingResolveRef.current = false;
        resolveFinal();
      }
      g.position.set(p.endX, 0, p.endZ);
      g.rotation.y = p.yaw;
    } else if (!resolvedRef.current) {
      g.position.set(p.startX, 0, p.startZ);
      g.rotation.y = p.yaw;
    } else {
      t.t += Math.min(delta, 0.1);
      const active = Math.max(0, t.t - avatar.walk.readyDelay);
      const progress = Math.min(active / t.duration, 1);

      if (active > 0) {
        walkFrozenRef.current = true;
        if (!walkPerf.current.started) {
          walkPerf.current.started = true;
        }
      }
      if (walkPerf.current.started && walkPerf.current.t <= 3) {
        const wp = walkPerf.current;
        wp.t += delta;
        wp.frames += 1;
        wp.total += delta;
        if (delta > wp.worst) wp.worst = delta;
        if (wp.t > 3) {
          console.info(
            `[hero-gate] first 3s of walk: fps ${(wp.frames / 3).toFixed(0)} (avg ${(1000 / (wp.frames / 3)).toFixed(1)}ms, worst ${(wp.worst * 1000).toFixed(1)}ms)`,
          );
        }
      }

      g.position.set(
        p.startX + (p.endX - p.startX) * progress,
        0,
        p.startZ + (p.endZ - p.startZ) * progress,
      );
      g.rotation.y = p.yaw;

      if (floorRef.current) {
        floorRef.current.style.setProperty(
          "--floor-y",
          `${(progress * 60).toFixed(1)}px`,
        );
      }

      if (progress >= 1) {
        t.done = true;
        walkFrozenRef.current = false;
        const wp = walkPerf.current;
        if (wp.started) {
          const avgFps = wp.t > 0 ? wp.frames / wp.t : 0;
          console.info(
            `[hero-gate] walk summary: ${wp.t.toFixed(1)}s at ${avgFps.toFixed(0)} fps (avg frame ${(1000 / Math.max(avgFps, 1)).toFixed(1)}ms, worst ${(wp.worst * 1000).toFixed(1)}ms)`,
          );
        }
        if (blend.current.mode !== "idle") {
          blend.current.mode = "toIdle";
          blend.current.t = 0;
        }
        onArrived();
      }
    }

    const b = blend.current;
    if (phase === "walking" && !t.done && b.mode === "idle" && t.t > avatar.walk.readyDelay) {
      b.mode = "toWalk";
      b.t = 0;
    }
    if (b.mode === "toWalk") {
      b.t += Math.min(delta, 0.1);
      b.walkWeight = Math.min(b.t / avatar.walk.initialBlend, 1);
      if (b.walkWeight >= 1) b.mode = "walking";
    } else if (b.mode === "toIdle") {
      b.t += Math.min(delta, 0.1);
      b.walkWeight = Math.max(1 - b.t / avatar.walk.finalBlend, 0);
      if (b.walkWeight <= 0) b.mode = "idle";
    }
    const walk = walkRef.current;
    const idle = idleRef.current;
    if (walk && idle) {
      walk.setEffectiveWeight(b.walkWeight);
      idle.setEffectiveWeight(1 - b.walkWeight);
    }

    const headBone = headBoneRef.current;
    if (headBone && !reducedMotion && !touchDevice) {
      const pointer = pointerRef.current ?? { x: 0, y: 0 };
      const targetYaw = THREE.MathUtils.clamp(
        pointer.x * avatar.headFollow.maxYaw,
        -avatar.headFollow.maxYaw,
        avatar.headFollow.maxYaw,
      );
      const targetPitch = THREE.MathUtils.clamp(
        pointer.y * avatar.headFollow.maxPitch,
        -avatar.headFollow.maxPitch,
        avatar.headFollow.maxPitch,
      );
      headBone.rotation.y = THREE.MathUtils.damp(
        headBone.rotation.y,
        targetYaw,
        avatar.headFollow.damp,
        delta,
      );
      headBone.rotation.x = THREE.MathUtils.damp(
        headBone.rotation.x,
        targetPitch,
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
  phase,
  debugRef,
  dprRef,
  setDpr,
}: {
  phase: SceneProps["phase"];
  debugRef: React.RefObject<DebugInfo>;
  dprRef: React.RefObject<number>;
  setDpr: (v: number) => void;
}) {
  const s = useRef({
    frames: 0,
    total: 0,
    worst: 0,
    logged: 0,
    sawWalking: false,
    walkAt: 0,
    lowWindows: 0,
    recentLows: [] as number[],
    highSince: 0,
  });

  useFrame((_, delta) => {
    const st = s.current;

    if (document.hidden) return;
    if (delta > 0.5) return;

    if (phase === "walking" && !st.sawWalking) {
      st.sawWalking = true;
      st.walkAt = performance.now();
    }
    const warmed = st.sawWalking && performance.now() - st.walkAt > 1500;

    st.frames += 1;
    st.total += delta;
    if (delta > st.worst) st.worst = delta;
    if (st.total - st.logged < 2) return;

    const win = st.total - st.logged;
    const fps = st.frames / win;
    console.info(
      `[hero-perf] fps ${fps.toFixed(0)} | avg frame ${(1000 / fps).toFixed(1)}ms | worst ${(st.worst * 1000).toFixed(1)}ms${warmed ? "" : " (warmup — decisions deferred)"}`,
    );
    debugRef.current.fps = fps;

    const now = performance.now();
    if (warmed && fps < avatar.perf.lowFps) {
      st.lowWindows += 1;
      st.recentLows.push(fps);
      if (
        st.lowWindows >= 3 &&
        phase === "arrived" &&
        dprRef.current > avatar.perf.dprMin
      ) {
        dprRef.current = avatar.perf.dprMin;
        setDpr(avatar.perf.dprMin);
        debugRef.current.dpr = avatar.perf.dprMin;
        console.info(
          `[hero-dpr] ${now.toFixed(0)}ms → ${avatar.perf.dprMin} (3 consecutive windows <${avatar.perf.lowFps} fps: ${st.recentLows.slice(-3).map((f) => f.toFixed(0)).join(", ")})`,
        );
        st.lowWindows = 0;
        st.recentLows = [];
      }
    } else if (fps >= avatar.perf.lowFps) {
      if (st.lowWindows > 0) {
        console.info(
          `[hero-dpr] low streak reset after ${st.lowWindows} window(s) — window at ${fps.toFixed(0)} fps`,
        );
      }
      st.lowWindows = 0;
      st.recentLows = [];
    }

    if (warmed && fps > avatar.perf.recoverFps) {
      if (st.highSince === 0) st.highSince = now;
      if (
        dprRef.current < avatar.perf.dprMax &&
        now - st.highSince >= avatar.perf.recoverMs
      ) {
        dprRef.current = avatar.perf.dprMax;
        setDpr(avatar.perf.dprMax);
        debugRef.current.dpr = avatar.perf.dprMax;
        console.info(
          `[hero-dpr] ${now.toFixed(0)}ms → ${avatar.perf.dprMax} (fps recovered: window ${fps.toFixed(0)} fps)`,
        );
      }
    } else if (fps <= avatar.perf.recoverFps) {
      st.highSince = 0;
    }

    st.frames = 0;
    st.logged = st.total;
    st.worst = 0;
  });

  return null;
}

export function AvatarScene({
  anchorRef,
  pointerRef,
  floorRef,
  debugRef,
  modelUrl,
  phase,
  isMobile,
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

  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true }}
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
      <PerfGovernor
        phase={phase}
        debugRef={debugRef}
        dprRef={dprRef}
        setDpr={setDpr}
      />
      <Rig />
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[2.5, 4, 2.5]}
        intensity={avatar.lights.keyIntensity}
      />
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
      <Environment
        resolution={256}
        frames={1}
        environmentIntensity={avatar.lights.envIntensity}
      >
        <color attach="background" args={["#0b0b0c"]} />
        <Lightformer
          intensity={1.8}
          position={[0, 5, -4]}
          scale={[10, 4, 1]}
        />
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
            anchorRef={anchorRef}
            pointerRef={pointerRef}
            floorRef={floorRef}
                        debugRef={debugRef}
            phase={phase}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            touchDevice={touchDevice}
            onReady={onReady}
            onArrived={onArrived}
          />
        )}
      </Suspense>
    </Canvas>
  );
}
