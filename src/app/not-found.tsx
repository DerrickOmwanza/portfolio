import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Page not found — Derrick Omwanza Atandi",
  description:
    "This page isn't part of the record. Head back to the homepage to see the work, the experience and the direct line.",
};

export default function NotFound() {
  return (
    <section className="relative flex flex-1 items-center overflow-hidden px-6 py-32 sm:px-12">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-1/2 h-[34rem] w-[34rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(232,68,46,0.10),transparent_66%)]"
      />

      <div className="relative mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="section-label">
            404 <span className="text-muted">{"//"}</span> off the record
          </p>

          <h1 className="font-display mt-5 text-[clamp(2.75rem,7vw,5.5rem)] font-bold leading-[0.95] tracking-[-0.05em]">
            This page isn&apos;t in the record
            <span className="text-accent">.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-secondary">
            The link may be stale, or the page moved. The work, the record and
            the direct line are all still on the homepage.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/" className="btn-primary font-display text-sm">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to the homepage
            </Link>
            <Link href="/#projects" className="btn-outline text-sm">
              See selected work
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="hidden select-none flex-col items-end text-right lg:col-span-4 lg:flex"
        >
          <p className="font-display text-[clamp(96px,10vw,152px)] font-bold leading-[0.8] tracking-[-0.07em] text-white/[0.06] [-webkit-text-stroke:1px_rgba(255,255,255,0.22)]">
            404<span className="text-accent [-webkit-text-stroke:0]">.</span>
          </p>
          <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            No matching record
          </p>
        </div>
      </div>
    </section>
  );
}
