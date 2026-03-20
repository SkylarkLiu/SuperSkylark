import Image from "next/image";

import { auth, authProviderFlags, signIn, signOut } from "@/auth";

async function signInWithGitHub() {
  "use server";

  await signIn("github");
}

async function signOutAction() {
  "use server";

  await signOut();
}

type HeaderAuthProps = {
  compact?: boolean;
};

export async function HeaderAuth({ compact = false }: HeaderAuthProps) {
  const session = await auth();
  const user = session?.user;

  if (user) {
    return (
      <div className={`flex ${compact ? "w-full justify-between" : "items-center gap-3"}`}>
        <div className="flex items-center gap-3 rounded-full border border-emerald-400/16 bg-emerald-400/8 px-3 py-2 text-sm text-emerald-100">
          {user.image ? (
            <Image
              src={user.image}
              alt={user.name ?? "User avatar"}
              width={28}
              height={28}
              className="size-7 rounded-full border border-white/10"
            />
          ) : (
            <span className="flex size-7 items-center justify-center rounded-full border border-white/10 bg-white/8 text-xs font-semibold text-white">
              {(user.name ?? user.email ?? "U").slice(0, 1).toUpperCase()}
            </span>
          )}
          <div className={compact ? "min-w-0 flex-1" : "min-w-0"}>
            <p className="text-sm text-white">
              {user.name ?? user.email ?? "已登录用户"}
            </p>
            <p className="text-xs text-emerald-100/70">
              {user.role === "ADMIN" ? "管理员" : "已登录"}
            </p>
          </div>
        </div>

        <form action={signOutAction}>
          <button
            type="submit"
            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-100 transition-colors hover:bg-white/9"
          >
            退出
          </button>
        </form>
      </div>
    );
  }

  if (authProviderFlags.github) {
    return (
      <form action={signInWithGitHub} className={compact ? "w-full" : undefined}>
        <button
          type="submit"
          className={`rounded-full border border-sky-400/18 bg-sky-400/8 px-4 py-2 text-sm text-sky-100 transition-colors hover:bg-sky-400/14 ${
            compact ? "w-full" : ""
          }`}
        >
          使用 GitHub 登录
        </button>
      </form>
    );
  }

  return (
    <div
      className={`rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-muted-foreground ${
        compact ? "w-full text-center" : ""
      }`}
    >
      GitHub 登录待配置
    </div>
  );
}
