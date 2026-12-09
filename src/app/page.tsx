const swatches = [
  { name: "background", value: "#07090B" },
  { name: "surface", value: "white / 4%" },
  { name: "line", value: "white / 9%" },
  { name: "accent", value: "#10B981" },
  { name: "accent-strong", value: "#34D399" },
  { name: "secondary", value: "#A1A1AA" },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center px-6 pt-36 pb-24 sm:px-12">
      <div className="flex w-full max-w-4xl flex-col gap-20">
        {/* Identity */}
        <section className="flex flex-col gap-6">
          <p className="section-label">{"// M1 — design system checkpoint"}</p>
          <h1 className="font-display text-5xl font-bold leading-tight tracking-tight sm:text-7xl">
            Derrick <span className="text-gradient">Omwanza</span>
          </h1>
          <p className="font-mono text-sm text-secondary sm:text-base">
            full-stack developer · security-first · privacy-by-design
          </p>
          <p className="max-w-xl text-lg leading-relaxed text-secondary">
            Space Grotesk carries the headlines, Inter carries the reading,
            JetBrains Mono carries the security motif. Emerald on near-black
            with frosted glass — this is the visual language the whole site
            will speak.
          </p>
        </section>

        {/* Glass cards */}
        <section className="flex flex-col gap-6">
          <p className="section-label">{"// glass surfaces"}</p>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="glass glass-hover rounded-2xl p-6">
              <p className="font-mono text-xs text-muted">surface / 4%</p>
              <h3 className="font-display mt-3 text-lg font-semibold">Glass card</h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary">
                Frosted, blurred, hairline border. Hover to feel the glow.
              </p>
            </div>
            <div className="glass glass-hover rounded-2xl p-6">
              <p className="font-mono text-xs text-muted">status: live</p>
              <h3 className="font-display mt-3 text-lg font-semibold">
                <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-accent align-middle" />
                Production system
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary">
                Status dots and mono labels — the security motif in action.
              </p>
            </div>
            <div className="glass glass-hover rounded-2xl p-6">
              <p className="font-mono text-xs text-muted">bento preview</p>
              <h3 className="font-display mt-3 text-lg font-semibold">Skills grid</h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary">
                These cards become your Development / Security / Tools bento.
              </p>
            </div>
          </div>
        </section>

        {/* Buttons */}
        <section className="flex flex-col gap-6">
          <p className="section-label">{"// actions"}</p>
          <div className="flex flex-wrap items-center gap-4">
            <a href="#" className="btn-primary font-display text-sm">
              Primary — emerald glow
            </a>
            <a href="#" className="btn-ghost text-sm">
              Ghost — glass
            </a>
            <a
              href="#"
              className="font-mono text-sm text-accent underline-offset-4 hover:underline"
            >
              mono-link →
            </a>
          </div>
        </section>

        {/* Palette */}
        <section className="flex flex-col gap-6">
          <p className="section-label">{"// palette"}</p>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {swatches.map((s) => (
              <div key={s.name} className="glass rounded-xl p-3">
                <div
                  className="h-10 w-full rounded-lg border border-line"
                  style={{ background: s.value }}
                />
                <p className="font-mono mt-2 truncate text-[10px] text-muted">
                  {s.name}
                </p>
                <p className="font-mono text-[10px] text-secondary">{s.value}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="border-t border-line pt-6">
          <p className="font-mono text-xs text-muted">
            M1 checkpoint — review type, glass, buttons, background motion.
            Next: M2 turns this into the real nav + footer shell.
          </p>
        </footer>
      </div>
    </div>
  );
}
