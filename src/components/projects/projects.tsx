import Image from "next/image";
import { ArrowUpRight, Check, ChevronDown } from "lucide-react";
import { GithubIcon } from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { SectionHeader } from "@/components/section-header";
import { projects, type Project } from "@/data/projects";

function FeaturedProject({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-white/[0.02]">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
            0{index + 1} / Featured case study
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.03] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-secondary">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
            {project.status}
          </span>
        </div>
        <span className="font-mono text-[11px] text-muted">
          {project.timeline}
        </span>
      </header>

      <div className="px-5 pt-8 sm:px-8 sm:pt-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
              {project.category}
            </p>
            <h3 className="font-display mt-3 text-5xl font-bold leading-[0.98] tracking-[-0.045em] sm:text-6xl lg:text-7xl">
              {project.name}
            </h3>
            <p className="mt-3 font-mono text-xs uppercase tracking-[0.12em] text-muted">
              {project.longName}
            </p>
            <p className="mt-6 max-w-3xl text-lg leading-[1.7] text-secondary">
              {project.positioning}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-sm"
              >
                Visit live site
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost text-sm"
              >
                <GithubIcon className="h-4 w-4" />
                View repository
              </a>
            </div>
          </div>

          <div className="lg:col-span-4">
            <dl className="border-t border-line">
              <div className="border-b border-line py-4">
                <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                  Role
                </dt>
                <dd className="mt-2 text-sm text-foreground">
                  {project.role}
                </dd>
                <dd className="mt-1 text-xs leading-5 text-muted">
                  {project.roleDetail}
                </dd>
              </div>
              <div className="border-b border-line py-4">
                <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                  Year
                </dt>
                <dd className="mt-2 text-sm text-foreground">
                  {project.year}
                </dd>
              </div>
            </dl>

            <div className="mt-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                Core stack
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {project.displayStack.map((technology) => (
                  <li
                    key={technology}
                    className="rounded-full border border-line px-3 py-1.5 font-mono text-[11px] text-secondary"
                  >
                    {technology}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-5 border-t border-line px-5 py-8 sm:px-8 md:grid-cols-2">
        {project.images.map((image, imageIndex) => (
          <figure key={image.src} className="group">
            <div className="relative aspect-[1.95/1] overflow-hidden rounded-xl border border-line bg-black/30">
              <Image
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                sizes="(max-width: 768px) 100vw, 540px"
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.015] motion-reduce:transform-none motion-reduce:transition-none"
              />
            </div>
            <figcaption className="mt-3 flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              <span>{image.label}</span>
              <span>0{imageIndex + 1}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="border-t border-line px-5 py-8 sm:px-8 sm:py-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
              The brief
            </p>
            <p className="mt-4 text-[15px] leading-7 text-secondary">
              {project.problem}
            </p>
          </div>

          <div className="lg:col-span-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
              What I built
            </p>
            <ol className="mt-5 border-t border-line">
              {project.contributions.map((contribution, contributionIndex) => (
                <li
                  key={contribution}
                  className="grid grid-cols-[32px_1fr] gap-4 border-b border-line py-5"
                >
                  <span className="font-mono text-[11px] text-accent">
                    0{contributionIndex + 1}
                  </span>
                  <p className="text-[15px] leading-7 text-secondary">
                    {contribution}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <div className="border-t border-line px-5 py-8 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
              Verified outcomes
            </p>
            <ul className="mt-5 flex flex-col gap-4">
              {project.outcomes.map((outcome) => (
                <li
                  key={outcome}
                  className="flex gap-3 text-sm leading-6 text-secondary"
                >
                  <Check
                    className="mt-1 h-4 w-4 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <details className="group border-t border-line pt-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-accent transition-colors hover:text-accent-strong">
                Full technical stack
                <ChevronDown
                  className="h-4 w-4 transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <ul className="mt-5 flex flex-wrap gap-2">
                {project.fullStack.map((technology) => (
                  <li
                    key={technology}
                    className="rounded-full border border-line px-3 py-1.5 font-mono text-[11px] text-secondary"
                  >
                    {technology}
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </div>
      </div>

      <footer className="border-t border-line px-5 py-6 sm:px-8">
        <div className="flex max-w-4xl gap-4">
          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
          <p className="text-sm leading-7 text-muted">{project.closing}</p>
        </div>
      </footer>
    </article>
  );
}

export function Projects() {
  const featuredProjects = projects.filter((project) => project.featured);

  if (featuredProjects.length === 0) return null;

  return (
    <section
      id="projects"
      className="scroll-mt-24 border-t border-line px-6 py-28 sm:px-12"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-16">
        <SectionHeader
          index="02"
          label="selected work"
          title="Proof in production."
          description="A closer look at the systems I design and ship — starting with a live client platform that runs daily customer and staff operations."
          titleClassName="text-4xl leading-[1.04] sm:text-5xl lg:text-6xl"
        />

        {featuredProjects.map((project, index) => (
          <Reveal key={project.id}>
            <FeaturedProject project={project} index={index} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
