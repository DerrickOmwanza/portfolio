import { Compass, Rocket, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { SectionHeader } from "@/components/section-header";

const PRINCIPLES = [
  {
    icon: Rocket,
    title: "Production systems",
    body: "M-Pesa payments, OTP authentication, quote estimation, order tracking, and admin dashboards — deployed and maintained for real clients.",
  },
  {
    icon: ShieldCheck,
    title: "Security by default",
    body: "Row-locking transactions, restricted CORS origins, Sentry monitoring, and privacy-by-design aligned with the Kenya Data Protection Act.",
  },
  {
    icon: Compass,
    title: "Independent delivery",
    body: "Freelance client work, a ministry ICT attachment, spec-driven development with AI agents, and hands-on CTF training with written write-ups.",
  },
];

const PROFILE = [
  { key: "Base", value: "Nairobi, Kenya" },
  { key: "Education", value: "BSc ICT — JOOUST, 2026" },
  { key: "Focus", value: "AppSec · AI security" },
  { key: "Approach", value: "Independent · detail-oriented" },
];

const STATS = [
  { value: "02", label: "live client systems" },
  { value: "08", label: "OPSWAT security certifications" },
  { value: "1,200+", label: "automated tests written" },
];

export function About() {
  return (
    <section id="about" className="scroll-mt-24 px-6 py-28 sm:px-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-16">
        <SectionHeader
          index="01"
          label="about"
          title="Engineering with a security mindset."
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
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

            <div className="mt-10 border-t border-line">
              {PRINCIPLES.map((principle, index) => (
                <Reveal key={principle.title} delay={0.08 + index * 0.06}>
                  <div className="flex gap-4 border-b border-line py-5">
                    <principle.icon className="mt-1 h-5 w-5 shrink-0 text-accent" />
                    <div>
                      <h3 className="font-display text-lg font-semibold">
                        {principle.title}
                      </h3>
                      <p className="mt-1.5 leading-relaxed text-secondary">
                        {principle.body}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal delay={0.12} className="lg:col-span-5">
            <aside className="h-fit rounded-2xl border border-line bg-white/[0.02] p-6 sm:p-7">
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

        <Reveal>
          <div className="grid grid-cols-1 border-y border-line sm:grid-cols-3">
            {STATS.map((stat, index) => (
              <div
                key={stat.label}
                className={`px-2 py-7 sm:px-8 ${
                  index < STATS.length - 1
                    ? "border-b border-line sm:border-b-0 sm:border-r"
                    : ""
                }`}
              >
                <p className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                  {stat.value}
                </p>
                <p className="font-mono mt-2 text-xs uppercase tracking-[0.12em] text-muted">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
