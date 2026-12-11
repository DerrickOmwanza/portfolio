"use client";

import dynamic from "next/dynamic";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import { avatar, site } from "@/config";
import { useEntrance } from "./use-entrance";
import type { ScreenAnchor } from "./avatar-scene";

const AvatarScene = dynamic(
  () => import("./avatar-scene").then((mod) => mod.AvatarScene),
  { ssr: false, loading: () => null },
);

let playedThisDocument = false;

const FORCE_REPLAY_PARAM =
  typeof window !== "undefined"
    ? new URLSearchParams(window.location.search).has("replay")
    : false;

type Phase = "boot" | "walking" | "arrived";

type HeroStageProps = {
  containerRef: RefObject<HTMLDivElement | null>;
  anchorRef: RefObject<ScreenAnchor>;
  isMobile: boolean;
  className?: string;
};

export function HeroStage({
  containerRef,
  anchorRef,
  isMobile,
  className,
}: HeroStageProps) {
  const [boot] = useState(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const poster = !detectWebGL() || detectLowPower();
    return { reducedMotion, poster };
  });

  const skipEntrance =
    (playedThisDocument && !FORCE_REPLAY_PARAM) ||
    boot.reducedMotion ||
    boot.poster;

  const [phase, setPhase] = useState<Phase>("boot");
  const [renderKey, setRenderKey] = useState(0);

  const floorRef = useRef<HTMLDivElement>(null);
  const hudDistRef = useRef<HTMLSpanElement>(null);
  const easedRef = useRef(skipEntrance ? 1 : 0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const touchDevice = window.matchMedia("(pointer: coarse)").matches;

  const duration = isMobile
    ? avatar.walk.durationMobile
    : avatar.walk.durationDesktop;

  const active = useStageActive(containerRef);

  const onArrived = useCallback(() => {
    playedThisDocument = true;
    setPhase("arrived");
  }, []);

  const onSceneReady = useCallback(() => {
    setPhase(skipEntrance ? "arrived" : "walking");
  }, [skipEntrance]);

  useEntrance({
    enabled: phase === "walking",
    duration,
    targetRef: containerRef,
    easedRef,
    floorRef,
    hudDistRef,
    onArrived,
  });

  useEffect(() => {
    if (skipEntrance) {
      easedRef.current = 1;
      if (hudDistRef.current) {
        hudDistRef.current.textContent = `0.0 ${avatar.hud.unit}`;
      }
      if (floorRef.current) {
        floorRef.current.style.setProperty("--floor-y", "180px");
      }
    }
  }, [skipEntrance]);

  useEffect(() => {
    if (touchDevice) return;
    const onMove = (e: MouseEvent) => {
      pointerRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      };
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [touchDevice]);

  const replay = () => {
    if (phase === "walking") return;
    playedThisDocument = false;
    easedRef.current = 0;
    setRenderKey((k) => k + 1);
    setPhase("boot");
  };

  const floorStyle: CSSProperties = {
    "--floor-y": skipEntrance ? "180px" : "0px",
  } as CSSProperties;

  const statusText =
    phase === "boot"
      ? avatar.hud.acquiring
      : phase === "walking"
        ? avatar.hud.approaching
        : avatar.hud.arrived;

  return (
    <div ref={containerRef} className={className}>
      <div className="relative h-full w-full overflow-hidden">
        {!boot.poster && (
          <div className="absolute inset-0">
            <AvatarScene
              key={renderKey}
              easedRef={easedRef}
              pointerRef={pointerRef}
              anchorRef={anchorRef}
              isMobile={isMobile}
              reducedMotion={boot.reducedMotion}
              touchDevice={touchDevice}
              active={active}
              onReady={onSceneReady}
            />
          </div>
        )}

        {boot.poster && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <span className="font-display text-7xl font-bold text-white/10">
              DO
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              subject poster — 3d unavailable
            </span>
          </div>
        )}

        <div
          aria-hidden
          className="absolute left-1/2 top-[38%] h-64 w-[130%] -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(232,68,46,0.08), transparent 65%)",
          }}
        />

        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 top-[38%] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_22%)]"
        >
          <div
            ref={floorRef}
            className="stage-floor-perspective"
            style={floorStyle}
          />
        </div>

        <div
          aria-hidden
          className="absolute inset-x-0 top-[38%] border-t border-line"
        />

        <div className="pointer-events-none absolute inset-0 p-4 font-mono text-[10px] uppercase tracking-[0.15em] text-muted sm:p-5">
          <span className="absolute left-4 top-4 sm:left-5 sm:top-5">
            Fig. 01 · Subject: {site.name}
          </span>
          <span className="absolute right-4 top-4 sm:right-5 sm:top-5">
            Dist{" "}
            <span ref={hudDistRef} className="text-foreground">
              {skipEntrance
                ? `0.0 ${avatar.hud.unit}`
                : `${avatar.hud.startDistance.toFixed(1)} ${avatar.hud.unit}`}
            </span>
          </span>
          <span className="absolute bottom-4 left-4 sm:bottom-5 sm:left-5">
            {statusText}
          </span>
          <span className="absolute bottom-4 right-4 sm:bottom-5 sm:right-5">
            Scale 1:1
          </span>
        </div>

        <button
          type="button"
          onClick={replay}
          disabled={phase === "walking"}
          className="font-mono absolute right-4 top-10 text-[10px] uppercase tracking-[0.15em] text-muted transition-colors hover:text-accent disabled:opacity-40 sm:right-5 sm:top-11"
        >
          ↻ Replay
        </button>
      </div>
    </div>
  );
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function detectLowPower(): boolean {
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;
  return cores <= 2 || (memory !== undefined && memory <= 4);
}

function useStageActive(ref: RefObject<HTMLElement | null>): boolean {
  const [active, setActive] = useState(true);

  useEffect(() => {
    let visible = true;
    let pageVisible = !document.hidden;
    const update = () => setActive(visible && pageVisible);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        update();
      },
      { threshold: 0.05 },
    );
    if (ref.current) io.observe(ref.current);
    const onVisibility = () => {
      pageVisible = !document.hidden;
      update();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ref]);

  return active;
}
