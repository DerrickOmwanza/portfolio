"use client";

import { Check } from "lucide-react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

type Line = { prompt?: boolean; text: string; accent?: boolean };

const LINES: Line[] = [
  { prompt: true, text: "whoami" },
  { text: "derrick_omwanza — full-stack developer, Kenya" },
  { prompt: true, text: "cat focus.txt" },
  { text: "security-first · privacy-by-design · tested" },
  { prompt: true, text: "./deploy --production" },
  { text: "theolanalumint.co.ke — live", accent: true },
  { text: "yoniserd.co.ke — live", accent: true },
  { text: "exit code 0 — all systems operational", accent: true },
];

export function TerminalCard() {
  const reduceMotion = useReducedMotion();

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.22, delayChildren: 0.9 } },
  };

  const line: Variants = {
    hidden: { opacity: 0, x: -8 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.35 } },
  };

  return (
    <motion.div
      variants={container}
      initial={reduceMotion ? "visible" : "hidden"}
      whileInView={reduceMotion ? undefined : "visible"}
      viewport={{ once: true }}
      className="glass w-full overflow-hidden rounded-2xl"
      role="img"
      aria-label="Terminal showing live production deployments"
    >
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="font-mono ml-3 text-xs text-muted">
          ~/portfolio — zsh
        </span>
      </div>

      <div className="flex flex-col gap-2.5 px-5 py-5 font-mono text-[13px] leading-relaxed sm:text-sm">
        {LINES.map((l, i) => (
          <motion.p
            key={i}
            variants={line}
            className={l.accent ? "text-accent-strong" : "text-secondary"}
          >
            {l.accent && <Check className="mr-1.5 inline h-3.5 w-3.5" />}
            {l.prompt && <span className="mr-2 text-accent">$</span>}
            {l.text}
          </motion.p>
        ))}
        <motion.p variants={line} className="text-secondary">
          <span className="mr-2 text-accent">$</span>
          <span className="text-accent animate-pulse">▍</span>
        </motion.p>
      </div>
    </motion.div>
  );
}
