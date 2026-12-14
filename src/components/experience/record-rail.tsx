"use client";

import { motion, useReducedMotion } from "framer-motion";

type RecordRailProps = {
  incoming: number;
  outgoing: number;
  active?: boolean;
  isLast?: boolean;
};

const BRANCH_Y = 30;

export function RecordRail({
  incoming,
  outgoing,
  active = false,
  isLast = false,
}: RecordRailProps) {
  const reduceMotion = useReducedMotion();
  const baseTransition = {
    duration: 0.7,
    ease: "easeInOut" as const,
  };

  const segment = {
    initial: reduceMotion ? false : { scaleY: 0 },
    whileInView: reduceMotion ? undefined : { scaleY: 1 },
    viewport: { once: true, margin: "-40px" },
  };

  return (
    <div aria-hidden="true" className="absolute inset-0">
      <motion.span
        className={`absolute top-0 w-px origin-top ${
          active ? "bg-accent/70" : "bg-white/[0.16]"
        }`}
        style={{ left: `${incoming}%`, height: BRANCH_Y }}
        {...segment}
        transition={baseTransition}
      />

      <motion.span
        className={`absolute right-0 h-px origin-left lg:-right-7 ${
          active ? "bg-accent/70" : "bg-white/[0.16]"
        }`}
        style={{ top: BRANCH_Y, left: `${Math.min(incoming, outgoing)}%` }}
        initial={reduceMotion ? false : { scaleX: 0 }}
        whileInView={reduceMotion ? undefined : { scaleX: 1 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ ...baseTransition, delay: 0.18 }}
      />

      <motion.span
        className="absolute bottom-0 w-px origin-top bg-white/[0.16]"
        style={{ left: `${outgoing}%`, top: BRANCH_Y }}
        initial={reduceMotion ? false : { scaleY: 0 }}
        whileInView={reduceMotion ? undefined : { scaleY: 1 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ ...baseTransition, delay: 0.34 }}
      />

      <span
        className={`absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 ${
          active
            ? "bg-accent shadow-[0_0_12px_rgba(232,68,46,0.5)]"
            : "border border-white/25 bg-background"
        }`}
        style={{ top: BRANCH_Y, left: `${incoming}%` }}
      />

      {isLast && (
        <span
          className="absolute bottom-0 h-1.5 w-1.5 -translate-x-1/2 translate-y-1/2 border border-accent/70 bg-background"
          style={{ left: `${outgoing}%` }}
        />
      )}
    </div>
  );
}
