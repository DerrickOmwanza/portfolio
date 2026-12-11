"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { hero, avatar } from "@/config";
import type { ScreenAnchor } from "./stage/avatar-scene";

const HeroStage = dynamic(
  () => import("./stage/hero-stage").then((mod) => mod.HeroStage),
  { ssr: false, loading: () => null },
);

export function Hero() {
  const textColRef = useRef<HTMLDivElement>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<ScreenAnchor>(null);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 1024,
  );

  useEffect(() => {
    const measure = () => {
      const container = stageContainerRef.current;
      if (!container) return;
      const cRect = container.getBoundingClientRect();
      const clampToStopRange = (x: number) =>
        Math.min(
          Math.max(
            x,
            cRect.left + cRect.width * avatar.walk.stopXRange[0],
          ),
          cRect.left + cRect.width * avatar.walk.stopXRange[1],
        );

      if (window.innerWidth < 1024) {
        anchorRef.current = { x: cRect.left + cRect.width / 2, y: 0 };
        return;
      }

      const text = textColRef.current;
      if (!text) return;
      let widestRight = 0;
      for (const child of Array.from(text.children)) {
        widestRight = Math.max(
          widestRight,
          child.getBoundingClientRect().right,
        );
      }
      const avatarScreenHeight =
        avatar.walk.bodyFractionDesktop * cRect.height;
      const halfAvatarWidth = avatarScreenHeight * 0.14;
      anchorRef.current = {
        x: clampToStopRange(widestRight + halfAvatarWidth),
        y: 0,
      };
    };

    measure();
    const t = setTimeout(measure, 400);
    const onResize = () => {
      setIsMobile(window.innerWidth < 1024);
      measure();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("load", measure);
    document.fonts.ready.then(() => measure());
    const ro = new ResizeObserver(() => measure());
    if (textColRef.current) ro.observe(textColRef.current);
    if (stageContainerRef.current) ro.observe(stageContainerRef.current);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", measure);
      ro.disconnect();
    };
  }, []);

  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100svh-64px)] flex-col overflow-hidden"
    >
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 pt-24 pb-6 sm:px-10 lg:pt-20">
        <div ref={textColRef} className="flex flex-col gap-6 lg:w-[48%]">
          <p className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.18em] text-muted">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            {hero.eyebrow}
          </p>

          <h1 className="font-display text-[clamp(44px,11vw,136px)] font-bold leading-[0.95] tracking-tighter sm:text-[clamp(60px,9.5vw,136px)]">
            {hero.name}
          </h1>

          <p className="text-xl leading-relaxed text-secondary sm:text-3xl">
            {hero.tagline.pre}
            <span className="font-medium text-accent">
              {hero.tagline.highlight}
            </span>
            {hero.tagline.post}
          </p>

          <p className="hidden max-w-lg text-lg leading-relaxed text-secondary sm:block">
            {hero.description}
          </p>

          <div className="flex flex-wrap gap-2">
            {hero.tags.map((tag) => (
              <span
                key={tag}
                className="font-mono rounded-md border border-line px-3 py-1.5 text-xs text-secondary"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-4">
            <a
              href={hero.buttons.primary.href}
              className="btn-primary font-display text-sm"
            >
              {hero.buttons.primary.label}
            </a>
            <a href={hero.buttons.secondary.href} className="btn-ghost text-sm">
              {hero.buttons.secondary.label}
            </a>
          </div>
        </div>
      </div>

      <div className="pointer-events-none relative h-[45svh] sm:h-[50svh] lg:absolute lg:inset-0 lg:h-auto">
        <HeroStage
          containerRef={stageContainerRef}
          anchorRef={anchorRef}
          isMobile={isMobile}
          className="h-full w-full"
        />
      </div>
    </section>
  );
}
