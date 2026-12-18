"use client";

import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { ChevronDown } from "lucide-react";
import { avatar, sceneOne } from "@/config";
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
  typeof window !== "undefined" && (!detectWebGL() || detectLowPower());

const modelFetch = (() => {
  const state = { url: null as string | null, pct: 0 };
  const listeners = new Set<(pct: number) => void>();
  if (posterDevice) return { state, listeners };

  const path = shouldUseSmallModel()
    ? avatar.modelPathMobile
    : avatar.modelPath;
  const startedAt = performance.now();
  console.info(`[hero-timing] model fetch started: ${path}`);

  (async () => {
    try {
      const res = await fetch(path);
      if (!res.body) {
        state.url = path;
        state.pct = 100;
        listeners.forEach((listener) => listener(100));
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
        listeners.forEach((listener) => listener(pct));
      }
      state.url = URL.createObjectURL(new Blob(chunks));
      state.pct = 100;
      listeners.forEach((listener) => listener(100));
      console.info(
        `[hero-timing] model fetch complete: ${path} (${received.toLocaleString()} bytes in ${(performance.now() - startedAt).toFixed(0)}ms)`,
      );
    } catch {
      state.url = path;
      state.pct = 100;
      listeners.forEach((listener) => listener(100));
      console.warn(`[hero-timing] model fetch failed — using direct load: ${path}`);
    }
  })();

  return { state, listeners };
})();

type Phase = "boot" | "walking" | "arrived";

// GLTF/model load failures throw inside the R3F canvas and are re-thrown into
// this tree. Catch them so the static hero (copy + floor) still renders.
class SceneErrorBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn(
      "[hero-stage] 3D scene failed — falling back to static hero",
      error,
    );
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function HeroStage({
  covered,
  onReveal,
}: {
  covered: boolean;
  onReveal: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const floorRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const debugRef = useRef<DebugInfo>({});
  const debugOverlayRef = useRef<HTMLDivElement>(null);

  const [boot] = useState(() => ({
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    smallFile: shouldUseSmallModel(),
  }));
  const skipEntrance =
    (playedThisDocument && !FORCE_REPLAY_PARAM) ||
    boot.reducedMotion ||
    posterDevice;

  const [arrived, setArrived] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [revealFallback, setRevealFallback] = useState(
    boot.reducedMotion || posterDevice,
  );
  const [modelUrl, setModelUrl] = useState<string | null>(
    () => modelFetch.state.url,
  );
  const [loadPct, setLoadPct] = useState(() => modelFetch.state.pct);
  const [renderKey, setRenderKey] = useState(0);
  const [sceneError, setSceneError] = useState(false);

  const phase: Phase = arrived
    ? "arrived"
    : skipEntrance && sceneReady
      ? "arrived"
      : sceneReady && fontsReady && modelUrl
        ? "walking"
        : "boot";

  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const showText = arrived || revealFallback || (skipEntrance && sceneReady);
  const showScrollCue =
    arrived || posterDevice || sceneError || (skipEntrance && sceneReady);
  const active = useStageActive(containerRef) && !covered;
  const touchDevice = window.matchMedia("(pointer: coarse)").matches;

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
    if (showText) return;
    const walking = phase === "walking";
    const timer = setTimeout(
      () => {
        // A boot timer must not preempt a walk that has just started; the
        // phase change re-arms this effect with the longer walk rescue.
        if (!walking && phaseRef.current === "walking") return;
        setRevealFallback(true);
      },
      walking ? sceneOne.revealWalkFallbackMs : sceneOne.revealFallbackMs,
    );
    return () => clearTimeout(timer);
  }, [phase, showText]);

  useEffect(() => {
    if (showText) onReveal();
  }, [showText, onReveal]);

  useEffect(() => {
    if (posterDevice) return;
    let cancelled = false;
    const onPct = (pct: number) => {
      if (cancelled) return;
      setLoadPct((prev) => (pct - prev >= 2 || pct >= 100 ? pct : prev));
      if (modelFetch.state.url) setModelUrl(modelFetch.state.url);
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
  }, []);

  useEffect(() => {
    if (touchDevice) return;
    const onMove = (event: MouseEvent) => {
      pointerRef.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: -(event.clientY / window.innerHeight) * 2 + 1,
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
      const rect = containerRef.current?.getBoundingClientRect();
      overlay.textContent = [
        `build: ${process.env.NEXT_PUBLIC_GIT_SHA ?? "dev"}`,
        `window: ${window.innerWidth}x${window.innerHeight}`,
        `hero: ${rect ? `${rect.width.toFixed(0)}x${rect.height.toFixed(0)}` : "?"}`,
        `dpr: ${(d.dpr ?? 0).toFixed(2)} | fps: ${(d.fps ?? 0).toFixed(0)}`,
        `model: ${loadPct}% (${boot.smallFile ? "mobile" : "desktop"})`,
        `avatar height: ${(d.avatarPxH ?? 0).toFixed(0)} px`,
        `stop x: ${(d.stopXScreen ?? 0).toFixed(1)}% | state: ${phase}`,
        `covered: ${covered}`,
      ].join("\n");
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [phase, covered, loadPct, boot.smallFile]);

  const onArrived = useCallback(() => {
    playedThisDocument = true;
    setArrived(true);
    console.info(
      `[hero-perf] entrance complete — React re-renders: scene ${renderCounts.scene}, stage ${renderCounts.stage}`,
    );
  }, []);

  const onSceneReady = useCallback(() => setSceneReady(true), []);

  const onSceneError = useCallback(() => {
    setSceneError(true);
    setRevealFallback(true);
  }, []);

  const replay = () => {
    if (phase === "walking" || boot.reducedMotion || sceneError) return;
    playedThisDocument = false;
    setArrived(false);
    setSceneReady(false);
    setRenderKey((key) => key + 1);
  };

  const floorStyle: CSSProperties = {
    "--floor-y": skipEntrance ? "60px" : "0px",
  } as CSSProperties;

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      <div
        aria-hidden
        className="absolute bottom-0 right-0 top-0 w-[52%]"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 45% 58%, #1d1d20 0%, rgba(29,29,32,0.35) 48%, transparent 74%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 top-[38%] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_22%)]"
      >
        <div ref={floorRef} className="stage-floor-perspective" style={floorStyle} />
      </div>
      <div aria-hidden className="absolute inset-x-0 top-[38%] border-t border-line" />

      {!posterDevice && !sceneError && (
        <SceneErrorBoundary onError={onSceneError}>
          <div
            className={`absolute inset-0 transition-opacity duration-300 ${
              sceneReady ? "opacity-100" : "opacity-0"
            }`}
          >
            <AvatarScene
              key={renderKey}
              pointerRef={pointerRef}
              floorRef={floorRef}
              debugRef={debugRef}
              modelUrl={modelUrl}
              phase={phase}
              reducedMotion={boot.reducedMotion}
              touchDevice={touchDevice}
              active={active}
              onReady={onSceneReady}
              onArrived={onArrived}
            />
          </div>
        </SceneErrorBoundary>
      )}

      {showScrollCue && (
        <div className="fade-in absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
          {sceneOne.scrollCue}
          <ChevronDown className="h-3.5 w-3.5 text-accent" />
        </div>
      )}

      {!posterDevice && !boot.reducedMotion && phase === "arrived" && (
        <button
          type="button"
          onClick={replay}
          className="font-mono absolute right-4 top-24 z-20 text-[10px] uppercase tracking-[0.15em] text-muted transition-colors hover:text-accent"
        >
          ↻ Replay
        </button>
      )}

      {DEBUG_PARAM && (
        <div
          ref={debugOverlayRef}
          className="font-mono absolute left-4 top-24 z-20 whitespace-pre rounded-lg border border-line bg-background/90 p-3 text-[10px] leading-relaxed text-secondary"
        />
      )}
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
