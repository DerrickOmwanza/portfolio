"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { hero, sceneOne } from "@/config";

const HeroStage = dynamic(
  () => import("./stage/hero-stage").then((mod) => mod.HeroStage),
  { ssr: false, loading: () => null },
);

export function Hero() {
  const sceneTwoRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const [covered, setCovered] = useState(false);
  const [showText, setShowText] = useState(false);
  const onReveal = useCallback(() => setShowText(true), []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = sceneTwoRef.current?.getBoundingClientRect();
      if (!rect || !stickyRef.current) return;
      const coverage = Math.min(
        Math.max((window.innerHeight - rect.top) / window.innerHeight, 0),
        1,
      );
      stickyRef.current.style.opacity = String(1 - coverage * 0.85);
      stickyRef.current.style.transform = `scale(${1 - coverage * 0.05})`;
      const nextCovered = coverage > 0.7;
      setCovered((current) =>
        current === nextCovered ? current : nextCovered,
      );
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      <div id="top" className="relative h-[200svh]">
        <div
          ref={stickyRef}
          className="sticky top-0 h-[100svh] origin-center overflow-hidden will-change-transform"
        >
          <HeroStage covered={covered} onReveal={onReveal} />
          <div className={`scene-copy ${showText ? "is-visible" : ""}`}>
            <h1>{sceneOne.name}</h1>
            <p>
              {sceneOne.titlePre}
              <span className="text-accent">{sceneOne.titleAccent}</span>
              {sceneOne.titlePost}
            </p>
          </div>
          <noscript>
            <style>{`.scene-copy{visibility:visible}.scene-copy h1,.scene-copy p{opacity:1;transform:none}`}</style>
          </noscript>
        </div>

        <section
          ref={sceneTwoRef}
          aria-label="Introduction"
          className="relative z-20 flex min-h-[100svh] items-center justify-center border-t border-line bg-background px-6 py-24"
        >
          <div className="max-w-3xl text-center">
            <h2 className="font-display text-[clamp(30px,4vw,56px)] font-semibold leading-[1.1] tracking-tight">
              {hero.tagline.pre}
              <span className="text-accent">{hero.tagline.highlight}</span>
              {hero.tagline.post}
            </h2>
            <p className="mx-auto mt-6 max-w-[34rem] text-lg leading-[1.6] text-secondary sm:text-xl">
              {hero.description}
            </p>
            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href={hero.buttons.primary.href}
                className="btn-primary font-display w-full sm:w-auto"
              >
                {hero.buttons.primary.label}
              </a>
              <a
                href={hero.buttons.secondary.href}
                className="btn-outline w-full sm:w-auto"
              >
                {hero.buttons.secondary.label}
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
