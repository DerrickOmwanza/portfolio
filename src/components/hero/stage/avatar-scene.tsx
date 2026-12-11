"use client";

import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  useAnimations,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import { avatar } from "@/config";

type SceneProps = {
  easedRef: React.RefObject<number>;
  reducedMotion: boolean;
  touchDevice: boolean;
  active: boolean;
  onReady: () => void;
};

class EnvBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

function Rig() {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(...avatar.camera.position);
    camera.lookAt(0, avatar.camera.lookAtY, 0);
  }, [camera]);

  return null;
}

const CAM_PARAM =
  typeof window !== "undefined"
    ? new URLSearchParams(window.location.search).get("cam")
    : null;

const SCENE_MODULE_T0 = performance.now();

function measureScene(scene: THREE.Object3D) {
  const box = new THREE.Box3().setFromObject(scene);
  const measuredHeight = Math.max(box.max.y - box.min.y, 0.001);
  return {
    measuredHeight,
    minY: box.min.y,
    scale: avatar.targetHeight / measuredHeight,
  };
}

function useVisibleHeight(): number {
  return useMemo(() => {
    const idx =
      CAM_PARAM === "1" || CAM_PARAM === "2" || CAM_PARAM === "3"
        ? Number(CAM_PARAM) - 1
        : 1;
    const choices = avatar.camera.visibleHeightChoices;
    return choices[idx] ?? choices[1];
  }, []);
}

function Avatar({
  easedRef,
  reducedMotion,
  touchDevice,
  visibleHeight,
}: {
  easedRef: React.RefObject<number>;
  reducedMotion: boolean;
  touchDevice: boolean;
  visibleHeight: number;
}) {
  const group = useRef<THREE.Group>(null);
  const arrivalAt = useRef<number | null>(null);
  const walkRef = useRef<THREE.AnimationAction | null>(null);
  const idleRef = useRef<THREE.AnimationAction | null>(null);
  const headBoneRef = useRef<THREE.Bone | null>(null);
  const prevZ = useRef<number | null>(null);
  const { scene, animations } = useGLTF(avatar.modelPath, false, true);
  const { actions, mixer } = useAnimations(animations, group);
  const { size, pointer, gl } = useThree();

  const fit = useMemo(() => measureScene(scene), [scene]);

  const final = useMemo(() => {
    const fovRad = THREE.MathUtils.degToRad(avatar.camera.fov);
    const aspect = size.width / size.height;
    const dist = visibleHeight / (2 * Math.tan(fovRad / 2));
    const visW = visibleHeight * aspect;
    const x = -visW / 2 + avatar.walk.leftFraction * visW;
    return { x, z: avatar.camera.position[2] - dist };
  }, [size, visibleHeight]);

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
        const mapCS = m.map ? m.map.colorSpace : "n/a";
        report.push(
          `${mesh.name} :: ${m.name} :: transparent=${m.transparent} depthWrite=${m.depthWrite} alphaTest=${m.alphaTest} roughness=${m.roughness.toFixed(2)} mapColorSpace=${mapCS}`,
        );
      }
    });
    console.info(`[avatar] materials:\n${report.join("\n")}`);
  }, [scene, gl]);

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
      `[avatar] measured height ${fit.measuredHeight.toFixed(2)}m (feet at y=${fit.minY.toFixed(3)}) | scale ${fit.scale.toFixed(3)} | clips found: [${clipNames.join(", ")}] (expected: [${avatar.clips.walk}, ${avatar.clips.idle}]) | morph targets: ${morphs.length ? morphs.join(", ") : "none — blink disabled"}`,
    );
  }, [scene, animations, fit]);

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
    if (!walk) {
      console.warn(`[avatar] missing walk clip "${avatar.clips.walk}"`);
    }
    if (!idle) {
      console.warn(`[avatar] missing idle clip "${avatar.clips.idle}"`);
    }
    mixer.update(0);
  }, [actions, mixer, reducedMotion]);

  const blinkMeshes = useMemo(() => {
    const meshes: THREE.Mesh[] = [];
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (
        mesh.morphTargetDictionary &&
        mesh.morphTargetInfluences &&
        Object.keys(mesh.morphTargetDictionary).some((k) => /blink|eye/i.test(k))
      ) {
        meshes.push(mesh);
      }
    });
    return meshes;
  }, [scene]);

  useEffect(() => {
    if (blinkMeshes.length === 0) return;
    let timer: ReturnType<typeof setTimeout>;
    let raf = 0;
    const blink = () => {
      const start = performance.now();
      const duration = 160;
      const step = () => {
        const t = (performance.now() - start) / duration;
        const w = t >= 1 ? 0 : Math.sin(t * Math.PI);
        for (const mesh of blinkMeshes) {
          for (const [name, idx] of Object.entries(
            mesh.morphTargetDictionary ?? {},
          )) {
            if (/blink|eye/i.test(name) && mesh.morphTargetInfluences) {
              mesh.morphTargetInfluences[idx] = w;
            }
          }
        }
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
      timer = setTimeout(blink, 2200 + Math.random() * 3200);
    };
    timer = setTimeout(blink, 1800);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [blinkMeshes]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;

    const e = reducedMotion ? 1 : (easedRef.current ?? 0);
    const drift = THREE.MathUtils.smoothstep(e, avatar.walk.driftStart, 1);

    g.position.z = THREE.MathUtils.lerp(avatar.walk.startZ, final.z, e);
    g.position.x = THREE.MathUtils.lerp(0, final.x, drift);
    g.rotation.y = avatar.walk.bodyTurn * drift;

    const walk = walkRef.current;
    const idle = idleRef.current;

    if (walk) {
      if (e < 1) {
        if (prevZ.current !== null && delta > 0) {
          const groundSpeed = Math.abs(g.position.z - prevZ.current) / delta;
          walk.timeScale = THREE.MathUtils.clamp(
            groundSpeed / avatar.walk.strideSpeed,
            avatar.walk.timeScaleClamp[0],
            avatar.walk.timeScaleClamp[1],
          );
        }
      }
      prevZ.current = g.position.z;
    }

    if (walk && idle) {
      if (e >= 1 && arrivalAt.current === null) {
        arrivalAt.current = state.clock.getElapsedTime();
      }
      if (arrivalAt.current !== null) {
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
      const targetYaw = THREE.MathUtils.clamp(
        pointer.x * avatar.headFollow.maxYaw,
        -avatar.headFollow.maxYaw,
        avatar.headFollow.maxYaw,
      );
      const targetPitch = THREE.MathUtils.clamp(
        -pointer.y * avatar.headFollow.maxPitch,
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
  reducedMotion,
  touchDevice,
  active,
  onReady,
}: SceneProps) {
  const visibleHeight = useVisibleHeight();

  useEffect(() => {
    console.info(
      `[avatar] scene ready (chunk load + GLB fetch + compile) in ${(performance.now() - SCENE_MODULE_T0).toFixed(0)}ms`,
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
      <EnvBoundary>
        <Suspense fallback={null}>
          <Environment
            preset="studio"
            environmentIntensity={avatar.lights.envIntensity}
          />
        </Suspense>
      </EnvBoundary>
      <Suspense fallback={null}>
        <Avatar
          easedRef={easedRef}
          reducedMotion={reducedMotion}
          touchDevice={touchDevice}
          visibleHeight={visibleHeight}
        />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(avatar.modelPath);
