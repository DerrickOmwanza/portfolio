"use client";

import { useEffect, type RefObject } from "react";
import { avatar } from "@/config";

type EntranceOptions = {
  enabled: boolean;
  targetRef: RefObject<HTMLElement | null>;
  easedRef: RefObject<number>;
  floorRef: RefObject<HTMLDivElement | null>;
  hudDistRef: RefObject<HTMLSpanElement | null>;
  hudStatusRef: RefObject<HTMLSpanElement | null>;
  onArrived: () => void;
};

const FLOOR_SHIFT_PX = 180;

export function useEntrance({
  enabled,
  targetRef,
  easedRef,
  floorRef,
  hudDistRef,
  hudStatusRef,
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
      const p = Math.min(t / avatar.walk.duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);

      easedRef.current = eased;

      if (hudDistRef.current) {
        hudDistRef.current.textContent = `${(
          avatar.hud.startDistance *
          (1 - eased)
        ).toFixed(1)} ${avatar.hud.unit}`;
      }
      if (floorRef.current) {
        floorRef.current.style.setProperty(
          "--floor-y",
          `${(eased * FLOOR_SHIFT_PX).toFixed(1)}px`,
        );
      }

      if (p >= 1) {
        done = true;
        if (hudStatusRef.current) {
          hudStatusRef.current.textContent = avatar.hud.arrived;
        }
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
  }, [enabled, easedRef, floorRef, hudDistRef, hudStatusRef, onArrived, targetRef]);
}
