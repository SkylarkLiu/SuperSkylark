type EmptyStateProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function EmptyState({
  eyebrow,
  title,
  description,
}: EmptyStateProps) {
  return (
    <div className="rounded-[28px] border border-dashed border-white/12 bg-card/50 p-8 text-center">
      <p className="text-xs tracking-[0.28em] text-sky-200 uppercase">
        {eyebrow}
      </p>
      <h3 className="mt-4 text-2xl font-semibold tracking-[-0.04em] text-white">
        {title}
      </h3>
      <p className="mt-4 text-sm leading-7 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
