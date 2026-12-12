import { Mail, Phone } from "lucide-react";
import { GithubIcon } from "@/components/icons";
import { site } from "@/config";

const YEAR = new Date().getFullYear();

const socials = [
  {
    href: "https://github.com/DerrickOmwanza",
    label: "GitHub — client and personal work",
    icon: GithubIcon,
  },
  {
    href: "https://github.com/janganyaderrick-collabo",
    label: "GitHub — hackathon projects",
    icon: GithubIcon,
  },
  {
    href: "mailto:janganyaderrick@gmail.com",
    label: "Email",
    icon: Mail,
  },
  {
    href: "tel:+254713211010",
    label: "Phone",
    icon: Phone,
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-6 py-10 sm:flex-row">
        <div className="flex flex-col gap-1">
          <p className="font-display text-sm font-semibold tracking-tight">
            {site.fullName}
          </p>
          <p className="font-mono text-xs text-muted">
            {"// security-first · privacy-by-design"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {socials.map((s, i) => (
            <a
              key={`${s.href}-${i}`}
              href={s.href}
              target={s.href.startsWith("http") ? "_blank" : undefined}
              rel={s.href.startsWith("http") ? "noopener noreferrer" : undefined}
              aria-label={s.label}
              className="glass glass-hover flex h-10 w-10 items-center justify-center rounded-full text-secondary transition-colors hover:text-accent"
            >
              <s.icon className="h-4 w-4" />
            </a>
          ))}
        </div>
      </div>

      <div className="border-t border-line">
        <p className="font-mono mx-auto max-w-5xl px-6 py-5 text-center text-xs text-muted sm:text-left">
          © {YEAR} {site.fullName} — built with Next.js, deployed on Vercel
        </p>
      </div>
    </footer>
  );
}
