import {
  ArrowUp,
  ArrowUpRight,
  FileText,
  Phone,
} from "lucide-react";
import { CopyEmail } from "@/components/contact/copy-email";
import { GithubIcon } from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { SectionHeader } from "@/components/section-header";
import { nav, site } from "@/config";
import { contactPrompts } from "@/data/contact";

const [localPart, domain] = site.email.split("@");

const emailBody = [
  "Hi Derrick,",
  "",
  ...contactPrompts.flatMap((prompt) => [`${prompt.title}:`, ""]),
].join("\n");

const mailtoHref = `mailto:${site.email}?subject=${encodeURIComponent(
  "Project enquiry",
)}&body=${encodeURIComponent(emailBody)}`;

const channels = [
  {
    label: "Phone",
    value: site.phone,
    href: site.phoneHref,
    external: false,
    icon: (
      <Phone
        className="h-3.5 w-3.5 text-muted transition-colors group-hover:text-accent"
        aria-hidden="true"
      />
    ),
  },
  {
    label: "GitHub",
    value: "DerrickOmwanza",
    href: nav.socials[0].href,
    external: true,
    icon: (
      <GithubIcon className="h-3.5 w-3.5 text-muted transition-colors group-hover:text-accent" />
    ),
  },
  {
    label: "GitHub · Hackathons",
    value: "Hackathon projects",
    href: nav.socials[1].href,
    external: true,
    icon: (
      <GithubIcon className="h-3.5 w-3.5 text-muted transition-colors group-hover:text-accent" />
    ),
  },
  {
    label: "Résumé",
    value: "Download PDF",
    href: nav.resumeHref,
    external: true,
    icon: (
      <FileText
        className="h-3.5 w-3.5 text-muted transition-colors group-hover:text-accent"
        aria-hidden="true"
      />
    ),
  },
];

export function Contact() {
  return (
    <section
      id="contact"
      className="scroll-mt-24 border-t border-line px-6 py-28 sm:px-12"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-16">
        <SectionHeader
          index="05"
          label="contact"
          title="Tell me what you're building."
          description="Email is the fastest way to reach me. No forms or scheduling tools — just a direct line to the person who'll do the work."
          titleClassName="text-4xl leading-[1.04] sm:text-5xl lg:text-6xl"
        />

        <div className="grid gap-14 lg:grid-cols-12 lg:gap-14">
          <div className="relative lg:col-span-8">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-6 -top-12 h-[26rem] bg-[radial-gradient(ellipse_at_left,rgba(232,68,46,0.08),transparent_66%)]"
            />

            <Reveal className="relative">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-px w-8 bg-accent/70"
                />
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                  Direct line
                </p>
              </div>

              <a
                href={mailtoHref}
                aria-label={`Email ${site.fullName} at ${site.email}`}
                className="group mt-6 block w-fit max-w-full"
              >
                <span className="font-display block text-[clamp(2.1rem,7vw,5.5rem)] font-bold leading-[0.9] tracking-[-0.06em] transition-colors group-hover:text-accent">
                  {localPart}
                </span>
                <span className="font-display block text-[clamp(2.1rem,7vw,5.5rem)] font-bold leading-[0.9] tracking-[-0.06em] transition-colors group-hover:text-accent">
                  <span className="text-accent">@</span>
                  {domain}
                </span>
              </a>

              <div className="mt-8 flex flex-wrap gap-3">
                <a href={mailtoHref} className="btn-primary text-sm">
                  Start an email
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <CopyEmail email={site.email} />
              </div>

              <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                Opens a draft with the three prompts below.
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-4">
            <Reveal delay={0.1}>
              <div className="border-t border-line pt-5">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                    Availability
                  </span>
                  <span className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-accent">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
                    </span>
                    Open to new projects
                  </span>
                </div>
                <p className="mt-4 text-sm leading-6 text-secondary">
                  Based in Nairobi, Kenya · EAT (UTC+3).
                </p>
              </div>

              <div className="mt-8 border-t border-line pt-5">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                  A useful first message
                </p>
                <ol className="mt-5 flex flex-col gap-5">
                  {contactPrompts.map((prompt) => (
                    <li key={prompt.number} className="flex gap-3.5">
                      <span className="mt-0.5 font-mono text-[10px] text-accent/80">
                        {prompt.number}
                      </span>
                      <div>
                        <p className="text-sm text-foreground">
                          {prompt.title}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-muted">
                          {prompt.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>
          </div>
        </div>

        <Reveal>
          <div className="grid grid-cols-2 gap-x-8 gap-y-6 border-y border-line py-6 lg:grid-cols-4">
            {channels.map((channel) => (
              <a
                key={channel.label}
                href={channel.href}
                target={channel.external ? "_blank" : undefined}
                rel={channel.external ? "noopener noreferrer" : undefined}
                className="group flex min-w-0 flex-col gap-1.5"
              >
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                  {channel.label}
                </span>
                <span className="inline-flex min-w-0 items-center gap-2 break-words text-sm text-foreground transition-colors group-hover:text-accent">
                  {channel.icon}
                  {channel.value}
                </span>
              </a>
            ))}
          </div>
        </Reveal>

        <Reveal>
          <div className="flex justify-end">
            <a
              href="#top"
              className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-secondary transition-colors hover:text-accent"
            >
              Back to top
              <ArrowUp
                className="h-3.5 w-3.5 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:text-accent"
                aria-hidden="true"
              />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
