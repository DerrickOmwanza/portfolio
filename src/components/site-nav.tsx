"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, FileText } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { nav } from "@/config";

const contactHref =
  nav.links.find((link) => link.label === "contact")?.href ?? "/#contact";

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const motionProps = reduceMotion
    ? {}
    : {
        initial: { y: -32, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        transition: { duration: 0.6, ease: "easeOut" as const },
      };

  return (
    <motion.header
      {...motionProps}
      className="fixed inset-x-0 top-4 z-50 px-4 md:top-0 md:px-0"
    >
      <nav
        className={`mx-auto flex max-w-3xl items-center justify-between rounded-full border border-line bg-background/85 py-2.5 pl-5 pr-2.5 backdrop-blur-md transition-shadow duration-300 md:h-16 md:max-w-none md:rounded-none md:border-x-0 md:border-t-0 md:px-8 md:py-0 ${
          scrolled ? "shadow-[0_8px_40px_-12px_rgba(0,0,0,0.8)]" : ""
        }`}
        aria-label="Main navigation"
      >
        <Link
          href="/"
          aria-label="Derrick Omwanza Atandi — home"
          className="font-display text-lg font-bold tracking-tight"
          onClick={() => setOpen(false)}
        >
          DO<span className="text-accent">.</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {nav.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-mono text-xs text-secondary transition-colors duration-200 hover:text-accent"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <a
            href={nav.resumeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost px-4 py-2 text-xs"
          >
            <FileText className="h-3.5 w-3.5" />
            resume
          </a>
          <a
            href={contactHref}
            className="btn-outline px-4 py-2 text-xs"
          >
            let&apos;s talk
          </a>
        </div>

        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-full text-secondary transition-colors hover:text-accent md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="glass mx-auto mt-2 flex max-w-3xl flex-col gap-1 rounded-2xl p-3 md:hidden"
          >
            {nav.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="font-mono rounded-xl px-4 py-3 text-sm text-secondary transition-colors hover:bg-surface hover:text-accent"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex gap-2 border-t border-line pt-3">
              <a
                href={nav.resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="btn-ghost flex-1 justify-center py-2.5 text-xs"
              >
                <FileText className="h-3.5 w-3.5" />
                resume
              </a>
              <a
                href={contactHref}
                onClick={() => setOpen(false)}
                className="btn-outline flex-1 justify-center py-2.5 text-xs"
              >
                let&apos;s talk
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
