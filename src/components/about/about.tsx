import { Compass, Rocket, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { SectionHeader } from "@/components/section-header";

const FACTS = [
  { key: "location", value: "Nairobi, Kenya" },
  { key: "education", value: "BSc ICT — JOOUST '26" },
  { key: "focus", value: "appsec · ai security" },
  { key: "status", value: "open to opportunities" },
];

const CARDS = [
  {
    icon: Rocket,
    title: "Production-ready",
    body: "Shipped live platforms for real clients — multi-step booking with M-Pesa STK Push deposits, OTP login, quote estimators, and admin dashboards, deployed and debugged in production.",
  },
  {
    icon: ShieldCheck,
    title: "Security-first",
    body: "Row-locking transactions to stop double bookings, CORS locked to approved origins, Sentry monitoring, 1,200+ automated tests, and privacy-by-design aligned to the Kenya Data Protection Act.",
  },
  {
    icon: Compass,
    title: "Self-driven",
    body: "Comfortable working independently — freelance client work, a ministry ICT attachment, spec-driven development with AI agents (Kiro), and hands-on CTF training with written write-ups.",
  },
];

export function About() {
  return (
    <section id="about" className="scroll-mt-24 px-6 py-24 sm:px-12">
      <div className="mx-auto flex max-w-5xl flex-col gap-14">
        <SectionHeader
          index="01"
          label="about"
          title="Security-minded builder, shipping to production"
          description="ICT graduate and full-stack developer who treats security as a design input, not an afterthought."
        />

        <div className="grid items-start gap-8 lg:grid-cols-[320px_1fr]">
          <Reveal className="flex flex-col gap-4">
            <div className="avatar-ring glass rounded-3xl">
              <div className="flex aspect-square flex-col items-center justify-center gap-3 rounded-3xl p-6">
                <span className="font-display bg-gradient-to-br from-foreground to-accent bg-clip-text text-8xl font-bold tracking-tight text-transparent sm:text-9xl">
                  DO
                </span>
                <span className="font-mono text-xs text-muted">
                  uid=1000(derrick)
                </span>
              </div>
            </div>

            <div className="glass rounded-2xl px-5 py-4">
              <p className="font-mono mb-3 text-xs text-muted">
                $ cat profile.txt
              </p>
              <dl className="flex flex-col gap-2.5">
                {FACTS.map((f) => (
                  <div key={f.key} className="flex items-baseline justify-between gap-4">
                    <dt className="font-mono text-xs text-muted">{f.key}</dt>
                    <dd className="font-mono text-right text-xs text-secondary">
                      {f.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>

          <div className="flex flex-col gap-6">
            <Reveal delay={0.1}>
              <div className="flex flex-col gap-4 text-lg leading-relaxed text-secondary">
                <p>
                  I&apos;m a full-stack developer from Kenya who has taken
                  systems from{" "}
                  <span className="text-foreground">idea to live production</span>{" "}
                  — a fabrication company&apos;s booking platform with M-Pesa
                  payments, an NGO&apos;s website, and a privacy-first finance
                  app built spec-first with AI coding agents.
                </p>
                <p>
                  Eight OPSWAT Academy certifications in critical
                  infrastructure security, ongoing CTF training on AfricaHackon
                  Dojo, and a growing focus on{" "}
                  <span className="text-foreground">
                    application and AI security
                  </span>{" "}
                  shape how I write code: defensively, tested, and with data
                  protection designed in from the start.
                </p>
              </div>
            </Reveal>

            <div className="grid gap-4 sm:grid-cols-3">
              {CARDS.map((card, i) => (
                <Reveal key={card.title} delay={0.15 + i * 0.1} className="h-full">
                  <div className="glass glass-hover flex h-full flex-col gap-3 rounded-2xl p-5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft">
                      <card.icon className="h-5 w-5 text-accent" />
                    </span>
                    <h3 className="font-display text-lg font-semibold">
                      {card.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-secondary">
                      {card.body}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
