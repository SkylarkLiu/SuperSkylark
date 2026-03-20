"use client";

import Link from "next/link";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(87,176,255,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(52,211,153,0.08),transparent_24%)]" />
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl items-center justify-center px-6 py-16 sm:px-10 lg:px-12">
        <div className="w-full max-w-2xl rounded-[32px] border border-white/10 bg-card/70 p-8 text-center backdrop-blur-md sm:p-10">
          <p className="text-xs tracking-[0.28em] text-sky-200 uppercase">
            Error State
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white sm:text-5xl">
            页面暂时出了点问题
          </h1>
          <p className="mt-5 text-base leading-8 text-muted-foreground">
            这通常不是致命错误。你可以尝试重新加载当前页面，或者先返回首页继续浏览。
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="rounded-full border border-sky-300/20 bg-sky-300/12 px-5 py-3 text-sm font-medium text-sky-100 transition-colors hover:bg-sky-300/18"
            >
              重新尝试
            </button>
            <Link
              href="/"
              className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-zinc-100 transition-colors hover:bg-white/9"
            >
              返回首页
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
