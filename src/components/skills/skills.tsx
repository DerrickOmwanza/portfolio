import { ArrowUpRight, CloudUpload, Layers3, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { SectionHeader } from "@/components/section-header";
import { currentFocus, skillGroups } from "@/data/skills";

const GROUP_ICONS = {
  build: Layers3,
  secure: ShieldCheck,
  ship: CloudUpload,
};

export function Skills() {
  return (
    <section
      id="skills"
      className="scroll-mt-24 border-t border-line px-6 py-28 sm:px-12"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-16">
        <SectionHeader
          index="03"
          label="skills"
          title="The stack behind the work."
          description="Tools matter, but how they are combined matters more. These are the capabilities I use to build, secure and ship production software."
          titleClassName="text-4xl leading-[1.04] sm:text-5xl lg:text-6xl"
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <Reveal>
              <div className="lg:sticky lg:top-28">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                  How I work
                </p>
                <p className="mt-4 text-lg leading-8 text-secondary">
                  I choose tools to fit the problem, not the other way around.
                  The value is in how the pieces combine into a system that can
                  be operated, secured and recovered.
                </p>

                <div className="mt-8 rounded-2xl border border-line bg-white/[0.02] p-5">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck
                      className="h-4 w-4 text-accent"
                      aria-hidden="true"
                    />
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                      Verified credentials
                    </p>
                  </div>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-display text-4xl font-bold tracking-tight">
                      8×
                    </span>
                    <span className="text-sm text-secondary">
                      OPSWAT Academy certifications
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-muted">
                    Security-focused certifications, complemented by ongoing
                    hands-on CTF practice.
                  </p>
                </div>

                <div className="mt-6 border-t border-line pt-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                    Currently deepening
                  </p>
                  <ul className="mt-3 flex flex-col gap-2.5">
                    {currentFocus.map((focus) => (
                      <li
                        key={focus}
                        className="flex gap-2.5 text-sm leading-6 text-secondary"
                      >
                        <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                        {focus}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-8">
            <div className="border-t border-line">
              {skillGroups.map((group, index) => {
                const Icon = GROUP_ICONS[group.id];

                return (
                  <Reveal key={group.id} delay={0.06 + index * 0.05}>
                    <article className="grid gap-6 border-b border-line py-8 sm:grid-cols-[48px_1fr] sm:gap-8 sm:py-10">
                      <div className="flex items-center justify-between sm:block">
                        <span className="font-mono text-[11px] text-accent">
                          {group.number}
                        </span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white/[0.02] sm:mt-4">
                          <Icon
                            className="h-4 w-4 text-secondary"
                            aria-hidden="true"
                          />
                        </span>
                      </div>

                      <div>
                        <h3 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                          {group.title}
                        </h3>
                        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-secondary">
                          {group.summary}
                        </p>

                        <dl className="mt-6 grid gap-5 sm:grid-cols-3">
                          {group.capabilities.map((capability) => (
                            <div key={capability.label}>
                              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                {capability.label}
                              </dt>
                              <dd className="mt-2 flex flex-wrap gap-x-1.5 gap-y-1 text-sm leading-6 text-secondary">
                                {capability.items.map((item, itemIndex) => (
                                  <span key={item}>
                                    {item}
                                    {itemIndex < capability.items.length - 1 && (
                                      <span className="text-muted"> · </span>
                                    )}
                                  </span>
                                ))}
                              </dd>
                            </div>
                          ))}
                        </dl>

                        <div className="mt-5 flex items-start gap-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                          <span className="mt-[7px] h-px w-5 shrink-0 bg-accent/70" />
                          {group.evidenceHref ? (
                            <a
                              href={group.evidenceHref}
                              className="inline-flex items-center gap-1 transition-colors hover:text-accent"
                            >
                              {group.evidence}
                              <ArrowUpRight
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                            </a>
                          ) : (
                            <span>{group.evidence}</span>
                          )}
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
