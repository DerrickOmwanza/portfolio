"use client";

import dynamic from "next/dynamic";
import { hero } from "@/config";

const Stage = dynamic(
  () => import("./stage/stage").then((mod) => mod.Stage),
  {
    ssr: false,
    loading: () => (
      <div className="relative h-[460px] overflow-hidden rounded-lg border border-line lg:h-[560px]" />
    ),
  },
);

export function Hero() {
  return (
    <section
      id="top"
      className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-6 pt-28 pb-16 sm:px-10 lg:min-h-[100svh] lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pt-24"
    >
      <div className="flex flex-col gap-7">
        <p className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.18em] text-muted">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          {hero.eyebrow}
        </p>

        <h1 className="font-display text-[clamp(56px,9vw,124px)] font-bold leading-[0.95] tracking-tighter">
          {hero.name}
        </h1>

        <p className="text-xl leading-relaxed text-secondary sm:text-2xl">
          {hero.tagline.pre}
          <span className="font-medium text-accent">{hero.tagline.highlight}</span>
          {hero.tagline.post}
        </p>

        <div className="w-fit rounded-lg border border-line bg-white/[0.02] px-5 py-4">
          <p className="font-mono mb-2 text-[10px] uppercase tracking-[0.15em] text-muted">
            {hero.terminal.title}
          </p>
          <div className="flex flex-col gap-1.5 font-mono text-[13px] leading-relaxed">
            {hero.terminal.lines.map((line, i) => (
              <p key={i} className={line.prompt ? "text-foreground" : "text-secondary"}>
                {line.prompt && <span className="mr-2 text-accent">$</span>}
                {line.text}
              </p>
            ))}
            <p>
              <span className="mr-2 text-accent">$</span>
              <span className="animate-pulse text-accent">▍</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line">
          {hero.specGrid.map((spec) => (
            <div key={spec.label} className="bg-background p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
                {spec.label}
              </p>
              <p className="mt-1.5 flex items-center gap-2 text-sm text-foreground">
                {spec.live && (
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
                  </span>
                )}
                {spec.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-4">
          <a href={hero.buttons.primary.href} className="btn-primary font-display text-sm">
            {hero.buttons.primary.label}
          </a>
          <a href={hero.buttons.secondary.href} className="btn-ghost text-sm">
            {hero.buttons.secondary.label}
          </a>
        </div>
      </div>

      <div>
        <Stage />
      </div>
    </section>
  );
}
