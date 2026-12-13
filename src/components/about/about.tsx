import { PrincipleDeck } from "@/components/about/principle-deck";
import { Reveal } from "@/components/reveal";
import { SectionHeader } from "@/components/section-header";

const PROFILE = [
  { key: "Base", value: "Nairobi, Kenya" },
  { key: "Education", value: "BSc ICT — JOOUST, 2026" },
  { key: "Focus", value: "AppSec · AI security" },
  { key: "Approach", value: "Independent · detail-oriented" },
];

export function About() {
  return (
    <section id="about" className="scroll-mt-24 px-6 py-28 sm:px-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-16">
        <SectionHeader
          index="01"
          label="about"
          title="Engineering with a security mindset."
          titleClassName="text-5xl leading-[1.02] sm:text-6xl lg:text-7xl"
        />

        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col gap-10 lg:col-span-5">
            <Reveal>
              <div className="flex flex-col gap-5 text-lg leading-[1.65] text-secondary">
                <p>
                  I design and ship production systems that real businesses
                  depend on — from M-Pesa payment flows and OTP authentication
                  to order tracking and admin dashboards. Based in Kenya, I
                  enjoy taking products from{" "}
                  <span className="text-foreground">
                    idea to live deployment
                  </span>
                  .
                </p>
                <p>
                  Security is part of the architecture, not a cleanup task.
                  Eight OPSWAT Academy certifications, continuous CTF practice,
                  and a growing focus on{" "}
                  <span className="text-foreground">
                    application and AI security
                  </span>{" "}
                  shape how I build: defensive code, thorough tests, and privacy
                  by design.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <aside className="rounded-2xl border border-line bg-white/[0.02] p-6 sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted">
                    Engineering profile
                  </p>
                  <span className="font-display text-xl font-bold tracking-tight">
                    DO<span className="text-accent">.</span>
                  </span>
                </div>

                <dl className="mt-6 flex flex-col gap-5 border-t border-line pt-6">
                  {PROFILE.map((item) => (
                    <div
                      key={item.key}
                      className="grid grid-cols-[105px_1fr] gap-4 text-sm"
                    >
                      <dt className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
                        {item.key}
                      </dt>
                      <dd className="text-foreground">{item.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-6 flex items-center gap-2.5 border-t border-line pt-6">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                  </span>
                  <span className="text-sm text-foreground">
                    Available for new projects
                  </span>
                </div>
              </aside>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="lg:col-span-7">
            <PrincipleDeck />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
