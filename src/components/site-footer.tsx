import { ArrowUp } from "lucide-react";
import { nav, site } from "@/config";

const YEAR = new Date().getFullYear();

const PRODUCTION = [
  {
    label: "Set in",
    value: "Space Grotesk · Inter · JetBrains Mono",
  },
  {
    label: "Built with",
    value: "Next.js · React Three Fiber · Framer Motion · Tailwind CSS",
  },
  {
    label: "Deployed on",
    value: "Vercel",
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-6xl px-6 pt-12 sm:px-12 sm:pt-16">
        <div className="grid gap-10 border-b border-line pb-12 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between gap-4">
              <p className="section-label">Colophon</p>
              <span
                aria-hidden="true"
                className="font-display text-lg font-bold tracking-tight lg:hidden"
              >
                DO<span className="text-accent">.</span>
              </span>
            </div>

            <p className="font-display mt-5 text-4xl font-bold leading-[1.02] tracking-[-0.045em] sm:text-5xl">
              Built to hold up<span className="text-accent">.</span>
            </p>

            <p className="mt-5 max-w-lg text-sm leading-6 text-secondary">
              The systems, decisions and details behind the work.
            </p>

            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {"// security-first · privacy-by-design"}
            </p>
          </div>

          <div className="hidden lg:col-span-4 lg:block lg:text-right">
            <p
              aria-hidden="true"
              className="font-display select-none text-[clamp(56px,5.2vw,80px)] font-bold leading-[0.8] tracking-[-0.06em] text-white/[0.06] [-webkit-text-stroke:1px_rgba(255,255,255,0.22)]"
            >
              DO<span className="text-accent [-webkit-text-stroke:0]">.</span>
            </p>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              {site.role} · {site.location}
            </p>
          </div>
        </div>

        <div className="grid gap-10 border-b border-line py-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
              Index
            </p>
            <nav aria-label="Footer navigation" className="mt-5">
              <ol className="grid grid-cols-2 gap-x-8 gap-y-3.5">
                {nav.links.map((link, index) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="group flex items-baseline gap-3 text-sm text-secondary transition-colors hover:text-accent"
                    >
                      <span
                        aria-hidden="true"
                        className="font-mono text-[10px] text-muted transition-colors group-hover:text-accent"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>

          <div className="lg:col-span-8">
            <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-3">
              {PRODUCTION.map((item) => (
                <div key={item.label}>
                  <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                    {item.label}
                  </dt>
                  <dd className="mt-2 text-sm leading-6 text-secondary">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="flex flex-col gap-4 pb-8 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            © {YEAR} {site.fullName}
          </p>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full load to the homepage top from the 404 page */}
          <a
            href="/#top"
            className="group inline-flex items-center gap-2 self-end font-mono text-[10px] uppercase tracking-[0.14em] text-secondary transition-colors hover:text-accent sm:self-auto"
          >
            Top
            <ArrowUp
              className="h-3.5 w-3.5 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:text-accent"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
