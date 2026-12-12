"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import { avatar } from "@/config";
import {
  AvatarScene,
  renderCounts,
  shouldUseSmallModel,
  type DebugInfo,
} from "./avatar-scene";

let playedThisDocument = false;

const FORCE_REPLAY_PARAM =
  typeof window !== "undefined"
    ? new URLSearchParams(window.location.search).has("replay")
    : false;

const DEBUG_PARAM =
  typeof window !== "undefined"
    ? new URLSearchParams(window.location.search).has("debug")
    : false;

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

const posterDevice =
  typeof window !== "undefined" &&
  (!detectWebGL() || detectLowPower());

const modelFetch = (() => {
  const state = { url: null as string | null, pct: 0 };
  const listeners = new Set<(pct: number) => void>();
  if (posterDevice) {
    return { state, listeners };
  }
  const path = shouldUseSmallModel()
    ? avatar.modelPathMobile
    : avatar.modelPath;
  console.info(`[hero-timing] model fetch started: ${path}`);
  const fetchStartedAt = performance.now();
  (async () => {
    try {
      const res = await fetch(path);
      if (!res.body) {
        state.url = path;
        state.pct = 100;
        listeners.forEach((l) => l(100));
        return;
      }
      const total = Number(res.headers.get("content-length") ?? 0);
      const reader = res.body.getReader();
      const chunks: BlobPart[] = [];
      let received = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done || !value) break;
        chunks.push(value);
        received += value.length;
        const pct =
          total > 0
            ? Math.min(100, Math.round((received / total) * 100))
            : Math.min(99, Math.round(received / 131072));
        state.pct = pct;
        listeners.forEach((l) => l(pct));
      }
      state.url = URL.createObjectURL(new Blob(chunks));
      state.pct = 100;
      listeners.forEach((l) => l(100));
      console.info(
        `[hero-timing] model fetch complete: ${path} (${received.toLocaleString()} bytes in ${(performance.now() - fetchStartedAt).toFixed(0)}ms)`,
      );
    } catch {
      state.url = path;
      state.pct = 100;
      listeners.forEach((l) => l(100));
      console.warn(`[hero-timing] model fetch failed — falling back to direct load: ${path}`);
    }
  })();
  return { state, listeners };
})();

type Phase = "boot" | "walking" | "arrived";

type HeroStageProps = {
  containerRef: RefObject<HTMLDivElement | null>;
  anchorRef: RefObject<{ x: number; y: number } | null>;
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
    const smallFile = shouldUseSmallModel();
    return { reducedMotion, poster: posterDevice, smallFile };
  });

  const skipEntrance =
    (playedThisDocument && !FORCE_REPLAY_PARAM) ||
    boot.reducedMotion ||
    boot.poster;

  const [arrived, setArrived] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [inView60, setInView60] = useState(false);
  const [modelUrl, setModelUrl] = useState<string | null>(
    () => modelFetch.state.url,
  );
  const [loadPct, setLoadPct] = useState(() => modelFetch.state.pct);
  const [renderKey, setRenderKey] = useState(0);

  const floorRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const debugRef = useRef<DebugInfo>({});
  const debugOverlayRef = useRef<HTMLDivElement>(null);
  const touchDevice = window.matchMedia("(pointer: coarse)").matches;

  useEffect(() => {
    const conn = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    const file = boot.smallFile ? avatar.modelPathMobile : avatar.modelPath;
    console.info(
      `[model] chose ${file} because width=${window.innerWidth}, saveData=${!!conn?.saveData}, effectiveType=${conn?.effectiveType ?? "unknown"}, deviceMemory=${(navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? "unknown"}`,
    );
  }, [boot.smallFile]);

  const entranceVisible = !isMobile || inView60;

  const phase: Phase = arrived
    ? "arrived"
    : skipEntrance && sceneReady
      ? "arrived"
      : sceneReady && fontsReady && entranceVisible && modelUrl
        ? "walking"
        : "boot";

  const active = useStageActive(containerRef);

  useEffect(() => {
    renderCounts.stage += 1;
  });

  useEffect(() => {
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) setFontsReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView60(entry.intersectionRatio >= 0.6),
      { threshold: [0, 0.6, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [containerRef]);

  useEffect(() => {
    if (boot.poster) return;
    let cancelled = false;
    const onPct = (pct: number) => {
      if (cancelled) return;
      setLoadPct((prev) => (pct - prev >= 2 || pct >= 100 ? pct : prev));
      if (modelFetch.state.url) {
        setModelUrl(modelFetch.state.url);
      }
    };
    modelFetch.listeners.add(onPct);
    if (modelFetch.state.url && modelFetch.state.pct >= 100) {
      queueMicrotask(() => {
        if (cancelled) return;
        setLoadPct(100);
        setModelUrl(modelFetch.state.url);
      });
    }
    return () => {
      cancelled = true;
      modelFetch.listeners.delete(onPct);
    };
  }, [boot.poster]);

  useEffect(() => {
    if (skipEntrance) {
      if (floorRef.current) {
        floorRef.current.style.setProperty("--floor-y", "60px");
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

  useEffect(() => {
    if (!DEBUG_PARAM) return;
    const tick = () => {
      const overlay = debugOverlayRef.current;
      if (!overlay) return;
      const d = debugRef.current;
      const cRect = containerRef.current?.getBoundingClientRect();
      const lines = [
        `build: ${process.env.NEXT_PUBLIC_GIT_SHA ?? "dev"}`,
        `window: ${window.innerWidth}x${window.innerHeight}`,
        `hero: ${cRect ? `${cRect.width.toFixed(0)}x${cRect.height.toFixed(0)}` : "?"}`,
        `dpr: ${(d.dpr ?? 0).toFixed(2)}`,
        `fps: ${(d.fps ?? 0).toFixed(0)}`,
        `model: ${loadPct}% (${boot.smallFile ? "mobile" : "desktop"} file)`,
        `avatar height: ${(d.avatarPxH ?? 0).toFixed(0)} px`,
        `avatar x: ${(d.avatarX ?? 0).toFixed(2)} m (${(d.avatarXScreen ?? 0).toFixed(1)}% w)`,
        `start x: ${(d.startX ?? 0).toFixed(2)} m (${(d.startXScreen ?? 0).toFixed(1)}% w)`,
        `stop x: ${(d.stopX ?? 0).toFixed(2)} m (${(d.stopXScreen ?? 0).toFixed(1)}% w)`,
        `state: ${phase}`,
        `renders: scene ${renderCounts.scene} / stage ${renderCounts.stage}`,
      ];
      overlay.textContent = lines.join("\n");
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [phase, containerRef, loadPct, boot.smallFile]);

  const onArrived = useCallback(() => {
    playedThisDocument = true;
    setArrived(true);
    console.info(
      `[hero-perf] entrance complete — React re-renders: scene ${renderCounts.scene}, stage ${renderCounts.stage}`,
    );
  }, []);

  const onSceneReady = useCallback(() => setSceneReady(true), []);

  const replay = () => {
    if (phase === "walking") return;
    playedThisDocument = false;
    setArrived(false);
    setSceneReady(false);
    setRenderKey((k) => k + 1);
  };

  const floorStyle: CSSProperties = {
    "--floor-y": skipEntrance ? "60px" : "0px",
  } as CSSProperties;

  const statusChip =
    phase === "boot"
      ? { text: `${avatar.hud.acquiring} ${loadPct}%`, arrived: false }
      : phase === "walking"
        ? { text: avatar.hud.walkingIn, arrived: false }
        : { text: avatar.hud.available, arrived: true };

  return (
    <div ref={containerRef} className={className}>
      <div className="relative h-full w-full overflow-hidden">
        <div
          aria-hidden
          className="absolute bottom-0 right-0 top-0 w-[46%]"
          style={{
            background:
              "radial-gradient(ellipse 70% 55% at 62% 62%, #1d1d20 0%, rgba(29,29,32,0.4) 45%, transparent 72%)",
          }}
        />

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

        {!boot.poster && (
          <div
            className={`absolute inset-0 transition-opacity duration-300 ${
              sceneReady ? "opacity-100" : "opacity-0"
            }`}
          >
            <AvatarScene
              key={renderKey}
              anchorRef={anchorRef}
              pointerRef={pointerRef}
              floorRef={floorRef}
              debugRef={debugRef}
              modelUrl={modelUrl}
              phase={phase}
              isMobile={isMobile}
              reducedMotion={boot.reducedMotion}
              touchDevice={touchDevice}
              active={active}
              onReady={onSceneReady}
              onArrived={onArrived}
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

        <div className="pointer-events-none absolute bottom-4 left-4 sm:bottom-5 sm:left-5">
          {statusChip.arrived ? (
            <span className="fade-in glass inline-flex items-center gap-2 rounded-full px-3.5 py-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              <span className="font-mono text-xs text-foreground">
                {statusChip.text}
              </span>
            </span>
          ) : (
            <span className="font-mono text-xs text-muted">
              {statusChip.text}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={replay}
          disabled={phase === "walking"}
          className="font-mono absolute right-4 top-10 text-[10px] uppercase tracking-[0.15em] text-muted transition-colors hover:text-accent disabled:opacity-40 sm:right-5 sm:top-11"
        >
          ↻ Replay
        </button>

        {DEBUG_PARAM && (
          <div
            ref={debugOverlayRef}
            className="font-mono absolute left-4 top-1/3 z-20 whitespace-pre rounded-lg border border-line bg-background/90 p-3 text-[10px] leading-relaxed text-secondary"
          />
        )}
      </div>
    </div>
  );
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
