import React, { useState } from "react";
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

// background palette for each card position (0=first,1=second,2=third)
const CARD_BG = [
  "#0f172a", // deep navy – card 1
  "#1e293b", // midnight blue – card 2
  "#334155", // slate – card 3
];
const CARD_TEXT = ["#f8fafc", "#e2e8f0", "#cbd5e1"]; // text colours

export function About() {
  const [cardOrder, setCardOrder] = useState([0, 1, 2]);
  const [hovered, setHovered] = useState<number | null>(null);

// expose reduced for use in render
  const reduced: boolean = typeof window !== "undefined"
    ? window.matchMedia("(prefers-reduce-motion: reduce)").matches
    : false;

  const rotateToBack = () => {
    const [top, second, third] = cardOrder;
    setCardOrder([second, third, top]);
  };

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
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {cardOrder.map((idx, i) => (
              <div
                key={idx}
                className={`card flex h-full flex-col rounded-xl overflow-hidden ${
                  i === 0 ? "z-10" : ""
                }`}
                style={{
                  background: CARD_BG[idx],
                  color: CARD_TEXT[idx],
                  transform:
                    hovered === i
                      ? "translateY(-4px)"
                      : "translateY(0)",
                  transition:
                    !reduced && hovered !== null
                      ? "transform 0.2s ease"
                      : "transition: none",
                }}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
              >
                <div className="p-6 flex-1 flex flex-col gap-4">
                  <h3
                    className="font-display text-lg font-semibold text-accent hover:text-red-500"
                  >
                    {PRINCIPLES[idx].title}
                  </h3>
                  <p className="text-sm leading-relaxed">{PRINCIPLES[idx].body}</p>
                  <div>
                    {/* Image placeholder – replace the URL with your generated asset */}
                    <div
                      className="card-image h-24 w-full rounded-t-xl bg-center bg-cover"
                      style={{
                        backgroundImage: `url("/media/${idx + 1}.png")`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }}
                    />
                  </div>
                </div>
                <button
                  onClick={() => rotateToBack()}
                  className="absolute top-0 right-0 mt-2 mr-2 rounded-full bg-white/[0.2] p-1 text-muted hover:text-foreground transition-colors"
                >
                  ⋮
                </button>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
