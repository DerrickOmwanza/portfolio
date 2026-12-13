import { Reveal } from "@/components/reveal";

type SectionHeaderProps = {
  index: string;
  label: string;
  title: string;
  description?: string;
  titleClassName?: string;
};

export function SectionHeader({
  index,
  label,
  title,
  description,
  titleClassName = "text-4xl sm:text-5xl",
}: SectionHeaderProps) {
  return (
    <Reveal>
      <div className="flex flex-col gap-4">
        <p className="section-label">
          {index} <span className="text-muted">{"//"}</span> {label}
        </p>
        <h2 className={`font-display font-bold tracking-tight ${titleClassName}`}>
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
