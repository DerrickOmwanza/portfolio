"use client";

import { useEffect, type RefObject } from "react";
import { avatar } from "@/config";

type EntranceOptions = {
  enabled: boolean;
  duration: number;
  targetRef: RefObject<HTMLElement | null>;
  easedRef: RefObject<number>;
  floorRef: RefObject<HTMLDivElement | null>;
  hudDistRef: RefObject<HTMLSpanElement | null>;
  onArrived: () => void;
};

const FLOOR_SHIFT_PX = 180;

export function entranceProfile(p: number, duration: number): number {
  const td = Math.min(0.5 / duration, 0.25);
  const vMax = 1 / (1 - td / 2);
  if (p >= 1) return 1;
  const tLin = 1 - td;
  if (p <= tLin) return vMax * p;
  const t = p - tLin;
  return vMax * tLin + vMax * (t - (t * t) / (2 * td));
}

export function useEntrance({
  enabled,
  duration,
  targetRef,
  easedRef,
  floorRef,
  hudDistRef,
  onArrived,
}: EntranceOptions) {
  useEffect(() => {
    if (!enabled) return;

    let raf = 0;
    let start: number | null = null;
    let pausedAt: number | null = null;
    let pausedTotal = 0;
    let inView = true;
    let done = false;

    const frame = (now: number) => {
      if (start === null) start = now;
      const elapsed = (now - start - pausedTotal) / 1000;
      const t = Math.max(0, elapsed - avatar.walk.startDelay);
      const p = Math.min(t / duration, 1);
      const profile = entranceProfile(p, duration);

      easedRef.current = profile;

      if (hudDistRef.current) {
        hudDistRef.current.textContent = `${(
          avatar.hud.startDistance *
          (1 - profile)
        ).toFixed(1)} ${avatar.hud.unit}`;
      }
      if (floorRef.current) {
        floorRef.current.style.setProperty(
          "--floor-y",
          `${(p * FLOOR_SHIFT_PX).toFixed(1)}px`,
        );
      }

      if (p >= 1) {
        done = true;
        onArrived();
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const pause = () => {
      if (pausedAt === null && !done) {
        pausedAt = performance.now();
        cancelAnimationFrame(raf);
      }
    };
    const resume = () => {
      if (pausedAt !== null && !done) {
        pausedTotal += performance.now() - pausedAt;
        pausedAt = null;
        raf = requestAnimationFrame(frame);
      }
    };

    const onVisibility = () => (document.hidden ? pause() : inView && resume());
    document.addEventListener("visibilitychange", onVisibility);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !document.hidden) resume();
        else pause();
      },
      { threshold: 0.05 },
    );
    if (targetRef.current) io.observe(targetRef.current);

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      io.disconnect();
    };
  }, [enabled, duration, easedRef, floorRef, hudDistRef, onArrived, targetRef]);
}
