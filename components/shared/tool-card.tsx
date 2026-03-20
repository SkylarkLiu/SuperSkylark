import Link from "next/link";

type ToolCardProps = {
  id?: string;
  name: string;
  summary: string;
  status: string;
  href: string;
  accent: "sky" | "emerald" | "violet";
};

const accentStyles: Record<ToolCardProps["accent"], string> = {
  sky: "from-sky-400/20 to-cyan-400/5",
  emerald: "from-emerald-400/20 to-teal-400/5",
  violet: "from-violet-400/20 to-fuchsia-400/5",
};

export function ToolCard({
  id,
  name,
  summary,
  status,
  href,
  accent,
}: ToolCardProps) {
  return (
    <Link
      id={id}
      href={href}
      className={`group rounded-[28px] border border-white/10 bg-gradient-to-br ${accentStyles[accent]} p-6 transition-transform duration-300 hover:-translate-y-1 hover:border-white/18`}
    >
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-xl font-semibold text-white">{name}</h3>
        <span className="rounded-full border border-white/10 bg-black/16 px-3 py-1 text-xs tracking-[0.2em] text-zinc-300 uppercase">
          {status}
        </span>
      </div>

      <p className="mt-4 text-sm leading-7 text-zinc-200/90">{summary}</p>

      <p className="mt-8 text-sm font-medium text-sky-100 transition-colors group-hover:text-white">
        查看入口说明 →
      </p>
    </Link>
  );
}
