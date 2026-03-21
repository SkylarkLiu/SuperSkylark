import Link from "next/link";

import { PencilLine } from "lucide-react";

import { formatContentDate } from "@/lib/content";

type ContentCardProps = {
  href: string;
  title: string;
  description: string;
  date: string;
  tags?: string[];
  editHref?: string;
};

export function ContentCard({
  href,
  title,
  description,
  date,
  tags = [],
  editHref,
}: ContentCardProps) {
  return (
    <article className="group relative rounded-[28px] border border-white/10 bg-card/70 p-6 transition-transform duration-300 hover:-translate-y-1 hover:border-sky-300/18 hover:bg-card">
      {editHref ? (
        <Link
          href={editHref}
          aria-label={`编辑文章 ${title}`}
          className="absolute right-5 top-5 z-20 inline-flex size-10 items-center justify-center rounded-2xl border border-sky-300/20 bg-sky-300/10 text-sky-100 shadow-[0_0_22px_rgba(56,189,248,0.12)] transition-all hover:scale-[1.03] hover:bg-sky-300/16"
        >
          <PencilLine className="size-[1.05rem]" />
        </Link>
      ) : null}

      <Link href={href} className="absolute inset-0 rounded-[28px]" aria-label={title} />

      <div className="relative z-10 pr-14">
        <p className="text-xs tracking-[0.24em] text-sky-200 uppercase">{formatContentDate(date)}</p>
        <h3 className="mt-4 text-xl font-semibold leading-8 text-white transition-colors group-hover:text-sky-100">
          {title}
        </h3>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">{description}</p>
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
      </div>
    </article>
  );
}
