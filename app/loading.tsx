export default function Loading() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(87,176,255,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(52,211,153,0.08),transparent_24%)]" />
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl items-center justify-center px-6 py-16 sm:px-10 lg:px-12">
        <div className="w-full max-w-xl rounded-[32px] border border-white/10 bg-card/70 p-8 text-center backdrop-blur-md">
          <div className="mx-auto mb-5 size-10 animate-pulse rounded-full border border-sky-300/20 bg-sky-300/10" />
          <p className="text-xs tracking-[0.28em] text-sky-200 uppercase">
            Loading
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-white">
            页面加载中
          </h1>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            正在准备内容与页面结构，请稍等片刻。
          </p>
        </div>
      </div>
    </main>
  );
}
