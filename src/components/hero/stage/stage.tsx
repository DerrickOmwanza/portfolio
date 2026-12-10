"use client";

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
import { AvatarScene } from "./avatar-scene";

type Boot = {
  instantArrival: boolean;
  poster: boolean;
  reducedMotion: boolean;
};

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      canvas.getContext("webgl2") || canvas.getContext("webgl")
    );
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

export function Stage() {
  const [boot] = useState<Boot>(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const sessionDone =
      sessionStorage.getItem(avatar.sessionKey) === "1";
    const poster = !detectWebGL() || detectLowPower();
    return {
      instantArrival: reducedMotion || sessionDone || poster,
      poster,
      reducedMotion,
    };
  });

  const [phase, setPhase] = useState<"walking" | "arrived">(
    boot.instantArrival ? "arrived" : "walking",
  );
  const [ready, setReady] = useState(boot.poster);
  const [renderKey, setRenderKey] = useState(0);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const floorRef = useRef<HTMLDivElement>(null);
  const hudDistRef = useRef<HTMLSpanElement>(null);
  const hudStatusRef = useRef<HTMLSpanElement>(null);
  const easedRef = useRef(boot.instantArrival ? 1 : 0);
  const touchDevice =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: coarse)").matches;

  const active = useStageActive(wrapperRef);

  const onArrived = useCallback(() => {
    sessionStorage.setItem(avatar.sessionKey, "1");
    setPhase("arrived");
  }, []);

  const onSceneReady = useCallback(() => setReady(true), []);

  useEntrance({
    enabled: phase === "walking",
    targetRef: wrapperRef,
    easedRef,
    floorRef,
    hudDistRef,
    hudStatusRef,
    onArrived,
  });

  const replay = () => {
    if (phase === "walking") return;
    sessionStorage.removeItem(avatar.sessionKey);
    easedRef.current = 0;
    setReady(false);
    setRenderKey((k) => k + 1);
    setPhase("walking");
  };

  const floorStyle: CSSProperties = {
    "--floor-y": boot.instantArrival ? "180px" : "0px",
  } as CSSProperties;

  return (
    <div
      ref={wrapperRef}
      role="img"
      aria-label={`3D stage: a miniature figure of ${site.fullName} walks in from the horizon and stands beside his introduction. Decorative animation.`}
      className="relative h-[460px] overflow-hidden rounded-lg border border-line bg-white/[0.015] lg:h-[560px]"
    >
      <div
        aria-hidden
        className="absolute left-1/2 top-[38%] h-64 w-[130%] -translate-x-1/2 -translate-y-1/2"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(232,68,46,0.10), transparent 65%)",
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

      <div aria-hidden className="absolute inset-x-0 top-[38%] border-t border-line" />

      {!boot.poster && (
        <div className="absolute inset-0">
          <AvatarScene
            key={renderKey}
            easedRef={easedRef}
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

      {!ready && !boot.poster && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
            Loading subject…
          </span>
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 p-4 font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
        <span className="absolute left-4 top-4">
          Fig. 01 · Subject: {site.name}
        </span>
        <span className="absolute right-4 top-4">
          Dist{" "}
          <span ref={hudDistRef} className="text-foreground">
            {boot.instantArrival ? `0.0 ${avatar.hud.unit}` : `${avatar.hud.startDistance.toFixed(1)} ${avatar.hud.unit}`}
          </span>
        </span>
        <span className="absolute bottom-4 left-4">
          <span ref={hudStatusRef}>
            {boot.instantArrival ? avatar.hud.arrived : avatar.hud.approaching}
          </span>
        </span>
      </div>

      <div className="absolute bottom-4 right-4 flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={replay}
          disabled={phase === "walking"}
          className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted transition-colors hover:text-accent disabled:opacity-40"
        >
          ↻ Replay
        </button>
        <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
          Scale 1:1
        </span>
      </div>
    </div>
  );
}
