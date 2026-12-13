import { Reveal } from "@/components/reveal";

type SectionHeaderProps = {
  index: string;
  label: string;
  title: string;
  description?: string;
};

export function SectionHeader({
  index,
  label,
  title,
  description,
}: SectionHeaderProps) {
  return (
    <Reveal>
      <div className="flex flex-col gap-4">
        <p className="section-label">
          {index} <span className="text-muted">{"//"}</span> {label}
        </p>
        <h2 className="font-display text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
          {title}
        </h2>
        {description && (
          <p className="max-w-2xl text-lg leading-relaxed text-secondary">
            {description}
          </p>
        )}
      </div>
    </Reveal>
  );
}
