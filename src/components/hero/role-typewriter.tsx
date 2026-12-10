"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

const ROLES = [
  "Full-Stack Developer",
  "Security-First Engineer",
  "Privacy-by-Design Advocate",
];

const TYPE_MS = 55;
const DELETE_MS = 28;
const HOLD_MS = 2200;

type Phase = "typing" | "holding" | "deleting";

export function RoleTypewriter() {
  const reduceMotion = useReducedMotion();
  const [roleIndex, setRoleIndex] = useState(0);
  const [length, setLength] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");

  useEffect(() => {
    if (reduceMotion) return;

    const current = ROLES[roleIndex];
    let timer: ReturnType<typeof setTimeout>;

    if (phase === "typing") {
      if (length < current.length) {
        timer = setTimeout(() => setLength((l) => l + 1), TYPE_MS);
      } else {
        timer = setTimeout(() => setPhase("deleting"), HOLD_MS);
      }
    } else if (phase === "deleting") {
      if (length > 0) {
        timer = setTimeout(() => setLength((l) => l - 1), DELETE_MS);
      } else {
        timer = setTimeout(() => {
          setRoleIndex((i) => (i + 1) % ROLES.length);
          setPhase("typing");
        }, 0);
      }
    }

    return () => clearTimeout(timer);
  }, [length, phase, roleIndex, reduceMotion]);

  const text = reduceMotion ? ROLES[0] : ROLES[roleIndex].slice(0, length);

  return (
    <p
      className="font-mono text-sm text-secondary sm:text-base"
      aria-label={ROLES[0]}
    >
      <span aria-hidden="true">
        {"$ "}
        {text}
        <span className="text-accent animate-pulse">▍</span>
      </span>
    </p>
  );
}
