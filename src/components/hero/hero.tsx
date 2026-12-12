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
        x: Math.min(
          Math.max(
            widestRight + halfAvatarWidth,
            cRect.left + cRect.width * avatar.walk.stopXRange[0],
          ),
          cRect.left + cRect.width * avatar.walk.stopXRange[1],
        ),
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
    let roContainer: ResizeObserver | null = null;
    let polls = 0;
    const pollForContainer = () => {
      measure();
      if (stageContainerRef.current) {
        roContainer = new ResizeObserver(() => measure());
        roContainer.observe(stageContainerRef.current);
      } else if (polls < 40) {
        polls += 1;
        setTimeout(pollForContainer, 200);
      }
    };
    const pollId = setTimeout(pollForContainer, 200);
    return () => {
      clearTimeout(t);
      clearTimeout(pollId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", measure);
      ro.disconnect();
      roContainer?.disconnect();
    };
  }, []);

  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100svh-64px)] flex-col overflow-hidden"
    >
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 pt-16 pb-4 sm:px-10 sm:pt-20 sm:pb-6">
        <div ref={textColRef} className="flex flex-col lg:w-[48%]">
          <p className="font-mono text-[13px] uppercase tracking-[0.14em] text-muted">
            {hero.eyebrow}
          </p>

          <h1 className="font-display mt-5 text-[clamp(56px,10vw,152px)] font-extrabold leading-[0.95] tracking-[-0.055em]">
            {hero.name}
          </h1>

          <p className="font-display mt-4 text-[clamp(26px,3vw,42px)] font-semibold leading-[1.15]">
            {hero.tagline.pre}
            <span className="text-accent">{hero.tagline.highlight}</span>
            {hero.tagline.post}
          </p>

          <p className="mt-6 hidden max-w-[34rem] text-lg leading-[1.6] text-secondary sm:block">
            {hero.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-9">
            <a
              href={hero.buttons.primary.href}
              className="btn-primary font-display"
            >
              {hero.buttons.primary.label}
            </a>
            <a href={hero.buttons.secondary.href} className="btn-ghost">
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
