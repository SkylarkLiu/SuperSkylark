import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { registerAction } from "@/app/auth-actions";

type RegisterPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const session = await auth();

  if (session?.user) {
    redirect("/");
  }

  const { error } = await searchParams;

  return (
    <main className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-2xl items-center px-6 py-16 sm:px-8">
      <div className="w-full rounded-[32px] border border-white/10 bg-white/6 p-8 shadow-2xl backdrop-blur-md sm:p-10">
        <p className="text-sm font-medium tracking-[0.22em] text-sky-200 uppercase">Register</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">注册本站账号</h1>
        <p className="mt-4 text-base leading-8 text-zinc-300">
          首版账号体系使用站内用户名或邮箱配合密码登录，后续可扩展到其他工具共用登录状态。
        </p>

        {error ? (
          <div className="mt-6 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        ) : null}

        <form action={registerAction} className="mt-8 space-y-5">
          <div>
            <label htmlFor="username" className="mb-2 block text-sm text-zinc-200">
              用户名
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-base text-white outline-none transition-colors placeholder:text-zinc-500 focus:border-sky-300/40"
              placeholder="例如 superskylark"
            />
          </div>

          <div>
            <label htmlFor="name" className="mb-2 block text-sm text-zinc-200">
              显示名称
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-base text-white outline-none transition-colors placeholder:text-zinc-500 focus:border-sky-300/40"
              placeholder="请输入显示名称"
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-2 block text-sm text-zinc-200">
              邮箱
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-base text-white outline-none transition-colors placeholder:text-zinc-500 focus:border-sky-300/40"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm text-zinc-200">
              密码
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-base text-white outline-none transition-colors placeholder:text-zinc-500 focus:border-sky-300/40"
              placeholder="至少 8 位"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="mb-2 block text-sm text-zinc-200">
              确认密码
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              minLength={8}
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-base text-white outline-none transition-colors placeholder:text-zinc-500 focus:border-sky-300/40"
              placeholder="再次输入密码"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-2xl border border-sky-300/20 bg-sky-300/12 px-5 py-3 text-base font-medium text-sky-100 transition-colors hover:bg-sky-300/18"
          >
            注册并登录
          </button>
        </form>

        <p className="mt-6 text-sm text-zinc-400">
          已有账号？
          <Link href="/login" className="ml-2 text-sky-200 underline underline-offset-4">
            去登录
          </Link>
        </p>
      </div>
    </main>
  );
}
