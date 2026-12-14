import { ArrowUpRight } from "lucide-react";
import { RecordRail } from "@/components/experience/record-rail";
import { Reveal } from "@/components/reveal";
import { SectionHeader } from "@/components/section-header";
import { experienceRecords, type ExperienceRecord } from "@/data/experience";

const RAIL_GEOMETRY = [
  { incoming: 22, outgoing: 68 },
  { incoming: 68, outgoing: 22 },
  { incoming: 22, outgoing: 22 },
];

const RECORD_META = [
  { label: "Route", value: "Field → Production" },
  { label: "Span", value: "2022 — Present" },
  { label: "Current", value: "Freelance" },
  { label: "Based", value: "Nairobi, Kenya" },
];

function StatusMark({ active, status }: { active?: boolean; status: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] ${
        active ? "text-accent" : "text-muted"
      }`}
    >
      {active ? (
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
        </span>
      ) : (
        <span className="h-1.5 w-1.5 border border-muted" />
      )}
      {status}
    </span>
  );
}

function RecordBody({ record }: { record: ExperienceRecord }) {
  const yearClassName = record.active
    ? "text-foreground"
    : "text-white/[0.06] [-webkit-text-stroke:1px_rgba(255,255,255,0.22)]";

  return (
    <>
      <div className="mb-7 flex items-start justify-between gap-5 lg:hidden">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
            {record.phase}
          </p>
          <p
            className={`font-display mt-2 text-5xl font-bold leading-none tracking-[-0.055em] ${yearClassName}`}
          >
            {record.displayYear}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2.5 pt-0.5 text-right">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
            {record.period}
          </p>
          <StatusMark active={record.active} status={record.status} />
        </div>
      </div>

      <h3
        className={`font-display font-bold tracking-[-0.04em] ${
          record.active
            ? "text-4xl leading-[1.02] sm:text-5xl"
            : "text-3xl leading-[1.05] sm:text-4xl"
        }`}
      >
        {record.title}
      </h3>

      <p className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
        <span>{record.organisation}</span>
        <span aria-hidden="true" className="h-3 w-px bg-line" />
        <span>{record.location}</span>
      </p>

      <p className="mt-5 max-w-3xl text-[15px] leading-7 text-secondary sm:text-base sm:leading-8">
        {record.summary}
      </p>

      {record.highlights.length > 0 && (
        <div className="mt-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            Contributions
          </p>
          <ul className="mt-4 grid gap-x-10 gap-y-4 md:grid-cols-2">
            {record.highlights.map((highlight, index) => (
              <li key={highlight} className="flex gap-3.5">
                <span className="mt-[3px] font-mono text-[10px] text-accent/80">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-sm leading-6 text-secondary">
                  {highlight}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {record.artifacts.length > 0 && (
        <div className="mt-8 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-7 sm:gap-y-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            Live systems
          </span>
          <div className="flex flex-wrap gap-x-7 gap-y-2">
            {record.artifacts.map((artifact) => (
              <a
                key={artifact.label}
                href={artifact.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 font-display text-sm font-medium text-foreground transition-colors hover:text-accent"
              >
                {artifact.label}
                <ArrowUpRight
                  className="h-3.5 w-3.5 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="mt-7 flex flex-wrap items-baseline gap-x-3 gap-y-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
          {record.tagLabel}
        </span>
        <span aria-hidden="true" className="hidden h-px w-5 bg-line sm:block" />
        <span className="font-mono text-[10px] uppercase leading-5 tracking-[0.06em] text-secondary">
          {record.tags.join(" · ")}
        </span>
      </div>
    </>
  );
}

export function Experience() {
  return (
    <section
      id="experience"
      className="scroll-mt-24 border-t border-line px-6 py-28 sm:px-12"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-14">
        <SectionHeader
          index="04"
          label="experience"
          title="A record of building things that hold up."
          description="From a ministry support desk to client systems in production, each step added a layer to how I design, ship and operate software."
          titleClassName="text-4xl leading-[1.04] sm:text-5xl lg:text-6xl"
        />

        <Reveal>
          <div className="grid grid-cols-2 gap-x-8 gap-y-5 border-y border-line py-5 sm:grid-cols-4">
            {RECORD_META.map((item) => (
              <div key={item.label} className="flex flex-col gap-1.5">
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                  {item.label}
                </span>
                <span className="text-sm text-foreground">{item.value}</span>
              </div>
            ))}
          </div>
        </Reveal>

        <div>
          {experienceRecords.map((record, index) => {
            const geometry = RAIL_GEOMETRY[index] ?? RAIL_GEOMETRY[0];

            return (
              <article
                key={record.id}
                className="relative border-b border-line"
              >
                {record.active && (
                  <>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-accent via-accent/25 to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_70%_at_8%_0%,rgba(232,68,46,0.055),transparent_70%)]"
                    />
                  </>
                )}

                <div className="grid grid-cols-[36px_minmax(0,1fr)] lg:grid-cols-[200px_60px_minmax(0,1fr)]">
                  <div className="relative hidden lg:flex lg:flex-col lg:items-end lg:py-16 lg:pr-7">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                      {record.phase}
                    </span>
                    <span
                      className={`font-display mt-4 text-[clamp(56px,5.2vw,80px)] font-bold leading-[0.8] tracking-[-0.06em] ${record.active ? "text-foreground" : "text-white/[0.06] [-webkit-text-stroke:1px_rgba(255,255,255,0.22)]"}`}
                    >
                      {record.displayYear}
                    </span>
                    <span className="mt-5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                      {record.period}
                    </span>
                    <span className="mt-4">
                      <StatusMark
                        active={record.active}
                        status={record.status}
                      />
                    </span>
                  </div>

                  <div className="relative">
                    <RecordRail
                      incoming={geometry.incoming}
                      outgoing={geometry.outgoing}
                      active={record.active}
                      isLast={index === experienceRecords.length - 1}
                    />
                  </div>

                  <Reveal className="min-w-0">
                    <div className="relative py-12 lg:py-16 lg:pl-7">
                      <RecordBody record={record} />
                    </div>
                  </Reveal>
                </div>
              </article>
            );
          })}
        </div>

        <Reveal>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              End of record
            </p>
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-secondary transition-colors hover:text-accent"
            >
              Full résumé
              <ArrowUpRight
                className="h-3.5 w-3.5 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                aria-hidden="true"
              />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
