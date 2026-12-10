"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { avatar } from "@/config";

type SceneProps = {
  easedRef: React.RefObject<number>;
  reducedMotion: boolean;
  touchDevice: boolean;
  active: boolean;
  onReady: () => void;
};

function Rig() {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(...avatar.camera.position);
    camera.lookAt(0, avatar.camera.lookAtY, 0);
  }, [camera]);

  return null;
}

function Avatar({
  easedRef,
  reducedMotion,
  touchDevice,
}: Pick<SceneProps, "easedRef" | "reducedMotion" | "touchDevice">) {
  const group = useRef<THREE.Group>(null);
  const arrivalAt = useRef<number | null>(null);
  const walkRef = useRef<THREE.AnimationAction | null>(null);
  const idleRef = useRef<THREE.AnimationAction | null>(null);
  const headBoneRef = useRef<THREE.Bone | null>(null);
  const blinkRef = useRef<THREE.Mesh[]>([]);
  const { scene, animations } = useGLTF(avatar.modelPath);
  const { actions, mixer } = useAnimations(animations, group);
  const { size, pointer } = useThree();

  const final = useMemo(() => {
    const fovRad = THREE.MathUtils.degToRad(avatar.camera.fov);
    const aspect = size.width / size.height;
    const visH = avatar.camera.visibleHeightAtArrival;
    const dist = visH / (2 * Math.tan(fovRad / 2));
    const visW = visH * aspect;
    const x = -visW / 2 + avatar.walk.leftFraction * visW;
    return { x, z: avatar.camera.position[2] - dist };
  }, [size]);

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

  const blinkMeshes = useMemo(() => {
    const meshes: THREE.Mesh[] = [];
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh & {
        morphTargetDictionary?: Record<string, number>;
        morphTargetInfluences?: number[];
      };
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
    const walk = actions[avatar.clips.walk];
    const idle = actions[avatar.clips.idle];
    walkRef.current = walk ?? null;
    idleRef.current = idle ?? null;
    if (walkRef.current) {
      walkRef.current.timeScale = avatar.walk.timeScale;
      walkRef.current.play();
      walkRef.current.setEffectiveWeight(reducedMotion ? 0 : 1);
    }
    if (idleRef.current) {
      idleRef.current.play();
      idleRef.current.setEffectiveWeight(reducedMotion ? 1 : 0);
    }
    mixer.update(0);
  }, [actions, mixer, reducedMotion]);

  useEffect(() => {
    blinkRef.current = blinkMeshes;
    if (blinkRef.current.length === 0) return;
    let timer: ReturnType<typeof setTimeout>;
    let raf = 0;
    const blink = () => {
      const start = performance.now();
      const duration = 160;
      const step = () => {
        const t = (performance.now() - start) / duration;
        const w = t >= 1 ? 0 : Math.sin(t * Math.PI);
        for (const mesh of blinkRef.current) {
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
    <group ref={group} scale={avatar.modelScale} dispose={null}>
      <primitive object={scene} />
      <ContactShadows
        position={[0, 0.001, 0]}
        opacity={0.55}
        scale={3.2}
        blur={2.4}
        far={2.2}
        resolution={512}
      />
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
  useEffect(() => {
    onReady();
  }, [onReady]);

  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true }}
      camera={{
        fov: avatar.camera.fov,
        near: 0.1,
        far: 60,
        position: avatar.camera.position,
      }}
      style={{ background: "transparent" }}
    >
      <Rig />
      <ambientLight intensity={0.55} />
      <directionalLight position={[2.5, 4, 2.5]} intensity={1.1} />
      <directionalLight position={[-3, 2, 1]} intensity={0.35} color="#cdd8e6" />
      <directionalLight
        position={[-2, 2.6, -2.5]}
        intensity={avatar.lights.rimIntensity}
        color={avatar.lights.rimColor}
      />
      <Suspense fallback={null}>
        <Avatar
          easedRef={easedRef}
          reducedMotion={reducedMotion}
          touchDevice={touchDevice}
        />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(avatar.modelPath);
