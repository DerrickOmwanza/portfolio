"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Compass, Rocket, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const PRINCIPLES = [
  {
    icon: Rocket,
    title: "Production systems",
    body: "M-Pesa payments, OTP authentication, quote estimation, order tracking, and admin dashboards — deployed and maintained for real clients.",
    image: "/media/generated-1.png",
    imageAlt:
      "Isometric production system with a Kenyan flag, connected services, and an analytics dashboard",
    imageWidth: 2000,
    imageHeight: 1420,
    background: "linear-gradient(145deg, #0b1324 0%, #16233d 100%)",
  },
  {
    icon: ShieldCheck,
    title: "Security by default",
    body: "Row-locking transactions, restricted CORS origins, Sentry monitoring, and privacy-by-design aligned with the Kenya Data Protection Act.",
    image: "/media/generated-2.png",
    imageAlt:
      "Glowing security padlock surrounded by encrypted data connections",
    imageWidth: 2000,
    imageHeight: 1493,
    background: "linear-gradient(145deg, #17111d 0%, #351b2a 100%)",
  },
  {
    icon: Compass,
    title: "Independent delivery",
    body: "Freelance client work, a ministry ICT attachment, spec-driven development with AI agents, and hands-on CTF training with written write-ups.",
    image: "/media/generated-3.png",
    imageAlt:
      "Independent developer working across code and project management interfaces",
    imageWidth: 2000,
    imageHeight: 1411,
    background: "linear-gradient(145deg, #0d1918 0%, #18352f 100%)",
  },
];

export function PrincipleDeck() {
  const [order, setOrder] = useState([0, 1, 2]);
  const [movingId, setMovingId] = useState<number | null>(null);
  const [isShuffling, setIsShuffling] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const reduceMotion = useReducedMotion();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hasInteracted = useRef(false);

  const activeIndex = order[0];
  const nextIndex = order[1];

  useEffect(() => {
    if (hasInteracted.current) {
      buttonRef.current?.focus({ preventScroll: true });
    }
  }, [activeIndex]);

  useEffect(() => {
    if (movingId === null) return;

    const safetyTimeout = window.setTimeout(() => {
      setMovingId(null);
      setIsShuffling(false);
    }, 700);

    return () => window.clearTimeout(safetyTimeout);
  }, [movingId]);

  const showNext = () => {
    if (isShuffling) return;

    hasInteracted.current = true;
    const topCard = order[0];
    setOrder(([top, ...rest]) => [...rest, top]);

    if (!reduceMotion) {
      setMovingId(topCard);
      setIsShuffling(true);
    }
  };

  return (
    <div className="w-full">
      <p className="sr-only" aria-live="polite">
        Showing {PRINCIPLES[activeIndex].title}
      </p>

      <div className="grid pb-8">
        {order.map((principleIndex, position) => {
          const principle = PRINCIPLES[principleIndex];
          const Icon = principle.icon;
          const isMoving = movingId === principleIndex;
          const isTop = position === 0;

          return (
            <motion.article
              key={principleIndex}
              className="relative col-start-1 row-start-1 flex flex-col overflow-hidden rounded-3xl border border-white/10 shadow-[0_24px_70px_-28px_rgba(0,0,0,0.85)]"
              style={{
                background: principle.background,
                zIndex: isMoving ? 40 : 30 - position * 10,
                pointerEvents: isTop ? "auto" : "none",
              }}
              initial={false}
              animate={
                isMoving
                  ? {
                      x: [0, 34, 0],
                      y: [0, 44, 28],
                      scale: [1, 0.95, 0.92],
                      rotate: [0, 2, 0],
                      opacity: [1, 0.35, 0.5],
                    }
                  : {
                      x: 0,
                      y:
                        isTop && isHovered && !reduceMotion
                          ? -4
                          : position * 14,
                      scale: 1 - position * 0.04,
                      rotate: 0,
                      opacity: position === 0 ? 1 : position === 1 ? 0.78 : 0.5,
                    }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : isMoving
                    ? {
                        duration: 0.44,
                        times: [0, 0.45, 1],
                        ease: "easeInOut",
                      }
                    : { duration: 0.36, ease: "easeOut" }
              }
              onAnimationComplete={() => {
                if (isMoving) {
                  setMovingId(null);
                  setIsShuffling(false);
                }
              }}
              onMouseEnter={() => isTop && setIsHovered(true)}
              onMouseLeave={() => isTop && setIsHovered(false)}
              aria-hidden={!isTop}
            >
              <div className="relative aspect-video overflow-hidden">
                <Image
                  src={principle.image}
                  alt={principle.imageAlt}
                  width={principle.imageWidth}
                  height={principle.imageHeight}
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="h-full w-full object-cover"
                  draggable={false}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
              </div>

              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/55">
                    0{principleIndex + 1} / Principle
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05]">
                    <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
                  </span>
                </div>

                <h3 className="font-display mt-5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {principle.title}
                </h3>
                <p className="mt-3 text-[15px] leading-7 text-slate-200/85 sm:text-base">
                  {principle.body}
                </p>

                <div className="mt-5 flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/55">
                  <span className="h-px w-6 bg-accent" />
                  Click for next principle
                </div>
              </div>

              {isTop && (
                <button
                  ref={buttonRef}
                  type="button"
                  onClick={showNext}
                  aria-label={`Show next principle: ${PRINCIPLES[nextIndex].title}`}
                  aria-disabled={isShuffling}
                  className="absolute inset-0 z-20 cursor-pointer rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                />
              )}
            </motion.article>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs tabular-nums text-secondary">
            0{activeIndex + 1} / 03
          </span>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {PRINCIPLES.map((principle, index) => (
              <span
                key={principle.title}
                className={`h-1 rounded-full transition-all duration-300 ${
                  index === activeIndex ? "w-6 bg-accent" : "w-2 bg-white/20"
                }`}
              />
            ))}
          </div>
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          Click card to explore
        </p>
      </div>
    </div>
  );
}
