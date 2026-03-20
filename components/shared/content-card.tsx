import Link from "next/link";

import { formatContentDate } from "@/lib/content";

type ContentCardProps = {
  href: string;
  title: string;
  description: string;
  date: string;
  tags?: string[];
};

export function ContentCard({
  href,
  title,
  description,
  date,
  tags = [],
}: ContentCardProps) {
  return (
    <Link
      href={href}
      className="group rounded-[28px] border border-white/10 bg-card/70 p-6 transition-transform duration-300 hover:-translate-y-1 hover:border-sky-300/18 hover:bg-card"
    >
      <p className="text-xs tracking-[0.24em] text-sky-200 uppercase">
        {formatContentDate(date)}
      </p>
      <h3 className="mt-4 text-xl font-semibold leading-8 text-white transition-colors group-hover:text-sky-100">
        {title}
      </h3>
      <p className="mt-4 text-sm leading-7 text-muted-foreground">
        {description}
      </p>
      {tags.length ? (
        <div className="mt-6 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/8 bg-black/12 px-3 py-1 text-xs text-zinc-300"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}
    </Link>
  );
}
