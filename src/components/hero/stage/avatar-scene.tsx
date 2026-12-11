"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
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

type SceneProps = {
  easedRef: React.RefObject<number>;
  pointerRef: React.RefObject<{ x: number; y: number }>;
  anchorRef: React.RefObject<ScreenAnchor>;
  isMobile: boolean;
  reducedMotion: boolean;
  touchDevice: boolean;
  active: boolean;
  onReady: () => void;
};

const CHUNK_T0 = performance.now();

const RAYCASTER = new THREE.Raycaster();
const FLOOR_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const HIT = new THREE.Vector3();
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

function Rig() {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(...avatar.camera.position);
    camera.lookAt(0, avatar.camera.lookAtY, 0);
    console.info(
      `[hero-timing] 3D chunk loaded at ${performance.now() - CHUNK_T0 | 0}ms since scene module init`,
    );
  }, [camera]);

  return null;
}

function Avatar({
  easedRef,
  pointerRef,
  anchorRef,
  isMobile,
  reducedMotion,
  touchDevice,
  onReady,
}: Pick<
  SceneProps,
  | "easedRef"
  | "pointerRef"
  | "anchorRef"
  | "isMobile"
  | "reducedMotion"
  | "touchDevice"
  | "onReady"
>) {
  const group = useRef<THREE.Group>(null);
  const arrivalAt = useRef<number | null>(null);
  const walkRef = useRef<THREE.AnimationAction | null>(null);
  const idleRef = useRef<THREE.AnimationAction | null>(null);
  const headBoneRef = useRef<THREE.Bone | null>(null);
  const prevX = useRef<number | null>(null);
  const prevZ = useRef<number | null>(null);
  const yawRef = useRef<number | null>(null);
  const finalRef = useRef<THREE.Vector3 | null>(null);
  const processedAnchor = useRef<ScreenAnchor>(null);
  const { scene, animations } = useGLTF(avatar.modelPath, false, true);
  const { actions, mixer } = useAnimations(animations, group);
  const { camera, gl, invalidate } = useThree();

  const fit = useMemo(() => measureScene(scene), [scene]);

  const resolveFinal = () => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = gl.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const fovRad = THREE.MathUtils.degToRad(avatar.camera.fov);
    const fraction = isMobile
      ? avatar.walk.bodyFractionMobile
      : avatar.walk.bodyFractionDesktop;
    const distance =
      avatar.targetHeight / (fraction * 2 * Math.tan(fovRad / 2));
    const z = THREE.MathUtils.clamp(
      avatar.camera.position[2] - distance,
      avatar.walk.finalZClamp[0],
      avatar.walk.finalZClamp[1],
    );
    const feetNdc = new THREE.Vector3(0, 0, z).project(camera);
    const feetY = rect.top + ((1 - (feetNdc.y + 1) / 2) * rect.height);
    NDC.set(
      ((anchor.x - rect.left) / rect.width) * 2 - 1,
      -((feetY - rect.top) / rect.height) * 2 + 1,
    );
    RAYCASTER.setFromCamera(NDC, camera);
    if (!RAYCASTER.ray.intersectPlane(FLOOR_PLANE, HIT)) return;
    const x = THREE.MathUtils.clamp(
      HIT.x,
      avatar.walk.finalXClamp[0],
      avatar.walk.finalXClamp[1],
    );
    finalRef.current = new THREE.Vector3(x, 0, z);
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
      `[avatar] measured height ${fit.measuredHeight.toFixed(2)}m (feet y=${fit.minY.toFixed(3)}) | scale ${fit.scale.toFixed(3)} | clips: [${clipNames.join(", ")}] | morphs: ${morphs.length ? morphs.join(", ") : "none — blink disabled"} | GLB fetched+parsed at ${(performance.now() - CHUNK_T0) | 0}ms`,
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
      walkRef.current.setEffectiveWeight(reducedMotion ? 0 : 1);
    }
    if (idleRef.current) {
      idleRef.current.play();
      idleRef.current.setEffectiveWeight(reducedMotion ? 1 : 0);
    }
    if (!walk) console.warn(`[avatar] missing walk clip "${avatar.clips.walk}"`);
    if (!idle) console.warn(`[avatar] missing idle clip "${avatar.clips.idle}"`);
    mixer.update(0);

    const parentScene = (group.current?.parent as THREE.Object3D) ?? scene;
    gl.compile(parentScene, camera);
    invalidate();
    console.info(
      `[hero-timing] shaders compiled, first frame ready at ${(performance.now() - CHUNK_T0) | 0}ms — releasing entrance`,
    );
    onReady();
  }, [actions, mixer, reducedMotion, gl, camera, invalidate, onReady, scene]);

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

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;

    if (anchorRef.current !== processedAnchor.current) {
      resolveFinal();
    }

    const e = reducedMotion ? 1 : (easedRef.current ?? 0);
    const startX = isMobile ? avatar.walk.startXMobile : avatar.walk.startXDesktop;
    const final = finalRef.current;

    if (!final) {
      g.position.set(startX, 0, avatar.walk.startZ);
      return;
    }

    const sx = startX;
    const sz = avatar.walk.startZ;
    const px = sx + (final.x - sx) * e;
    const pz = sz + (final.z - sz) * e;
    g.position.set(px, 0, pz);

    const walk = walkRef.current;
    const idle = idleRef.current;

    if (e < 1) {
      if (prevX.current !== null && prevZ.current !== null) {
        const dx = px - prevX.current;
        const dz = pz - prevZ.current;
        if (walk) {
          const groundSpeed = Math.hypot(dx, dz) / Math.max(delta, 0.001);
          walk.timeScale = THREE.MathUtils.clamp(
            groundSpeed / avatar.walk.strideSpeed,
            avatar.walk.timeScaleClamp[0],
            avatar.walk.timeScaleClamp[1],
          );
        }
        if (Math.hypot(dx, dz) > 0.0005) {
          const targetYaw = Math.atan2(dx, dz);
          yawRef.current =
            yawRef.current === null
              ? targetYaw
              : THREE.MathUtils.damp(yawRef.current, targetYaw, 6, delta);
        }
      }
      prevX.current = px;
      prevZ.current = pz;
    } else {
      if (arrivalAt.current === null) {
        arrivalAt.current = state.clock.getElapsedTime();
        prevX.current = null;
        prevZ.current = null;
      }
      yawRef.current = THREE.MathUtils.damp(
        yawRef.current ?? 0,
        avatar.walk.finalYaw,
        4,
        delta,
      );
    }

    g.rotation.y = yawRef.current ?? 0;

    if (walk && idle) {
      if (e >= 1 && arrivalAt.current !== null) {
        const fade = Math.min(
          (state.clock.getElapsedTime() - arrivalAt.current) /
            avatar.walk.crossfade,
          1,
        );
        walk.setEffectiveWeight(1 - fade);
        idle.setEffectiveWeight(fade);
      }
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
        <ContactShadows
          position={[0, 0.001, 0]}
          opacity={0.5}
          scale={1.4}
          blur={2.2}
          far={1.2}
          resolution={512}
        />
      </group>
    </group>
  );
}

export function AvatarScene({
  easedRef,
  pointerRef,
  anchorRef,
  isMobile,
  reducedMotion,
  touchDevice,
  active,
  onReady,
}: SceneProps) {
  useEffect(() => {
    console.info(
      `[hero-timing] entrance released to timeline at ${(performance.now() - CHUNK_T0) | 0}ms`,
    );
    onReady();
  }, [onReady]);

  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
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
      <Rig />
      <ambientLight intensity={0.35} />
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
          easedRef={easedRef}
          pointerRef={pointerRef}
          anchorRef={anchorRef}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          touchDevice={touchDevice}
          onReady={onReady}
        />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(avatar.modelPath);
