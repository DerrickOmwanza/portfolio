"use client";

import { ArrowRight, ChevronDown, Mail } from "lucide-react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { DecryptText } from "@/components/hero/decrypt-text";
import { RoleTypewriter } from "@/components/hero/role-typewriter";
import { TerminalCard } from "@/components/hero/terminal-card";

const STATS = [
  { value: "2", label: "live production sites" },
  { value: "8", label: "security certifications" },
  { value: "1,200+", label: "automated tests written" },
];

export function Hero() {
  const reduceMotion = useReducedMotion();

  const fade: Variants = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
  };

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col justify-center px-6 pt-32 pb-20 sm:px-12"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-12">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
          <motion.div
            variants={fade}
            initial={reduceMotion ? "visible" : "hidden"}
            animate={reduceMotion ? undefined : "visible"}
            className="flex flex-col gap-6"
          >
            <div className="glass inline-flex w-fit items-center gap-2.5 rounded-full px-4 py-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              <span className="font-mono text-xs text-secondary">
                available for work · Kenya
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl">
                <DecryptText text="Derrick" delay={200} />
                <br />
                <DecryptText
                  text="Omwanza"
                  delay={550}
                  className="text-gradient"
                />
              </h1>
            </div>

            <RoleTypewriter />

            <p className="max-w-lg text-lg leading-relaxed text-secondary">
              I build and deploy production systems — M-Pesa payments, OTP
              authentication, real clients in the wild — with security and
              privacy designed in from the first commit.
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-4">
              <a href="#projects" className="btn-primary font-display text-sm">
                view projects
                <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#contact" className="btn-ghost text-sm">
                <Mail className="h-4 w-4 text-accent" />
                get in touch
              </a>
            </div>
          </motion.div>

          <TerminalCard />
        </div>

        <motion.div
          variants={fade}
          initial={reduceMotion ? "visible" : "hidden"}
          animate={reduceMotion ? undefined : "visible"}
          transition={{ delay: reduceMotion ? 0 : 1.4 }}
          className="glass grid grid-cols-1 divide-y divide-line rounded-2xl sm:grid-cols-3 sm:divide-x sm:divide-y-0"
        >
          {STATS.map((s) => (
            <div key={s.label} className="flex flex-col items-center gap-1 px-6 py-5">
              <span className="font-display text-3xl font-bold text-accent-strong sm:text-4xl">
                {s.value}
              </span>
              <span className="font-mono text-xs text-muted">{s.label}</span>
            </div>
          ))}
        </motion.div>
      </div>

      <motion.a
        href="#about"
        aria-label="Scroll to about section"
        initial={reduceMotion ? undefined : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduceMotion ? 0 : 2 }}
        className="glass absolute bottom-6 left-1/2 hidden h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full text-secondary transition-colors hover:text-accent md:flex"
      >
        <ChevronDown className="h-4 w-4 animate-bounce" />
      </motion.a>
    </section>
  );
}
