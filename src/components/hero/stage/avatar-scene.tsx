"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  PerformanceMonitor,
  useAnimations,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import { avatar } from "@/config";

export type ScreenAnchor = { x: number; y: number } | null;

type SceneProps = {
  anchorRef: React.RefObject<ScreenAnchor>;
  pointerRef: React.RefObject<{ x: number; y: number }>;
  floorRef: React.RefObject<HTMLDivElement | null>;
  hudDistRef: React.RefObject<HTMLSpanElement | null>;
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
  anchorRef,
  pointerRef,
  floorRef,
  hudDistRef,
  phase,
  isMobile,
  reducedMotion,
  touchDevice,
  onReady,
  onArrived,
}: Pick<
  SceneProps,
  | "anchorRef"
  | "pointerRef"
  | "floorRef"
  | "hudDistRef"
  | "phase"
  | "isMobile"
  | "reducedMotion"
  | "touchDevice"
  | "onReady"
  | "onArrived"
>) {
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
  const frameStats = useRef({ frames: 0, total: 0, worst: 0, logged: 0 });
  const processedAnchor = useRef<ScreenAnchor>(null);
  const { scene, animations } = useGLTF(avatar.modelPath, false, true);
  const { actions, mixer } = useAnimations(animations, group);
  const { camera, gl, invalidate } = useThree();

  const fit = useMemo(() => measureScene(scene), [scene]);

  const poolTexture = useLightPoolTexture();

  const resolveFinal = () => {
    const anchor = anchorRef.current;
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

    const endX = raycastX(anchor.x, feetYFor(endZ));
    const startX = raycastX(
      rect.left + rect.width * avatar.walk.startScreenXFraction,
      feetYFor(startZ),
    );
    const length = Math.hypot(endX - startX, endZ - startZ);
    const duration = length / avatar.walk.speed;
    const yaw =
      Math.atan2(endX - startX, endZ - startZ) +
      avatar.walk.facingTowardCamera;

    path.current = { startX, startZ, endX, endZ, length, yaw };
    timeline.current.duration = duration;
    timeline.current.done = false;

    const walk = walkRef.current;
    if (walk) {
      walk.timeScale = avatar.walk.speed / avatar.walk.strideSpeed;
    }

    if (hudDistRef.current) {
      hudDistRef.current.textContent = `${length.toFixed(1)} ${avatar.hud.unit}`;
    }
    processedAnchor.current = anchor;
  };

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

    const parentScene = (group.current?.parent as THREE.Object3D) ?? scene;
    gl.compile(parentScene, camera);
    invalidate();
    console.info(
      `[hero-timing] shaders compiled at ${((performance.now() - CHUNK_T0) | 0)}ms — entrance gate open`,
    );
    onReadyRef.current();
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
    const s = frameStats.current;
    s.frames += 1;
    s.total += delta;
    if (delta > s.worst) s.worst = delta;
    if (s.total - s.logged >= 2) {
      const windowLen = s.total - s.logged;
      const fps = s.frames / windowLen;
      console.info(
        `[hero-perf] fps ${fps.toFixed(0)} | avg frame ${(1000 / fps).toFixed(1)}ms | worst ${(s.worst * 1000).toFixed(1)}ms`,
      );
      s.frames = 0;
      s.logged = s.total;
      s.worst = 0;
    }

    const g = group.current;
    if (!g) return;

    if (anchorRef.current !== processedAnchor.current) {
      resolveFinal();
    }

    const p = path.current;
    const t = timeline.current;

    if (phase === "arrived" || t.done) {
      g.position.set(p.endX, 0, p.endZ);
      g.rotation.y = p.yaw;
    } else {
      t.t += Math.min(delta, 0.1);
      const active = Math.max(0, t.t - avatar.walk.readyDelay);
      const progress = Math.min(active / t.duration, 1);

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
      if (hudDistRef.current && t.t - t.hudAt > 0.1) {
        t.hudAt = t.t;
        hudDistRef.current.textContent = `${(p.length * (1 - progress)).toFixed(1)} ${avatar.hud.unit}`;
      }

      if (progress >= 1) {
        t.done = true;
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

export function AvatarScene({
  anchorRef,
  pointerRef,
  floorRef,
  hudDistRef,
  phase,
  isMobile,
  reducedMotion,
  touchDevice,
  active,
  onReady,
  onArrived,
}: SceneProps) {
  const [dpr, setDpr] = useState(1.5);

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
      }}
      camera={{
        fov: avatar.camera.fov,
        near: 0.1,
        far: 60,
        position: avatar.camera.position,
      }}
      style={{ background: "transparent" }}
    >
      <PerformanceMonitor
        onIncline={() => setDpr(1.5)}
        onDecline={() => setDpr(1)}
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
        <Avatar
          anchorRef={anchorRef}
          pointerRef={pointerRef}
          floorRef={floorRef}
          hudDistRef={hudDistRef}
          phase={phase}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          touchDevice={touchDevice}
          onReady={onReady}
          onArrived={onArrived}
        />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(avatar.modelPath);
